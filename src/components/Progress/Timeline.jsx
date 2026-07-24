import React from 'react';
import { motion } from 'framer-motion';
import { Check, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';

export const Timeline = ({ activeStep, agentStates }) => {
  const steps = [1, 2, 3, 4, 5];

  const getStepStatus = (index) => {
    if (activeStep > index) return 'success';
    if (activeStep === index) {
      return agentStates[index]?.status || 'running';
    }
    return 'pending';
  };

  const getStepColorClass = (status) => {
    switch (status) {
      case 'success':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          line: 'bg-emerald-500 shadow-[0_0_8px_#10b981]'
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          line: 'bg-amber-500 shadow-[0_0_8px_#f59e0b]'
        };
      case 'error':
        return {
          bg: 'bg-red-500/10 border-red-500/30 text-red-500',
          line: 'bg-red-500 shadow-[0_0_8px_#ef4444]'
        };
      case 'running':
        return {
          bg: 'bg-blue-600/20 border-blue-500 text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.4)]',
          line: 'bg-blue-900'
        };
      case 'pending':
      default:
        return {
          bg: 'bg-white/5 border-white/10 text-gray-500',
          line: 'bg-white/5'
        };
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-4">
      <div className="flex items-center justify-between relative">
        {/* Connecting track lines */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-white/5 z-0 rounded-full" />
        
        {steps.map((index, stepIdx) => {
          const status = getStepStatus(index);
          const styles = getStepColorClass(status);
          const isLast = stepIdx === steps.length - 1;

          return (
            <React.Fragment key={index}>
              {/* Stepper Node */}
              <div className="flex flex-col items-center relative z-10">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: stepIdx * 0.05 }}
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold text-sm transition-all duration-300 relative ${styles.bg}`}
                >
                  {status === 'running' && (
                    <div className="absolute inset-[-4px] rounded-full border-2 border-blue-500/30 animate-ping" />
                  )}

                  {status === 'success' && <Check className="w-5 h-5 stroke-[3px]" />}
                  {status === 'warning' && <AlertTriangle className="w-5 h-5" />}
                  {status === 'error' && <AlertTriangle className="w-5 h-5 text-red-500" />}
                  {status === 'running' && <Loader2 className="w-5 h-5 animate-spin" />}
                  {status === 'pending' && <span>0{index}</span>}
                </motion.div>

                {/* Subtitle labels */}
                <span className="text-[10px] text-gray-500 font-extrabold uppercase tracking-wider mt-2.5">
                  Agent 0{index}
                </span>
                <span className="text-[11px] text-white font-semibold mt-0.5 max-w-[80px] text-center truncate">
                  {agentStates[index]?.name.split(' ')[0]}
                </span>
              </div>

              {/* Individual Connector Line segment */}
              {!isLast && (
                <div className="flex-1 h-1 relative overflow-hidden mx-2 rounded-full z-0">
                  <motion.div 
                    className={`h-full absolute left-0 top-0 rounded-full ${styles.line}`}
                    initial={{ width: '0%' }}
                    animate={{ width: status === 'success' || status === 'warning' || status === 'error' ? '100%' : '0%' }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default Timeline;
