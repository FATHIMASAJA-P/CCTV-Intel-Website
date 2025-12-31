import { motion } from 'motion/react';

export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer ring */}
      <motion.circle
        cx="20"
        cy="20"
        r="18"
        stroke="url(#gradient1)"
        strokeWidth="1.5"
        fill="none"
        initial={{ pathLength: 0, rotate: 0 }}
        animate={{ 
          pathLength: 1, 
          rotate: 360,
        }}
        transition={{
          pathLength: { duration: 2, ease: "easeInOut" },
          rotate: { duration: 20, repeat: Infinity, ease: "linear" },
        }}
      />
      
      {/* Camera lens outer */}
      <motion.circle
        cx="20"
        cy="20"
        r="12"
        stroke="url(#gradient2)"
        strokeWidth="2"
        fill="none"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
      />
      
      {/* Camera lens inner */}
      <motion.circle
        cx="20"
        cy="20"
        r="7"
        fill="url(#gradient3)"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
      />
      
      {/* Center dot */}
      <motion.circle
        cx="20"
        cy="20"
        r="3"
        fill="white"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.2, 1] }}
        transition={{ delay: 0.7, duration: 0.5 }}
      />
      
      {/* Scan lines */}
      {[0, 1, 2].map((i) => (
        <motion.line
          key={i}
          x1="8"
          y1={12 + i * 6}
          x2="32"
          y2={12 + i * 6}
          stroke="url(#gradient4)"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.6"
          initial={{ pathLength: 0 }}
          animate={{ 
            pathLength: [0, 1, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut",
          }}
        />
      ))}
      
      {/* Corner brackets */}
      {[
        { x: 6, y: 6, rotate: 0 },
        { x: 34, y: 6, rotate: 90 },
        { x: 34, y: 34, rotate: 180 },
        { x: 6, y: 34, rotate: 270 },
      ].map((corner, i) => (
        <motion.g
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.3,
          }}
        >
          <path
            d={`M ${corner.x} ${corner.y} L ${corner.x + (Math.cos((corner.rotate * Math.PI) / 180) * 5)} ${corner.y} M ${corner.x} ${corner.y} L ${corner.x} ${corner.y + (Math.sin((corner.rotate * Math.PI) / 180) * 5)}`}
            stroke="#8B5CF6"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${corner.rotate} ${corner.x} ${corner.y})`}
          />
        </motion.g>
      ))}
      
      <defs>
        <linearGradient id="gradient1" x1="0" y1="0" x2="40" y2="40">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="50%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        
        <linearGradient id="gradient2" x1="8" y1="8" x2="32" y2="32">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        
        <radialGradient id="gradient3">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.4" />
        </radialGradient>
        
        <linearGradient id="gradient4" x1="8" y1="0" x2="32" y2="0">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
          <stop offset="50%" stopColor="#A78BFA" stopOpacity="1" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
