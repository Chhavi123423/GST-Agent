import React, { createContext, useState, useContext } from 'react';
import { agentService } from '../services/agentService';
import { invoiceService } from '../services/invoiceService';

const VerificationContext = createContext(null);

export const VerificationProvider = ({ children }) => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStep, setActiveStep] = useState(0); // 1 to 5 representing current running agent
  const [agentStates, setAgentStates] = useState({
    1: { name: 'Gemini Data Extractor', status: 'idle', confidence: 0, logs: [] },
    2: { name: 'Registry Validator', status: 'idle', confidence: 0, logs: [] },
    3: { name: 'Arithmetic Auditor', status: 'idle', confidence: 0, logs: [] },
    4: { name: 'Semantic Explainer', status: 'idle', confidence: 0, logs: [] },
    5: { name: 'Risk & Fraud Analyzer', status: 'idle', confidence: 0, logs: [] }
  });
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [resultReport, setResultReport] = useState(null);

  const startVerification = (file, taskId, onCompleteCallback) => {
    setUploadedFile({
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
      type: file.type
    });
    setIsProcessing(true);
    setActiveStep(1);
    setConsoleLogs(['[SYSTEM] Initializing Multi-Agent Verification Pipeline...', `[SYSTEM] Processing target document: ${file.name}`]);
    setResultReport(null);
    
    // Reset agent states to idle
    setAgentStates({
      1: { name: 'Gemini Data Extractor', status: 'idle', confidence: 0, logs: [] },
      2: { name: 'Registry Validator', status: 'idle', confidence: 0, logs: [] },
      3: { name: 'Arithmetic Auditor', status: 'idle', confidence: 0, logs: [] },
      4: { name: 'Semantic Explainer', status: 'idle', confidence: 0, logs: [] },
      5: { name: 'Risk & Fraud Analyzer', status: 'idle', confidence: 0, logs: [] }
    });

    // Run the backend verification pipeline
    agentService.runVerificationPipeline(file, taskId, (progressUpdate, isCompleted, finalReport) => {
      if (isCompleted) {
        setIsProcessing(false);
        setResultReport(finalReport);
        
        // Add to history store
        invoiceService.saveResultToHistory(finalReport);
        
        setConsoleLogs(prev => [
          ...prev, 
          '[SYSTEM] Pipeline execution completed successfully.',
          `[SYSTEM] Verdict: ${finalReport.riskLevel} (${finalReport.trustScore}/100 Trust Score)`
        ]);

        if (onCompleteCallback) {
          onCompleteCallback(finalReport);
        }
      } else if (progressUpdate) {
        const { agentIndex, status, confidence, logs } = progressUpdate;
        setActiveStep(agentIndex);
        
        // Update specific agent state
        setAgentStates(prev => {
          const updatedLogs = [...prev[agentIndex].logs, ...logs];
          return {
            ...prev,
            [agentIndex]: {
              ...prev[agentIndex],
              status,
              confidence,
              logs: updatedLogs
            }
          };
        });

        // Add formatted timestamps to terminal console logs
        const timeStamp = new Date().toLocaleTimeString();
        const formattedLogs = logs.map(log => `[${timeStamp}] [Agent ${agentIndex} - ${progressUpdate.agentName}]: ${log}`);
        setConsoleLogs(prev => [...prev, ...formattedLogs]);
      }
    });
  };

  const clearVerification = () => {
    setUploadedFile(null);
    setIsProcessing(false);
    setActiveStep(0);
    setConsoleLogs([]);
    setResultReport(null);
    setAgentStates({
      1: { name: 'Gemini Data Extractor', status: 'idle', confidence: 0, logs: [] },
      2: { name: 'Registry Validator', status: 'idle', confidence: 0, logs: [] },
      3: { name: 'Arithmetic Auditor', status: 'idle', confidence: 0, logs: [] },
      4: { name: 'Semantic Explainer', status: 'idle', confidence: 0, logs: [] },
      5: { name: 'Risk & Fraud Analyzer', status: 'idle', confidence: 0, logs: [] }
    });
  };

  const value = {
    uploadedFile,
    isProcessing,
    activeStep,
    agentStates,
    consoleLogs,
    resultReport,
    startVerification,
    clearVerification
  };

  return (
    <VerificationContext.Provider value={value}>
      {children}
    </VerificationContext.Provider>
  );
};

export const useVerification = () => {
  const context = useContext(VerificationContext);
  if (!context) {
    throw new Error('useVerification must be used within a VerificationProvider');
  }
  return context;
};

export default VerificationContext;
