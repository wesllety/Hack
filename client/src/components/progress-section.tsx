import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { ExtractionJob } from "@shared/schema";
import { RefreshCw } from "lucide-react";
import { queryClient } from "@/lib/queryClient";

interface ProgressSectionProps {
  job: ExtractionJob;
  onJobUpdate: (job: ExtractionJob) => void;
}

export default function ProgressSection({ job, onJobUpdate }: ProgressSectionProps) {
  const { data: updatedJob, isLoading } = useQuery<ExtractionJob>({
    queryKey: ['/api/extraction-jobs', job.id],
    refetchInterval: job.status === 'processing' ? 2000 : false,
    enabled: !!job.id,
  });

  useEffect(() => {
    if (updatedJob && updatedJob.id === job.id) {
      onJobUpdate(updatedJob);
      
      // Se a extração foi concluída, invalidar cache dos comentários
      if (updatedJob.status === 'completed') {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/videos', updatedJob.videoId, 'comments'] 
        });
        queryClient.invalidateQueries({ 
          queryKey: ['/api/videos', updatedJob.videoId, 'analytics'] 
        });
      }
    }
  }, [updatedJob, job.id, onJobUpdate]);

  if (!job || job.status !== 'processing') {
    return null;
  }

  const currentJob = updatedJob || job;

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <RefreshCw className="text-youtube-red animate-spin" size={24} />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Extraindo Comentários...</h3>
          <p className="text-gray-600 mb-4">
            Processando comentário {currentJob.processedComments || 0} de {currentJob.totalComments || '...'}
          </p>
          
          <Progress value={currentJob.progress || 0} className="w-full mb-4" />
          
          <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
            Cancelar Extração
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
