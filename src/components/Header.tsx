import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { Logo } from './Logo';

export function Header() {
  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="relative z-10 border-b border-white/10 backdrop-blur-xl bg-slate-950/50"
    >
      <div className="max-w-7xl mx-auto px-6 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              initial={{ rotate: -180, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-violet-500 blur-xl opacity-50" />
              <div className="relative">
                <Logo />
              </div>
            </motion.div>
            <div>
              <h1 className="text-white flex items-center gap-2">
                CCTV Intel
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-4 h-4 text-violet-400" />
                </motion.div>
              </h1>
              <p className="text-xs text-slate-400">AI-Powered Video Analysis</p>
            </div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20"
          >
            <motion.div 
              className="w-2 h-2 rounded-full bg-green-500"
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [1, 0.5, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            />
            <span className="text-sm text-slate-300">Online</span>
          </motion.div>
        </div>
      </div>
    </motion.header>
  );
}