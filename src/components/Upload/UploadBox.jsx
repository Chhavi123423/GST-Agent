import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, File, X, AlertCircle } from 'lucide-react';

export const UploadBox = ({ onUpload, acceptedFormats = '.pdf,.png,.jpg,.jpeg', maxSizeBytes = 5242880 }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const validateFile = (selectedFile) => {
    setError('');
    if (!selectedFile) return false;

    // Validate size limit (default 5MB)
    if (selectedFile.size > maxSizeBytes) {
      setError(`File is too large. Max size is ${(maxSizeBytes / (1024 * 1024)).toFixed(0)}MB.`);
      return false;
    }

    // Validate mime-type / extension
    const extension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    const formatsArray = acceptedFormats.split(',');
    if (!formatsArray.includes(extension)) {
      setError(`Unsupported file format. Supported formats: ${acceptedFormats}`);
      return false;
    }

    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = () => {
    if (file && onUpload) {
      onUpload(file);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Drop Area */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={!file ? triggerFileInput : undefined}
        className={`glass-panel border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 relative overflow-hidden group min-h-[300px] ${
          isDragActive 
            ? 'border-blue-500 bg-blue-500/5 shadow-[0_0_20px_rgba(59,130,246,0.15)]' 
            : 'border-white/10 hover:border-blue-500/50 hover:bg-white/5'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={acceptedFormats}
          onChange={handleChange}
        />

        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="empty-zone"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center space-y-4"
            >
              <div className="p-5 rounded-2xl bg-white/5 border border-white/5 text-blue-400 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-xl">
                <UploadCloud className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-white text-base font-bold tracking-tight">
                  Drag & Drop invoice file here
                </h3>
                <p className="text-gray-400 text-xs mt-1">
                  or <span className="text-blue-400 font-semibold underline">browse directories</span> to upload
                </p>
              </div>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">
                PDF, PNG, JPG (Max 5MB)
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="file-preview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex flex-col items-center space-y-5"
            >
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 w-full max-w-md relative overflow-hidden group/item">
                <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20">
                  <File className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <h4 className="text-white text-sm font-semibold truncate leading-none mb-1">
                    {file.name}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={removeFile}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/15 border border-white/5 hover:border-red-500/20 text-gray-400 hover:text-red-400 transition-all duration-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold tracking-wide uppercase px-8 py-3.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all duration-200 cursor-pointer w-full max-w-xs"
              >
                Analyze Invoice
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Error Alert panel */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-xs flex items-center gap-3"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadBox;
