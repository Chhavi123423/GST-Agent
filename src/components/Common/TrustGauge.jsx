import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

export const TrustGauge = ({ score = 0, size = 180, strokeWidth = 12 }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 200);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Decide colors and texts based on score values
  const getVerdict = () => {
    if (score >= 85) {
      return {
        label: 'Low Risk',
        colorClass: 'text-emerald-400',
        strokeColor: '#10B981',
        glowColor: 'rgba(16, 185, 129, 0.4)',
        bgGradient: 'from-emerald-500/10 to-transparent',
        borderClass: 'border-emerald-500/20',
        Icon: ShieldCheck
      };
    } else if (score >= 50) {
      return {
        label: 'Medium Risk',
        colorClass: 'text-amber-400',
        strokeColor: '#F59E0B',
        glowColor: 'rgba(245, 158, 11, 0.4)',
        bgGradient: 'from-amber-500/10 to-transparent',
        borderClass: 'border-amber-500/20',
        Icon: Shield
      };
    } else {
      return {
        label: 'High Risk',
        colorClass: 'text-red-500',
        strokeColor: '#EF4444',
        glowColor: 'rgba(239, 68, 68, 0.4)',
        bgGradient: 'from-red-500/10 to-transparent',
        borderClass: 'border-red-500/20',
        Icon: ShieldAlert
      };
    }
  };

  const verdict = getVerdict();
  const IconComponent = verdict.Icon;

  return (
    <div className="flex flex-col items-center justify-center p-6 glass-panel rounded-2xl relative overflow-hidden group">
      {/* Background radial gradient */}
      <div className={`absolute inset-0 bg-gradient-to-b ${verdict.bgGradient} opacity-30`} />

      <div className="relative" style={{ width: size, height: size }}>
        {/* SVG Circle Track and Fill */}
        <svg className="w-full h-full -rotate-90">
          {/* Base track circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-gray-800 fill-transparent"
            strokeWidth={strokeWidth}
          />
          {/* Active progress fill */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={verdict.strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 6px ${verdict.strokeColor})`
            }}
          />
        </svg>

        {/* Center overlay label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <IconComponent className={`w-6 h-6 mb-1 ${verdict.colorClass}`} />
          <motion.span 
            className="text-4xl font-extrabold text-white tracking-tight"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {animatedScore}
          </motion.span>
          <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Trust Rating</span>
        </div>
      </div>

      {/* Verdict Label */}
      <div className={`mt-5 px-4 py-1.5 rounded-full border ${verdict.borderClass} bg-black/25 text-xs font-bold tracking-wide uppercase ${verdict.colorClass}`}>
        {verdict.label}
      </div>
    </div>
  );
};

export default TrustGauge;
