import { useState, useRef } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { Upload, Search, Loader2, Video, FileVideo } from "lucide-react";

interface VideoUploadProps {}

export function VideoUpload({}: VideoUploadProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [outputVideoUrl, setOutputVideoUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setVideoFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!videoFile || !prompt.trim()) return;

    setIsAnalyzing(true);
    setTimestamps([]);
    setOutputVideoUrl(null);

    try {
      const formData = new FormData();
      formData.append("video", videoFile);
      formData.append("prompt", prompt);

      const res = await axios.post("http://localhost:5000/detect", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setTimestamps(res.data.timestamps || []);
      setOutputVideoUrl("http://localhost:5000/output");
    } catch (error) {
      console.error(error);
      alert("Error during detection");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <section className="relative max-w-4xl mx-auto px-6 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative backdrop-blur-xl bg-slate-900/50 border border-white/10 rounded-3xl p-8 shadow-2xl"
      >
        <div className="space-y-6">

          
          {/* Upload Video */}
<div>
  <label className="block text-sm text-slate-300 mb-3">
    Upload Video
  </label>

  <motion.div
    onDragEnter={handleDrag}
    onDragLeave={handleDrag}
    onDragOver={handleDrag}
    onDrop={handleDrop}
    onClick={() => fileInputRef.current?.click()}
    whileHover={{ scale: 1.01 }}
    whileTap={{ scale: 0.99 }}
    className={`relative border-2 border-dashed rounded-2xl p-12 cursor-pointer transition-all
      ${
        dragActive
          ? "border-violet-500 bg-violet-500/10"
          : "border-white/20 hover:border-violet-500/40 hover:bg-violet-500/5"
      }`}
  >
    <input
      ref={fileInputRef}
      type="file"
      accept="video/*"
      onChange={handleFileChange}
      className="hidden"
    />

    <div className="flex flex-col items-center gap-4 text-center">
      {/* Icon */}
      <div className="relative">
        <div className="absolute inset-0 bg-violet-500 blur-xl opacity-30" />
        <div className="relative bg-violet-500/20 p-5 rounded-2xl border border-violet-500/30">
          <Upload className="w-10 h-10 text-violet-300" />
        </div>
      </div>

      {/* Text */}
      <div>
        {videoFile ? (
          <>
            <p className="text-white font-medium">
              {videoFile.name}
            </p>
            <p className="text-sm text-slate-400 mt-1">
              {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </>
        ) : (
          <>
            <p className="text-white">
              Drop your video here or click to browse
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Supports MP4, MOV, AVI and more
            </p>
          </>
        )}
      </div>
    </div>
  </motion.div>
</div>


          {/* Prompt Input */}
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. person entering"
              className="w-full pl-10 p-3 rounded bg-slate-800 text-white"
            />
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleSubmit}
            disabled={isAnalyzing}
            className="w-full p-3 rounded bg-violet-600 text-white flex justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <Video /> Start Analysis
              </>
            )}
          </button>

          {/* Timestamps */}
          {timestamps.length > 0 && (
            <div className="text-white">
              <h3 className="font-semibold mt-4">Detection Timestamps</h3>
              <ul className="text-sm mt-2 space-y-1">
                {timestamps.map((t, i) => (
                  <li key={i}>⏱ {t} sec</li>
                ))}
              </ul>
            </div>
          )}

          {/* Output Video */}
          {outputVideoUrl && (
            <video
              src={outputVideoUrl}
              controls
              className="w-full mt-4 rounded-xl border border-white/10"
            />
          )}

        </div>
      </motion.div>
    </section>
  );
}
