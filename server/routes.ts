import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { videoQuerySchema, commentsQuerySchema } from "@shared/schema";
import { z } from "zod";

// YouTube API service
async function extractVideoId(url: string): Promise<string> {
  // Extract video ID from various YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/ // Direct video ID
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  
  throw new Error('Formato de URL inválido');
}

async function fetchVideoInfo(videoId: string) {
  const apiKey = process.env.YOUTUBE_API_KEY || process.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('Chave da API do YouTube não configurada');
  }

  console.log(`Buscando informações do vídeo: ${videoId}`);
  
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoId}&key=${apiKey}`;
  console.log(`URL da API: ${url.replace(apiKey, '[API_KEY]')}`);
  
  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Erro na API do YouTube (${response.status}):`, errorText);
    
    if (response.status === 403) {
      throw new Error('Cota da API do YouTube excedida ou chave inválida');
    } else if (response.status === 400) {
      throw new Error('Parâmetros inválidos na requisição');
    }
    throw new Error(`Erro na API do YouTube: ${response.status}`);
  }

  const data = await response.json();
  console.log('Resposta da API:', JSON.stringify(data, null, 2));
  
  if (!data.items || data.items.length === 0) {
    throw new Error('Vídeo não encontrado ou é privado');
  }

  const video = data.items[0];
  return {
    id: videoId,
    title: video.snippet.title,
    channelTitle: video.snippet.channelTitle,
    publishedAt: video.snippet.publishedAt,
    viewCount: video.statistics.viewCount,
    likeCount: video.statistics.likeCount,
    commentCount: video.statistics.commentCount,
    duration: video.contentDetails.duration,
    thumbnail: video.snippet.thumbnails.medium?.url || video.snippet.thumbnails.default?.url,
  };
}

async function fetchComments(videoId: string, maxResults: number = 100) {
  const apiKey = process.env.YOUTUBE_API_KEY || process.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('Chave da API do YouTube não configurada');
  }

  const comments = [];
  let nextPageToken = '';

  do {
    const url = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet,replies&videoId=${videoId}&key=${apiKey}&maxResults=100&order=relevance${nextPageToken ? `&pageToken=${nextPageToken}` : ''}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('Comentários desabilitados para este vídeo');
      }
      throw new Error('Erro ao buscar comentários');
    }

    const data = await response.json();
    
    for (const item of data.items) {
      const comment = item.snippet.topLevelComment.snippet;
      comments.push({
        id: item.snippet.topLevelComment.id,
        videoId,
        authorDisplayName: comment.authorDisplayName,
        authorProfileImageUrl: comment.authorProfileImageUrl,
        textDisplay: comment.textDisplay,
        likeCount: comment.likeCount,
        publishedAt: comment.publishedAt,
        totalReplyCount: item.snippet.totalReplyCount,
        parentId: null,
      });

      // Add replies if they exist
      if (item.replies) {
        for (const reply of item.replies.comments) {
          const replySnippet = reply.snippet;
          comments.push({
            id: reply.id,
            videoId,
            authorDisplayName: replySnippet.authorDisplayName,
            authorProfileImageUrl: replySnippet.authorProfileImageUrl,
            textDisplay: replySnippet.textDisplay,
            likeCount: replySnippet.likeCount,
            publishedAt: replySnippet.publishedAt,
            totalReplyCount: 0,
            parentId: item.snippet.topLevelComment.id,
          });
        }
      }
    }

    nextPageToken = data.nextPageToken;
    
    if (comments.length >= maxResults) break;
  } while (nextPageToken);

  return comments;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Extract video info
  app.post("/api/videos/extract", async (req, res) => {
    try {
      console.log('Requisição recebida:', req.body);
      const { url } = videoQuerySchema.parse(req.body);
      console.log('URL validada:', url);
      
      const videoId = await extractVideoId(url);
      console.log('Video ID extraído:', videoId);
      
      // Check if video already exists
      let video = await storage.getVideo(videoId);
      
      if (!video) {
        const videoInfo = await fetchVideoInfo(videoId);
        video = await storage.createVideo(videoInfo);
      }

      res.json(video);
    } catch (error) {
      console.error('Erro na extração:', error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : 'Erro ao extrair informações do vídeo' 
      });
    }
  });

  // Start comment extraction
  app.post("/api/videos/:videoId/extract-comments", async (req, res) => {
    try {
      const { videoId } = req.params;
      const { maxComments = 1000 } = req.body;

      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ message: 'Vídeo não encontrado' });
      }

      // Create extraction job
      const job = await storage.createExtractionJob({
        videoId,
        status: 'processing',
        progress: 0,
        totalComments: 0,
        processedComments: 0,
        error: null,
      });

      // Start extraction in background
      extractCommentsInBackground(job.id, videoId, maxComments);

      res.json(job);
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : 'Erro ao iniciar extração' 
      });
    }
  });

  // Get extraction job status
  app.get("/api/extraction-jobs/:jobId", async (req, res) => {
    try {
      const job = await storage.getExtractionJob(req.params.jobId);
      if (!job) {
        return res.status(404).json({ message: 'Job não encontrado' });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  });

  // Get comments
  app.get("/api/videos/:videoId/comments", async (req, res) => {
    try {
      const { videoId } = req.params;
      const query = commentsQuerySchema.parse({
        videoId,
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20,
        sortBy: req.query.sortBy || 'relevance',
        filter: req.query.filter || 'all',
        search: req.query.search,
      });

      const result = await storage.getCommentsByVideoId(videoId, query);
      res.json(result);
    } catch (error) {
      res.status(400).json({ 
        message: error instanceof Error ? error.message : 'Erro ao buscar comentários' 
      });
    }
  });

  // Get analytics
  app.get("/api/videos/:videoId/analytics", async (req, res) => {
    try {
      const analytics = await storage.getCommentAnalytics(req.params.videoId);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao buscar analytics' });
    }
  });

  // Export comments
  app.get("/api/videos/:videoId/export", async (req, res) => {
    try {
      const { videoId } = req.params;
      const format = req.query.format as string || 'csv';
      
      const { comments } = await storage.getCommentsByVideoId(videoId, {
        page: 1,
        limit: 10000,
        sortBy: 'relevance',
        filter: 'all',
      });

      if (format === 'json') {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename=comments-${videoId}.json`);
        res.json(comments);
      } else {
        // CSV format
        const csvHeader = 'ID,Autor,Comentário,Curtidas,Data,Respostas\n';
        const csvRows = comments.map(comment => 
          `"${comment.id}","${comment.authorDisplayName}","${comment.textDisplay.replace(/"/g, '""')}","${comment.likeCount}","${comment.publishedAt}","${comment.totalReplyCount}"`
        );
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=comments-${videoId}.csv`);
        res.send(csvHeader + csvRows.join('\n'));
      }
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : 'Erro ao exportar comentários' 
      });
    }
  });

  async function extractCommentsInBackground(jobId: string, videoId: string, maxComments: number) {
    try {
      await storage.updateExtractionJob(jobId, { status: 'processing', progress: 10 });
      
      const comments = await fetchComments(videoId, maxComments);
      
      await storage.updateExtractionJob(jobId, { progress: 50, totalComments: comments.length });
      
      // Save comments in batches
      const batchSize = 100;
      for (let i = 0; i < comments.length; i += batchSize) {
        const batch = comments.slice(i, i + batchSize);
        await storage.createComments(batch);
        
        const processedComments = Math.min(i + batchSize, comments.length);
        const progress = Math.round((processedComments / comments.length) * 40 + 50);
        
        await storage.updateExtractionJob(jobId, { 
          progress,
          processedComments 
        });
      }

      await storage.updateExtractionJob(jobId, { 
        status: 'completed', 
        progress: 100,
        processedComments: comments.length 
      });
    } catch (error) {
      await storage.updateExtractionJob(jobId, { 
        status: 'failed', 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      });
    }
  }

  const httpServer = createServer(app);
  return httpServer;
}
