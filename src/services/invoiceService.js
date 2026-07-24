import API from './api';

export const invoiceService = {
  uploadInvoice: async (file, onUploadProgress) => {
    console.log('[API] POST /upload - uploading', file.name);
    
    const formData = new FormData();
    formData.append('file', file);

    return API.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          onUploadProgress({
            loaded: progressEvent.loaded,
            total: progressEvent.total
          });
        }
      }
    });
  },

  saveResultToHistory: (report) => {
    console.log('Invoice audit record managed on server-side SQLite.');
  }
};

export default invoiceService;
