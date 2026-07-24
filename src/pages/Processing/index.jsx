import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useVerification } from '../../context/VerificationContext';
import Timeline from '../../components/Progress/Timeline';
import AgentCard from '../../components/AgentCards/AgentCard';
import { Terminal, ShieldAlert, ArrowRight, CornerDownRight } from 'lucide-react';

export const Processing = () => {
  const navigate = useNavigate();
  const { 
    uploadedFile, 
    isProcessing, 
    activeStep, 
    agentStates, 
    consoleLogs, 
    resultReport 
  } = useVerification();
  const terminalEndRef = useRef(null);

  // Auto-scroll terminal console window to bottom
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleLogs]);

  // Handle results navigation
  const handleViewResults = () => {
    if (resultReport) {
      navigate(`/results?id=${resultReport.invoiceId}`);
    }
  };

  // Redirect if no file uploaded
  useEffect(() => {
    if (!uploadedFile && !isProcessing && !resultReport) {
      navigate('/upload');
    }
  }, [uploadedFile, isProcessing, resultReport, navigate]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* File status header banner */}
      {uploadedFile && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border-l-4 border-blue-500 relative overflow-hidden">
          <div className="flex items-center gap-4 text-left">
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
              <Terminal className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-white text-base font-bold tracking-tight">
                Auditing: {uploadedFile.name}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                File size: {uploadedFile.size} | Status: {isProcessing ? 'Verifying...' : 'Audit Complete'}
              </p>
            </div>
          </div>
          
          <AnimatePresence>
            {!isProcessing && resultReport && (
              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                whileHover={{ scale: 1.02 }}
                onClick={handleViewResults}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-2 hover:scale-[1.02] cursor-pointer"
              >
                View Verification Report
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Stepper Pipeline */}
      <Timeline activeStep={activeStep} agentStates={agentStates} />

      {/* Grid of Agent statuses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {[1, 2, 3, 4, 5].map((index) => (
          <AgentCard
            key={index}
            index={index}
            name={agentStates[index]?.name || ''}
            status={agentStates[index]?.status || 'idle'}
            confidence={agentStates[index]?.confidence || 0}
            isActive={activeStep === index}
          />
        ))}
      </div>

      {/* Simulated Terminal Console Logs Panel */}
      <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col text-left">
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-3.5">
          <div className="flex items-center gap-2 text-blue-400">
            <Terminal className="w-4.5 h-4.5" />
            <span className="text-white text-xs font-bold uppercase tracking-wider">Multi-Agent Console Stream</span>
          </div>
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
          </div>
        </div>

        <div className="bg-[#030712] p-4 rounded-xl max-h-[220px] overflow-y-auto font-mono text-[10px] space-y-2 border border-white/5 text-gray-400">
          {consoleLogs.map((log, idx) => {
            let colorClass = 'text-gray-400';
            if (log.includes('[SYSTEM]')) colorClass = 'text-blue-400 font-semibold';
            else if (log.includes('success') || log.includes('COMPLETED') || log.includes('MATCH')) colorClass = 'text-green-500';
            else if (log.includes('warning') || log.includes('Mismatch') || log.includes('discrepancy')) colorClass = 'text-amber-500';
            else if (log.includes('error') || log.includes('FAILED') || log.includes('Shell')) colorClass = 'text-red-500 font-semibold';
            
            return (
              <div key={idx} className={`flex items-start gap-2 leading-relaxed ${colorClass}`}>
                <CornerDownRight className="w-3 h-3 mt-0.5 shrink-0 opacity-55" />
                <span>{log}</span>
              </div>
            );
          })}
          <div ref={terminalEndRef} />
        </div>
      </div>
    </motion.div>
  );
};

export default Processing;
