import Header from "../components/header";
import InputSection from "../components/input-section";
import ProgressSection from "../components/progress-section";
import VideoInfo from "../components/video-info";
import ControlsSection from "../components/controls-section";
import CommentsSection from "../components/comments-section";
import AnalyticsSection from "../components/analytics-section";
import Footer from "../components/footer";
import { useState } from "react";
import { Video, ExtractionJob } from "@shared/schema";

export default function Home() {
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null);
  const [extractionJob, setExtractionJob] = useState<ExtractionJob | null>(null);
  const [commentsPage, setCommentsPage] = useState(1);
  const [sortBy, setSortBy] = useState<'relevance' | 'likes' | 'newest' | 'oldest'>('relevance');
  const [filterBy, setFilterBy] = useState<'all' | 'replies' | 'no-replies' | 'high-likes'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="bg-gray-50 font-inter min-h-screen">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <InputSection 
          onVideoExtracted={setCurrentVideo}
          onExtractionStarted={setExtractionJob}
        />
        
        {extractionJob && extractionJob.status === 'processing' && (
          <ProgressSection 
            job={extractionJob}
            onJobUpdate={setExtractionJob}
          />
        )}
        
        {currentVideo && (
          <>
            <VideoInfo video={currentVideo} />
            
            <ControlsSection
              videoId={currentVideo.id}
              sortBy={sortBy}
              onSortChange={setSortBy}
              filterBy={filterBy}
              onFilterChange={setFilterBy}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
            
            <CommentsSection
              videoId={currentVideo.id}
              page={commentsPage}
              sortBy={sortBy}
              filterBy={filterBy}
              searchQuery={searchQuery}
              onPageChange={setCommentsPage}
            />
            
            <AnalyticsSection videoId={currentVideo.id} />
          </>
        )}
      </main>
      
      <Footer />
    </div>
  );
}
