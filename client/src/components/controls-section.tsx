import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Download, Share2, Search, Grid3X3, List } from "lucide-react";

interface ControlsSectionProps {
  videoId: string;
  sortBy: 'relevance' | 'likes' | 'newest' | 'oldest';
  onSortChange: (value: 'relevance' | 'likes' | 'newest' | 'oldest') => void;
  filterBy: 'all' | 'replies' | 'no-replies' | 'high-likes';
  onFilterChange: (value: 'all' | 'replies' | 'no-replies' | 'high-likes') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function ControlsSection({
  videoId,
  sortBy,
  onSortChange,
  filterBy,
  onFilterChange,
  searchQuery,
  onSearchChange,
}: ControlsSectionProps) {
  const { data: commentsData } = useQuery<{ comments: any[]; total: number }>({
    queryKey: ['/api/videos', videoId, 'comments', 'summary'],
    queryFn: async () => {
      const response = await fetch(`/api/videos/${videoId}/comments?page=1&limit=1`);
      if (!response.ok) throw new Error('Erro ao carregar dados');
      return response.json();
    },
    enabled: !!videoId,
  });

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const response = await fetch(`/api/videos/${videoId}/export?format=${format}`);
      if (!response.ok) throw new Error('Erro ao exportar');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `comments-${videoId}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Erro ao exportar:', error);
    }
  };

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Comentários Extraídos</h3>
            <p className="text-sm text-gray-600">
              {commentsData?.total || 0} comentários {commentsData?.total ? 'encontrados' : 'aguardando extração'}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <Button
              onClick={() => handleExport('csv')}
              className="bg-youtube-red hover:bg-youtube-red/90"
              size="sm"
            >
              <Download className="mr-2" size={16} />
              Exportar CSV
            </Button>
            <Button
              onClick={() => handleExport('json')}
              variant="outline"
              size="sm"
            >
              <Download className="mr-2" size={16} />
              Exportar JSON
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="mr-2" size={16} />
              Compartilhar
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Buscar comentários
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="text-gray-400" size={16} />
                </div>
                <Input
                  type="text"
                  placeholder="Digite para buscar..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenar por
              </Label>
              <Select value={sortBy} onValueChange={onSortChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">Relevância</SelectItem>
                  <SelectItem value="likes">Mais curtidos</SelectItem>
                  <SelectItem value="newest">Mais recentes</SelectItem>
                  <SelectItem value="oldest">Mais antigos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Filtrar por
              </Label>
              <Select value={filterBy} onValueChange={onFilterChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os comentários</SelectItem>
                  <SelectItem value="replies">Com respostas</SelectItem>
                  <SelectItem value="no-replies">Sem respostas</SelectItem>
                  <SelectItem value="high-likes">Muito curtidos (100+)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-end">
            <div className="flex rounded-lg border border-gray-300 overflow-hidden">
              <Button
                variant="ghost"
                size="sm"
                className="px-3 py-2 bg-youtube-red text-white hover:bg-youtube-red/90"
              >
                <Grid3X3 size={16} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="px-3 py-2 bg-white text-gray-700 hover:bg-gray-50"
              >
                <List size={16} />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
