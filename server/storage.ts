import { type Video, type Comment, type ExtractionJob, type InsertVideo, type InsertComment, type InsertExtractionJob } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Video operations
  getVideo(id: string): Promise<Video | undefined>;
  createVideo(video: InsertVideo): Promise<Video>;
  updateVideo(id: string, video: Partial<Video>): Promise<Video | undefined>;

  // Comment operations
  getCommentsByVideoId(videoId: string, options: {
    page: number;
    limit: number;
    sortBy: 'relevance' | 'likes' | 'newest' | 'oldest';
    filter: 'all' | 'replies' | 'no-replies' | 'high-likes';
    search?: string;
  }): Promise<{ comments: Comment[]; total: number }>;
  createComment(comment: InsertComment): Promise<Comment>;
  createComments(comments: InsertComment[]): Promise<Comment[]>;

  // Extraction job operations
  createExtractionJob(job: InsertExtractionJob): Promise<ExtractionJob>;
  getExtractionJob(id: string): Promise<ExtractionJob | undefined>;
  updateExtractionJob(id: string, updates: Partial<ExtractionJob>): Promise<ExtractionJob | undefined>;

  // Analytics
  getCommentAnalytics(videoId: string): Promise<{
    totalComments: number;
    totalLikes: number;
    withReplies: number;
    averageLikes: number;
  }>;
}

export class MemStorage implements IStorage {
  private videos: Map<string, Video>;
  private comments: Map<string, Comment>;
  private extractionJobs: Map<string, ExtractionJob>;

  constructor() {
    this.videos = new Map();
    this.comments = new Map();
    this.extractionJobs = new Map();
  }

  async getVideo(id: string): Promise<Video | undefined> {
    return this.videos.get(id);
  }

  async createVideo(insertVideo: InsertVideo): Promise<Video> {
    const video: Video = { 
      ...insertVideo, 
      extractedAt: new Date(),
      duration: insertVideo.duration ?? null,
      viewCount: insertVideo.viewCount ?? null,
      likeCount: insertVideo.likeCount ?? null,
      commentCount: insertVideo.commentCount ?? null,
      thumbnail: insertVideo.thumbnail ?? null
    };
    this.videos.set(video.id, video);
    return video;
  }

  async updateVideo(id: string, updates: Partial<Video>): Promise<Video | undefined> {
    const video = this.videos.get(id);
    if (!video) return undefined;
    
    const updated = { ...video, ...updates };
    this.videos.set(id, updated);
    return updated;
  }

  async getCommentsByVideoId(videoId: string, options: {
    page: number;
    limit: number;
    sortBy: 'relevance' | 'likes' | 'newest' | 'oldest';
    filter: 'all' | 'replies' | 'no-replies' | 'high-likes';
    search?: string;
  }): Promise<{ comments: Comment[]; total: number }> {
    let filteredComments = Array.from(this.comments.values())
      .filter(comment => comment.videoId === videoId);

    // Apply search filter
    if (options.search) {
      const searchTerm = options.search.toLowerCase();
      filteredComments = filteredComments.filter(comment =>
        comment.textDisplay.toLowerCase().includes(searchTerm) ||
        comment.authorDisplayName.toLowerCase().includes(searchTerm)
      );
    }

    // Apply filter
    switch (options.filter) {
      case 'replies':
        filteredComments = filteredComments.filter(comment => (comment.totalReplyCount || 0) > 0);
        break;
      case 'no-replies':
        filteredComments = filteredComments.filter(comment => (comment.totalReplyCount || 0) === 0);
        break;
      case 'high-likes':
        filteredComments = filteredComments.filter(comment => (comment.likeCount || 0) >= 100);
        break;
    }

    // Apply sorting
    switch (options.sortBy) {
      case 'likes':
        filteredComments.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));
        break;
      case 'newest':
        filteredComments.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        break;
      case 'oldest':
        filteredComments.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
        break;
      default: // relevance
        filteredComments.sort((a, b) => {
          const scoreA = (a.likeCount || 0) + (a.totalReplyCount || 0) * 2;
          const scoreB = (b.likeCount || 0) + (b.totalReplyCount || 0) * 2;
          return scoreB - scoreA;
        });
    }

    const total = filteredComments.length;
    const start = (options.page - 1) * options.limit;
    const comments = filteredComments.slice(start, start + options.limit);

    return { comments, total };
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const comment: Comment = { 
      ...insertComment,
      likeCount: insertComment.likeCount ?? null,
      authorProfileImageUrl: insertComment.authorProfileImageUrl ?? null,
      totalReplyCount: insertComment.totalReplyCount ?? null,
      parentId: insertComment.parentId ?? null
    };
    this.comments.set(comment.id, comment);
    return comment;
  }

  async createComments(insertComments: InsertComment[]): Promise<Comment[]> {
    const comments: Comment[] = [];
    for (const insertComment of insertComments) {
      const comment = await this.createComment(insertComment);
      comments.push(comment);
    }
    return comments;
  }

  async createExtractionJob(insertJob: InsertExtractionJob): Promise<ExtractionJob> {
    const id = randomUUID();
    const job: ExtractionJob = {
      ...insertJob,
      id,
      createdAt: new Date(),
      completedAt: null,
      progress: insertJob.progress ?? null,
      totalComments: insertJob.totalComments ?? null,
      processedComments: insertJob.processedComments ?? null,
      error: insertJob.error ?? null
    };
    this.extractionJobs.set(id, job);
    return job;
  }

  async getExtractionJob(id: string): Promise<ExtractionJob | undefined> {
    return this.extractionJobs.get(id);
  }

  async updateExtractionJob(id: string, updates: Partial<ExtractionJob>): Promise<ExtractionJob | undefined> {
    const job = this.extractionJobs.get(id);
    if (!job) return undefined;

    const updated = { ...job, ...updates };
    if (updates.status === 'completed' || updates.status === 'failed') {
      updated.completedAt = new Date();
    }
    
    this.extractionJobs.set(id, updated);
    return updated;
  }

  async getCommentAnalytics(videoId: string): Promise<{
    totalComments: number;
    totalLikes: number;
    withReplies: number;
    averageLikes: number;
  }> {
    const videoComments = Array.from(this.comments.values())
      .filter(comment => comment.videoId === videoId);

    const totalComments = videoComments.length;
    const totalLikes = videoComments.reduce((sum, comment) => sum + (comment.likeCount || 0), 0);
    const withReplies = videoComments.filter(comment => (comment.totalReplyCount || 0) > 0).length;
    const averageLikes = totalComments > 0 ? Math.round(totalLikes / totalComments) : 0;

    return {
      totalComments,
      totalLikes,
      withReplies,
      averageLikes,
    };
  }
}

export const storage = new MemStorage();
