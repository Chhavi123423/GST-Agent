import React from 'react';
import { motion } from 'framer-motion';
import { FileSearch, Landmark, Calculator, FileText, ShieldAlert, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

const agentIcons = {
  1: FileSearch,
  2: Landmark,
  3: Calculator,
  4: FileText,
  5: ShieldAlert
};

export const AgentCard = ({ index, name, status, confidence, isActive }) => {
  const Icon = agentIcons[index] || FileSearch;

  // Set colors and shadows based on status values
  const getStatusStyles = () => {
    switch (status) {
      case 'running':
        return {
          border: 'border-blue-500/50 bg-blue-500/5',
          shadow: 'shadow-[0_0_15px_rgba(59,130,246,0.25)]',
          badgeBg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
          text: 'text-blue-400',
          iconGlow: 'bg-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.3)]',
          badgeText: 'Analyzing...'
        };
      case 'success':
        return {
          border: 'border-emerald-500/30 bg-emerald-500/5',
          shadow: 'shadow-[0_0_15px_rgba(16,185,129,0.15)]',
          badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          text: 'text-emerald-400',
          iconGlow: 'bg-emerald-500/20',
          badgeText: 'Completed'
        };
      case 'warning':
        return {
          border: 'border-amber-500/30 bg-amber-500/5',
          shadow: 'shadow-[0_0_15px_rgba(245,158,11,0.15)]',
          badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          text: 'text-amber-400',
          iconGlow: 'bg-amber-500/20',
          badgeText: 'Warning'
        };
      case 'error':
        return {
          border: 'border-red-500/30 bg-red-500/5',
          shadow: 'shadow-[0_0_15px_rgba(239,68,68,0.15)]',
          badgeBg: 'bg-red-500/10 text-red-400 border-red-500/20',
          text: 'text-red-400',
          iconGlow: 'bg-red-500/20',
          badgeText: 'Failed'
        };
      case 'idle':
      default:
        return {
          border: 'border-white/5 bg-transparent',
          shadow: 'shadow-none',
          badgeBg: 'bg-white/5 text-gray-500 border-transparent',
          text: 'text-gray-500',
          iconGlow: 'bg-white/5',
          badgeText: 'Idle'
        };
    }
  };

  const styles = getStatusStyles();

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className={`glass-panel border p-5 rounded-2xl flex flex-col justify-between h-[170px] relative overflow-hidden transition-all duration-300 ${styles.border} ${styles.shadow} ${
        isActive ? 'ring-1 ring-blue-500/30 scale-[1.01]' : ''
      }`}
    >
      {/* Dynamic pulse background for running state */}
      {status === 'running' && (
        <div className="absolute inset-0 bg-blue-500/2 animate-[pulse_2s_infinite]" />
      )}

      {/* Top Header */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border border-white/5 flex items-center justify-center ${styles.text} ${styles.iconGlow}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-500 font-extrabold uppercase tracking-wider">Agent 0{index}</span>
            <h4 className="text-white text-sm font-semibold truncate leading-none mt-0.5">{name}</h4>
          </div>
        </div>

        {/* Dynamic status badge */}
        <div className={`px-2.5 py-0.5 rounded-md border text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${styles.badgeBg}`}>
          {status === 'running' && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
          {status === 'success' && <CheckCircle2 className="w-2.5 h-2.5" />}
          {status === 'error' && <AlertCircle className="w-2.5 h-2.5" />}
          <span>{styles.badgeText}</span>
        </div>
      </div>

      {/* Center Details */}
      <div className="mt-4 z-10 flex-1 flex flex-col justify-end">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-[9px] text-gray-500 uppercase tracking-widest font-semibold">Confidence Rating</span>
            <div className="text-lg font-bold text-white tracking-tight mt-0.5">
              {status === 'idle' ? '--' : `${confidence.toFixed(1)}%`}
            </div>
          </div>

          {/* Simple structural status percentage bar */}
          <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div 
              className={`h-full rounded-full ${
                status === 'success' ? 'bg-emerald-500' :
                status === 'warning' ? 'bg-amber-500' :
                status === 'error' ? 'bg-red-500' : 'bg-blue-500'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${confidence}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AgentCard;
