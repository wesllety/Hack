import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video } from "@shared/schema";
import { User, Calendar, Eye, MessageSquare, ThumbsUp, Clock } from "lucide-react";

interface VideoInfoProps {
  video: Video;
}

export default function VideoInfo({ video }: VideoInfoProps) {
  const formatNumber = (num: string) => {
    const n = parseInt(num);
    if (n >= 1000000000) return `${(n / 1000000000).toFixed(1)}B`;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return num;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            <img
              src={video.thumbnail || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=225"}
              alt="Thumbnail do vídeo"
              className="w-full md:w-64 h-36 object-cover rounded-lg"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {video.title}
            </h3>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
              <span className="flex items-center">
                <User className="mr-1" size={14} />
                {video.channelTitle}
              </span>
              <span className="flex items-center">
                <Calendar className="mr-1" size={14} />
                {formatDate(video.publishedAt)}
              </span>
              {video.viewCount && (
                <span className="flex items-center">
                  <Eye className="mr-1" size={14} />
                  {formatNumber(video.viewCount)} visualizações
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-3 mb-4">
              {video.commentCount && (
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  <MessageSquare className="mr-1" size={12} />
                  {formatNumber(video.commentCount)} comentários
                </Badge>
              )}
              {video.likeCount && (
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  <ThumbsUp className="mr-1" size={12} />
                  {formatNumber(video.likeCount)} curtidas
                </Badge>
              )}
              {video.duration && (
                <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                  <Clock className="mr-1" size={12} />
                  {video.duration}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
