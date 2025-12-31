import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VideoUpload } from './components/VideoUpload';
import { AnalysisResults } from './components/AnalysisResults';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { projectId, publicAnonKey } from './utils/supabase/info';

export interface DetectionResult {
  id: string;
  timestamp: number;
  object: string;
  confidence: number;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-e302844a`;

export default function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<DetectionResult[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [userId] = useState(() => `user_${Date.now()}`); // Simple user ID for demo

  const handleAnalysis = async (file: File, prompt: string) => {
    setVideoFile(file);
    setIsAnalyzing(true);
    setShowResults(false);

    try {
      // Step 1: Upload video
      const formData = new FormData();
      formData.append('video', file);
      formData.append('userId', userId);

      const uploadResponse = await fetch(`${API_URL}/upload-video`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: formData,
      });

      if (!uploadResponse.ok) {
        const error = await uploadResponse.json();
        throw new Error(error.error || 'Failed to upload video');
      }

      const { videoId } = await uploadResponse.json();
      console.log('Video uploaded:', videoId);

      // Step 2: Analyze video
      const analyzeResponse = await fetch(`${API_URL}/analyze-video`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ videoId, prompt }),
      });

      if (!analyzeResponse.ok) {
        const error = await analyzeResponse.json();
        throw new Error(error.error || 'Failed to analyze video');
      }

      const { detections } = await analyzeResponse.json();
      console.log('Analysis complete:', detections);

      setResults(detections);
      setShowResults(true);
    } catch (error) {
      console.error('Error during analysis:', error);
      alert('Error: ' + error.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setShowResults(false);
    setResults([]);
    setVideoFile(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.1),rgba(255,255,255,0))]" />
      
      <div className="relative">
        <Header />
        
        <main>
          <AnimatePresence mode="wait">
            {!showResults ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Hero />
                <VideoUpload 
                  onAnalyze={handleAnalysis} 
                  isAnalyzing={isAnalyzing}
                />
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AnalysisResults 
                  results={results}
                  videoFile={videoFile}
                  onReset={handleReset}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}