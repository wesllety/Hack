import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, ThumbsUp, MessageCircle, BarChart3 } from "lucide-react";

interface AnalyticsSectionProps {
  videoId: string;
}

export default function AnalyticsSection({ videoId }: AnalyticsSectionProps) {
  const { data: analytics, isLoading } = useQuery<{
    totalComments: number;
    totalLikes: number;
    withReplies: number;
    averageLikes: number;
  }>({
    queryKey: ['/api/videos', videoId, 'analytics'],
    queryFn: async () => {
      const response = await fetch(`/api/videos/${videoId}/analytics`);
      if (!response.ok) throw new Error('Erro ao carregar analytics');
      return response.json();
    },
    enabled: !!videoId,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="h-4 bg-gray-300 rounded w-20 mb-2"></div>
                  <div className="h-8 bg-gray-300 rounded w-16"></div>
                </div>
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!analytics) {
    return null;
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const stats = [
    {
      title: "Total de Comentários",
      value: formatNumber(analytics.totalComments),
      icon: MessageSquare,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total de Curtidas",
      value: formatNumber(analytics.totalLikes),
      icon: ThumbsUp,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Com Respostas",
      value: formatNumber(analytics.withReplies),
      icon: MessageCircle,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Média de Curtidas",
      value: formatNumber(analytics.averageLikes),
      icon: BarChart3,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
