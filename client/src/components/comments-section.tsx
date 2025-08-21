import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Comment } from "@shared/schema";
import { ThumbsUp, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";

interface CommentsSectionProps {
  videoId: string;
  page: number;
  sortBy: 'relevance' | 'likes' | 'newest' | 'oldest';
  filterBy: 'all' | 'replies' | 'no-replies' | 'high-likes';
  searchQuery: string;
  onPageChange: (page: number) => void;
}

export default function CommentsSection({
  videoId,
  page,
  sortBy,
  filterBy,
  searchQuery,
  onPageChange,
}: CommentsSectionProps) {
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());

  const { data, isLoading, error } = useQuery<{ comments: Comment[]; total: number }>({
    queryKey: ['/api/videos', videoId, 'comments', page, sortBy, filterBy, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        sortBy,
        filter: filterBy,
        ...(searchQuery && { search: searchQuery })
      });
      const response = await fetch(`/api/videos/${videoId}/comments?${params}`);
      if (!response.ok) throw new Error('Erro ao carregar comentários');
      return response.json();
    },
    enabled: !!videoId,
    staleTime: 0, // Força sempre buscar dados frescos
    refetchOnMount: true,
  });

  const toggleReplies = (commentId: string) => {
    const newExpanded = new Set(expandedComments);
    if (newExpanded.has(commentId)) {
      newExpanded.delete(commentId);
    } else {
      newExpanded.add(commentId);
    }
    setExpandedComments(newExpanded);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'hoje';
    if (diffDays === 1) return 'há 1 dia';
    if (diffDays < 7) return `há ${diffDays} dias`;
    if (diffDays < 30) return `há ${Math.floor(diffDays / 7)} semanas`;
    if (diffDays < 365) return `há ${Math.floor(diffDays / 30)} meses`;
    return `há ${Math.floor(diffDays / 365)} anos`;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex space-x-4">
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-500">Erro ao carregar comentários</p>
        </CardContent>
      </Card>
    );
  }

  if (!data?.comments || data.comments.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <MessageSquare className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {searchQuery ? "Nenhum comentário encontrado" : "Comentários ainda não extraídos"}
          </h3>
          <p className="text-gray-600">
            {searchQuery 
              ? "Tente ajustar os filtros ou termo de busca"
              : "Os comentários estarão disponíveis assim que a extração for concluída."
            }
          </p>
        </CardContent>
      </Card>
    );
  }

  // Group comments by parent/child relationship
  const topLevelComments = data.comments.filter(comment => !comment.parentId);
  const repliesByParent = data.comments
    .filter(comment => comment.parentId)
    .reduce((acc, reply) => {
      if (!acc[reply.parentId!]) acc[reply.parentId!] = [];
      acc[reply.parentId!].push(reply);
      return acc;
    }, {} as Record<string, Comment[]>);

  const totalPages = Math.ceil(data.total / 20);

  return (
    <div className="space-y-6">
      {topLevelComments.map((comment) => {
        const replies = repliesByParent[comment.id] || [];
        const isExpanded = expandedComments.has(comment.id);

        return (
          <Card key={comment.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex space-x-4">
                <img
                  src={comment.authorProfileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.authorDisplayName)}&background=random`}
                  alt={`Avatar de ${comment.authorDisplayName}`}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="text-sm font-semibold text-gray-900">
                      {comment.authorDisplayName}
                    </h4>
                    <span className="text-xs text-gray-500">
                      {formatDate(comment.publishedAt)}
                    </span>
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed mb-3">
                    {comment.textDisplay}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <ThumbsUp size={12} />
                        <span>{formatNumber(comment.likeCount || 0)}</span>
                      </div>
                      {replies.length > 0 && (
                        <div className="flex items-center space-x-1">
                          <MessageSquare size={12} />
                          <span>{replies.length} respostas</span>
                        </div>
                      )}
                    </div>
                    {replies.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleReplies(comment.id)}
                        className="text-xs text-youtube-red hover:text-red-700"
                      >
                        {isExpanded ? 'Ocultar respostas' : 'Ver respostas'}
                      </Button>
                    )}
                  </div>
                  
                  {/* Replies Section */}
                  {isExpanded && replies.length > 0 && (
                    <div className="mt-4 pl-4 border-l-2 border-gray-100 space-y-3">
                      {replies.map((reply) => (
                        <div key={reply.id} className="flex space-x-3">
                          <img
                            src={reply.authorProfileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(reply.authorDisplayName)}&background=random`}
                            alt={`Avatar de ${reply.authorDisplayName}`}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h5 className="text-xs font-semibold text-gray-900">
                                {reply.authorDisplayName}
                              </h5>
                              <span className="text-xs text-gray-500">
                                {formatDate(reply.publishedAt)}
                              </span>
                            </div>
                            <p className="text-gray-700 text-xs leading-relaxed">
                              {reply.textDisplay}
                            </p>
                            <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                              <div className="flex items-center space-x-1">
                                <ThumbsUp size={10} />
                                <span>{formatNumber(reply.likeCount || 0)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Pagination */}
      {totalPages > 1 && (
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between">
              <div className="text-sm text-gray-700 mb-4 sm:mb-0">
                Mostrando <span className="font-semibold">{(page - 1) * 20 + 1}</span> a{' '}
                <span className="font-semibold">{Math.min(page * 20, data.total)}</span> de{' '}
                <span className="font-semibold">{data.total}</span> comentários
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(page - 1)}
                  disabled={page <= 1}
                >
                  <ChevronLeft className="mr-1" size={16} />
                  Anterior
                </Button>
                <div className="flex space-x-1">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    const pageNum = Math.max(1, page - 2) + i;
                    if (pageNum > totalPages) return null;
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => onPageChange(pageNum)}
                        className={pageNum === page ? "bg-youtube-red hover:bg-youtube-red/90" : ""}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  {totalPages > 5 && page < totalPages - 2 && (
                    <>
                      <span className="px-3 py-2 text-sm text-gray-500">...</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(totalPages)}
                      >
                        {totalPages}
                      </Button>
                    </>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(page + 1)}
                  disabled={page >= totalPages}
                >
                  Próximo
                  <ChevronRight className="ml-1" size={16} />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
