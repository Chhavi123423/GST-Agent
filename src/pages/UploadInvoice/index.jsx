import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useVerification } from '../../context/VerificationContext';
import { invoiceService } from '../../services/invoiceService';
import UploadBox from '../../components/Upload/UploadBox';
import { Info, HelpCircle } from 'lucide-react';

export const UploadInvoice = () => {
  const navigate = useNavigate();
  const { startVerification } = useVerification();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const handleUploadSubmit = async (file) => {
    setUploading(true);
    setUploadProgress(0);
    setError('');

    try {
      // Simulate file upload api
      const uploadRes = await invoiceService.uploadInvoice(file, (progress) => {
        const percentage = Math.round((progress.loaded * 100) / progress.total);
        setUploadProgress(percentage);
      });

      if (uploadRes.data.success) {
        // Start multi-agent pipeline verification
        startVerification(file, uploadRes.data.task_id, (finalReport) => {
          // Completed verification pipeline callback
        });

        // Navigate to processing pipeline status page
        navigate('/processing');
      } else {
        setError('Upload failed. The server did not accept the invoice file.');
      }
    } catch (err) {
      console.error('Invoice upload failed:', err);
      setError(err?.response?.data?.detail || err.message || 'Invoice upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8 max-w-4xl mx-auto"
    >
      {/* Title Header */}
      <div className="text-center md:text-left">
        <h2 className="text-white text-2xl font-bold tracking-tight">Audit GST Invoice</h2>
        <p className="text-gray-400 text-xs mt-1">Upload billing documents to initiate multi-agent analysis.</p>
      </div>

      {error && (
        <div className="glass-panel p-4 rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Main upload body */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          {uploading ? (
            <div className="glass-panel p-12 rounded-3xl flex flex-col items-center justify-center min-h-[300px] border border-blue-500/20">
              <div className="relative w-20 h-20 mb-6">
                <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
                <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-xs text-white font-bold font-mono">
                  {uploadProgress}%
                </div>
              </div>
              <h3 className="text-white font-semibold text-sm">Uploading Document Payload</h3>
              <p className="text-gray-500 text-xs mt-1">Caching binary structure in sandbox environment...</p>
            </div>
          ) : (
            <UploadBox onUpload={handleUploadSubmit} />
          )}
        </div>

        {/* Info tips column */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden text-left">
            <div className="flex items-center gap-2 mb-3 text-blue-400">
              <Info className="w-5 h-5 shrink-0" />
              <h4 className="text-white text-sm font-bold tracking-tight">Audit Recommendations</h4>
            </div>
            <ul className="space-y-3.5 text-gray-400 text-xs leading-relaxed">
              <li>
                <span className="text-white font-medium">Clear Text Contrast</span>: Ensure all billing items, GSTIN structures, and HSN digits are legible in files.
              </li>
              <li>
                <span className="text-white font-medium">B2B Standard Layouts</span>: Framework works best with structured standard invoices containing SGST, CGST, and IGST breakdowns.
              </li>
              <li>
                <span className="text-white font-medium">Simulation Shortcuts</span>:
                <ul className="pl-4 list-disc mt-1 space-y-1 text-[11px] text-gray-500">
                  <li>Upload files containing <code className="text-blue-400">tax</code> or <code className="text-blue-400">mismatch</code> to trigger rate discrepancies.</li>
                  <li>Upload files with <code className="text-blue-400">fraud</code> or <code className="text-blue-400">bill_0912</code> to trigger registry failure flags.</li>
                </ul>
              </li>
            </ul>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center gap-4 text-left">
            <HelpCircle className="w-8 h-8 text-gray-500 shrink-0" />
            <div>
              <h5 className="text-white text-xs font-bold leading-normal">Need compliance assistance?</h5>
              <p className="text-gray-500 text-[10px] leading-normal mt-0.5">
                Visit documentation to learn more about the 5-Agent framework rating weightings.
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default UploadInvoice;
