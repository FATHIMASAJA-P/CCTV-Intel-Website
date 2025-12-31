import { motion } from 'motion/react';
import { ArrowLeft, Clock, Target, TrendingUp, Download, Play } from 'lucide-react';
import type { DetectionResult } from '../App';

interface AnalysisResultsProps {
  results: DetectionResult[];
  videoFile: File | null;
  onReset: () => void;
}

export function AnalysisResults({ results, videoFile, onReset }: AnalysisResultsProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const averageConfidence = results.reduce((acc, r) => acc + r.confidence, 0) / results.length;

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={onReset}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>New Analysis</span>
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl text-white mb-2">Analysis Complete</h2>
              <p className="text-slate-400">
                Found {results.length} detections in {videoFile?.name}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl flex items-center gap-2 shadow-lg shadow-violet-500/25"
            >
              <Download className="w-5 h-5" />
              <span>Export Report</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            {
              icon: Target,
              label: 'Total Detections',
              value: results.length.toString(),
              color: 'violet',
            },
            {
              icon: TrendingUp,
              label: 'Avg. Confidence',
              value: `${(averageConfidence * 100).toFixed(1)}%`,
              color: 'green',
            },
            {
              icon: Clock,
              label: 'Duration',
              value: formatTime(Math.max(...results.map(r => r.timestamp))),
              color: 'blue',
            },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="relative backdrop-blur-xl bg-slate-900/50 border border-white/10 rounded-2xl p-6"
            >
              <div className={`absolute inset-0 bg-gradient-to-br from-${stat.color}-500/5 to-${stat.color}-500/0 rounded-2xl`} />
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">{stat.label}</p>
                  <p className="text-3xl text-white">{stat.value}</p>
                </div>
                <div className={`p-3 bg-${stat.color}-500/10 rounded-xl border border-${stat.color}-500/20`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative backdrop-blur-xl bg-slate-900/50 border border-white/10 rounded-2xl p-8"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-purple-500/5 rounded-2xl" />
          
          <div className="relative">
            <h3 className="text-xl text-white mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-violet-400" />
              Detection Timeline
            </h3>

            <div className="space-y-4">
              {results.map((result, i) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  whileHover={{ scale: 1.01, x: 4 }}
                  className="relative group"
                >
                  <div className="flex items-center gap-4 p-4 bg-slate-950/50 rounded-xl border border-white/5 hover:border-violet-500/30 transition-all cursor-pointer">
                    {/* Timeline indicator */}
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="absolute inset-0 bg-violet-500 blur-md opacity-50 group-hover:opacity-100 transition-opacity" />
                        <div className="relative w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <Play className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-violet-400">Timestamp</span>
                        <span className="text-white">{formatTime(result.timestamp)}</span>
                      </div>
                    </div>

                    {/* Detection info */}
                    <div className="flex-1 flex items-center justify-between">
                      <div>
                        <p className="text-white">{result.object}</p>
                        <p className="text-xs text-slate-500">Object detected</p>
                      </div>
                      
                      {/* Confidence meter */}
                      <div className="flex items-center gap-3">
                        <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${result.confidence * 100}%` }}
                            transition={{ delay: 0.5 + i * 0.05, duration: 0.5 }}
                            className={`h-full rounded-full ${
                              result.confidence > 0.9 
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                                : result.confidence > 0.8
                                ? 'bg-gradient-to-r from-violet-500 to-purple-500'
                                : 'bg-gradient-to-r from-yellow-500 to-orange-500'
                            }`}
                          />
                        </div>
                        <span className="text-sm text-slate-300 w-12 text-right">
                          {(result.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Video Preview Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 relative backdrop-blur-xl bg-slate-900/50 border border-white/10 rounded-2xl p-6"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-purple-500/5 rounded-2xl" />
          <div className="relative">
            <h3 className="text-xl text-white mb-4 flex items-center gap-2">
              <Play className="w-5 h-5 text-violet-400" />
              Video Preview
            </h3>
            <div className="aspect-video bg-slate-950 rounded-xl flex items-center justify-center border border-white/5">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-violet-500/20 to-purple-500/20 rounded-full flex items-center justify-center border border-violet-500/30">
                  <Play className="w-8 h-8 text-violet-400" />
                </div>
                <p className="text-slate-400">Video preview with annotated detections</p>
                <p className="text-sm text-slate-500 mt-1">Click any timeline item to jump to that moment</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
