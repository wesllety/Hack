import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Video, ExtractionJob } from "@shared/schema";
import { Youtube, Download, Settings, X } from "lucide-react";

interface InputSectionProps {
  onVideoExtracted: (video: Video) => void;
  onExtractionStarted: (job: ExtractionJob) => void;
}

export default function InputSection({ onVideoExtracted, onExtractionStarted }: InputSectionProps) {
  const [url, setUrl] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [includeReplies, setIncludeReplies] = useState(true);
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [commentLimit, setCommentLimit] = useState("1000");
  const [exportFormat, setExportFormat] = useState("csv");
  const { toast } = useToast();

  const extractVideoMutation = useMutation({
    mutationFn: async (videoUrl: string) => {
      const res = await apiRequest("POST", "/api/videos/extract", { url: videoUrl });
      return res.json();
    },
    onSuccess: (video: Video) => {
      onVideoExtracted(video);
      toast({
        title: "Sucesso!",
        description: "Informações do vídeo carregadas com sucesso.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao carregar informações do vídeo",
        variant: "destructive",
      });
    },
  });

  const extractCommentsMutation = useMutation({
    mutationFn: async ({ videoId, maxComments }: { videoId: string; maxComments: number }) => {
      const res = await apiRequest("POST", `/api/videos/${videoId}/extract-comments`, { maxComments });
      return res.json();
    },
    onSuccess: (job: ExtractionJob) => {
      onExtractionStarted(job);
      toast({
        title: "Extração iniciada!",
        description: "A extração de comentários foi iniciada. Aguarde...",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao iniciar extração de comentários",
        variant: "destructive",
      });
    },
  });

  const handleExtraction = async () => {
    if (!url.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, insira um URL ou ID do vídeo",
        variant: "destructive",
      });
      return;
    }

    try {
      // First extract video info
      const video = await extractVideoMutation.mutateAsync(url);
      
      // Then start comment extraction automatically
      const maxComments = commentLimit === "Todos" ? 10000 : parseInt(commentLimit);
      await extractCommentsMutation.mutateAsync({ videoId: video.id, maxComments });
    } catch (error) {
      // Errors are handled by the mutation onError callbacks
    }
  };

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Extrair Comentários do YouTube</h2>
            <p className="text-gray-600">Cole o link do vídeo ou apenas o ID para começar a extração</p>
          </div>
          
          <div className="space-y-4">
            <div className="relative">
              <Label htmlFor="youtube-url" className="block text-sm font-medium text-gray-700 mb-2">
                Link ou ID do Vídeo
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Youtube className="text-youtube-red" size={20} />
                </div>
                <Input
                  id="youtube-url"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ ou dQw4w9WgXcQ"
                  className="pl-12 pr-12"
                />
                {url && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <button
                      onClick={() => setUrl("")}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Formatos aceitos: URL completa, URL encurtada ou apenas o ID do vídeo
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleExtraction}
                disabled={extractVideoMutation.isPending || extractCommentsMutation.isPending}
                className="flex-1 bg-youtube-red hover:bg-youtube-red/90"
              >
                <Download className="mr-2" size={16} />
                {extractVideoMutation.isPending || extractCommentsMutation.isPending 
                  ? "Extraindo..." 
                  : "Extrair Comentários"
                }
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                <Settings className="mr-2" size={16} />
                Opções
              </Button>
            </div>
          </div>

          {showAdvanced && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Configurações Avançadas</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="include-replies"
                    checked={includeReplies}
                    onCheckedChange={(checked) => setIncludeReplies(checked as boolean)}
                  />
                  <Label htmlFor="include-replies" className="text-sm text-gray-700">
                    Incluir respostas
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="pinned-only"
                    checked={pinnedOnly}
                    onCheckedChange={(checked) => setPinnedOnly(checked as boolean)}
                  />
                  <Label htmlFor="pinned-only" className="text-sm text-gray-700">
                    Apenas comentários fixados
                  </Label>
                </div>
                <div>
                  <Label className="block text-sm text-gray-700 mb-1">Limite de comentários</Label>
                  <Select value={commentLimit} onValueChange={setCommentLimit}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="100">100</SelectItem>
                      <SelectItem value="500">500</SelectItem>
                      <SelectItem value="1000">1000</SelectItem>
                      <SelectItem value="Todos">Todos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="block text-sm text-gray-700 mb-1">Formato de exportação</Label>
                  <Select value={exportFormat} onValueChange={setExportFormat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="json">JSON</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
