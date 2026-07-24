import API from './api';

// Utility helper to map agent index to standard display names
const getAgentNameByIndex = (index) => {
  const names = {
    1: 'Gemini Data Extractor',
    2: 'Registry Validator',
    3: 'Arithmetic Auditor',
    4: 'Semantic Explainer',
    5: 'Risk & Fraud Analyzer'
  };
  return names[index] || 'AI Agent';
};

export const agentService = {
  getVerificationReport: async (invoiceId) => {
    console.log('[API] GET /results/' + invoiceId);
    const response = await API.get(`/results/${invoiceId}`);
    if (response.data && response.data.success) {
      return { data: response.data.data };
    }
    return response;
  },

  /**
   * Runs the backend multi-agent pipeline using file uploads and Server-Sent Events (SSE).
   * 
   * @param {File} file - HTML5 File object from dropzone/input.
   * @param {string} taskId - Backend upload session id returned by /upload.
   * @param {function} onProgress - Callback triggered on progress events.
   * @returns {function} Cleanup function to close the SSE connection.
   */
  runVerificationPipeline: (file, taskId, onProgress) => {
    const weights = localStorage.getItem('agent_weights') || '{}';
    let eventSource = null;
    let isCancelled = false;
    let isCompleted = false;

    const connectToStream = (uploadTaskId) => {
      if (isCancelled) return;

      const baseURL = API.defaults.baseURL || 'http://localhost:8000/api/v1';
      const streamURL = `${baseURL}/upload/stream/${uploadTaskId}?weights=${encodeURIComponent(weights)}`;
      console.log('[SSE] Connecting to stream:', streamURL);

      eventSource = new EventSource(streamURL);

      eventSource.onmessage = (event) => {
        if (isCancelled || isCompleted) {
          if (eventSource) eventSource.close();
          return;
        }

        try {
          const payload = JSON.parse(event.data);

          if (payload.complete) {
            isCompleted = true;
            eventSource.close();
            onProgress(null, true, payload.report);
          } else {
            onProgress({
              agentIndex: payload.agentIndex,
              agentName: getAgentNameByIndex(payload.agentIndex),
              status: payload.status,
              confidence: payload.confidence,
              logs: payload.logs
            }, false, null);
          }
        } catch (e) {
          console.error('[SSE] Failed to parse event payload:', e);
        }
      };

      eventSource.onerror = (err) => {
        if (isCompleted || isCancelled) {
          // Stream closed normally after completion
          return;
        }
        console.error('[SSE] EventSource connection error or disconnect:', err);
        eventSource.close();
        onProgress({
          agentIndex: 1,
          agentName: 'Gemini Data Extractor',
          status: 'error',
          confidence: 0,
          logs: ['[SYSTEM] Server-Sent Events connection failed. Endpoint offline or timeout.']
        }, false, null);
      };
    };

    if (taskId) {
      connectToStream(taskId);
    } else {
      const formData = new FormData();
      formData.append('file', file);

      API.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
        .then(response => {
          if (response.data && response.data.success) {
            connectToStream(response.data.task_id);
          } else {
            throw new Error('Upload session initiation failed.');
          }
        })
        .catch(error => {
          if (isCancelled) return;
          console.error('[API] File upload failed:', error);
          onProgress({
            agentIndex: 1,
            agentName: 'Gemini Data Extractor',
            status: 'error',
            confidence: 0,
            logs: [`[SYSTEM] Upload error: ${error.message || 'Server connection failed.'}`]
          }, false, null);
        });
    }

    // Return cancellation cleanup function
    return () => {
      isCancelled = true;
      if (eventSource) {
        eventSource.close();
        console.log('[SSE] Stream closed by client cancellation.');
      }
    };
  }
};

export default agentService;
