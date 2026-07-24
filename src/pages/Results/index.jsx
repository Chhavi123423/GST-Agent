import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { agentService } from '../../services/agentService';
import TrustGauge from '../../components/Common/TrustGauge';
import { 
  ArrowLeft, 
  Download, 
  FileCode, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Building2, 
  FileSpreadsheet, 
  Calculator,
  Terminal,
  ShieldCheck,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { Modal } from 'antd';

export const Results = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);

  const reportId = searchParams.get('id') || 'inv_1092';

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const response = await agentService.getVerificationReport(reportId);
        setReport(response.data);
      } catch (err) {
        console.error('Error fetching verification report:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [reportId]);

  const handleDownloadPDF = () => {
    // Simulated print/PDF compile
    window.print();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Verified': return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10';
      case 'Tax Mismatch': return 'text-amber-400 border-amber-500/20 bg-amber-500/10';
      case 'Invalid GSTIN':
      default: return 'text-red-500 border-red-500/20 bg-red-500/10';
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-widest">Compiling Report Vectors...</span>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <h3 className="text-white text-lg font-bold">Verification Report Not Found</h3>
        <button onClick={() => navigate('/dashboard')} className="text-blue-400 mt-2 text-sm font-semibold underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  const { agent1, agent2, agent3, agent4, agent5 } = report;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div className="flex items-center gap-4 text-left">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-white text-2xl font-bold tracking-tight">{report.fileName}</h2>
              <span className={`px-2.5 py-0.5 rounded-md border text-[10px] font-extrabold uppercase tracking-widest ${getStatusColor(report.status)}`}>
                {report.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Audit conducted on: {report.date} | ID: {report.invoiceId}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsJsonModalOpen(true)}
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all hover:scale-[1.02] flex items-center gap-1.5 cursor-pointer"
          >
            <FileCode className="w-4 h-4" />
            Raw Payload JSON
          </button>
          <button
            onClick={handleDownloadPDF}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Print Audit Sheet
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: EXTRACTED INVOICE PREVIEW */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-3xl text-left space-y-6 relative overflow-hidden">
            {/* Corner watermarks */}
            <div className="absolute right-[-40px] top-[-20px] text-[70px] font-black text-white/[0.01] uppercase tracking-wider select-none font-mono">
              INVOICE
            </div>
            <div className="flex items-center gap-2 border-b border-white/5 pb-4 text-blue-400">
              <FileSpreadsheet className="w-5 h-5" />
              <h3 className="text-white text-base font-bold tracking-tight">Gemini OCR Extracted Schema</h3>
            </div>

            {/* Vendor & Buyer details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                <span className="text-gray-500 uppercase tracking-widest font-extrabold text-[9px] block">Supplier (Vendor)</span>
                <h4 className="text-white text-sm font-semibold">{agent1.data.vendorName}</h4>
                <p className="text-gray-400 mt-1 leading-normal">{agent1.data.vendorAddress}</p>
                <div className="pt-2 border-t border-white/5 mt-2 font-mono text-[10px] text-blue-400">
                  GSTIN: {agent1.data.vendorGstin}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                <span className="text-gray-500 uppercase tracking-widest font-extrabold text-[9px] block">Recipient (Buyer)</span>
                <h4 className="text-white text-sm font-semibold">{agent1.data.buyerName}</h4>
                <p className="text-gray-400 mt-1 leading-normal">{agent1.data.vendorAddress ? 'Registered Business Premises' : ''}</p>
                <div className="pt-2 border-t border-white/5 mt-2 font-mono text-[10px] text-blue-400">
                  GSTIN: {agent1.data.buyerGstin}
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Extracted Line Items</h4>
              <div className="overflow-x-auto rounded-xl border border-white/5 bg-black/10">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/5 text-gray-500 uppercase font-semibold text-[9px] tracking-wider">
                      <th className="p-3">Description</th>
                      <th className="p-3">HSN Code</th>
                      <th className="p-3 text-right">Tax Rate %</th>
                      <th className="p-3 text-right">Amount (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-gray-300">
                    {agent1.data.items && agent1.data.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="p-3 font-medium text-white">{item.description}</td>
                        <td className="p-3 font-mono text-[10px] text-blue-400">{item.hsn}</td>
                        <td className="p-3 text-right font-mono">{item.rate}%</td>
                        <td className="p-3 text-right font-mono">₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Arithmetic Summary Totals */}
            <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row sm:justify-end">
              <div className="w-full sm:w-64 space-y-2 text-xs font-mono">
                <div className="flex justify-between text-gray-500">
                  <span>Base Taxable Amount:</span>
                  <span className="text-white">₹{agent1.data.baseAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Calculated GST Tax:</span>
                  <span className="text-white">₹{agent1.data.taxAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between border-t border-white/5 pt-2 text-sm font-bold">
                  <span className="text-gray-400">Total Billed Invoice:</span>
                  <span className="text-blue-500">₹{agent1.data.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: GAUGE & AGENT CHECKS */}
        <div className="space-y-6">
          {/* Trust Gauge */}
          <TrustGauge score={report.trustScore} />

          {/* Agent 4: Explanation Narrative */}
          <div className="glass-panel p-5 rounded-2xl text-left space-y-3.5">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3.5 text-purple-400">
              <BookOpen className="w-4.5 h-4.5" />
              <h4 className="text-white text-xs font-bold uppercase tracking-wider">Semantic Explainer</h4>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed">
              {agent4.data.explanation}
            </p>
          </div>

          {/* Agent 2: GSTIN Registry Checks */}
          <div className="glass-panel p-5 rounded-2xl text-left space-y-3.5">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3.5 text-emerald-400">
              <Building2 className="w-4.5 h-4.5" />
              <h4 className="text-white text-xs font-bold uppercase tracking-wider">Entity Verification</h4>
            </div>
            
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center p-2 rounded-xl bg-white/5">
                <span className="text-gray-400">Vendor GSTIN Registry Status:</span>
                <span className={`font-bold flex items-center gap-1 ${agent2.data.vendorGstinStatus === 'Active' ? 'text-green-500' : 'text-red-500'}`}>
                  {agent2.data.vendorGstinStatus === 'Active' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {agent2.data.vendorGstinStatus}
                </span>
              </div>

              {agent2.data.vendorGstinRegisteredName && (
                <div className="flex flex-col p-2.5 rounded-xl bg-black/10 text-[11px] gap-1.5 leading-normal">
                  <span className="text-gray-500 uppercase tracking-widest font-extrabold text-[8px]">Legal Business Name Match</span>
                  <span className="text-white font-semibold">{agent2.data.vendorGstinRegisteredName}</span>
                  <span className={`text-[10px] flex items-center gap-1 ${agent2.data.vendorGstinMatch ? 'text-green-500' : 'text-yellow-500 font-semibold'}`}>
                    {agent2.data.vendorGstinMatch ? '100% exact match' : 'Entity registry name variance warning'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Agent 3: Tax Math Audit */}
          <div className="glass-panel p-5 rounded-2xl text-left space-y-3.5">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3.5 text-amber-500">
              <Calculator className="w-4.5 h-4.5" />
              <h4 className="text-white text-xs font-bold uppercase tracking-wider">Arithmetic Compliance</h4>
            </div>
            
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center p-2 rounded-xl bg-white/5">
                <span className="text-gray-400">Calculation check verdict:</span>
                <span className={`font-bold flex items-center gap-1 ${agent3.data.calculationsMatch ? 'text-green-500' : 'text-amber-500'}`}>
                  {agent3.data.calculationsMatch ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  {agent3.data.calculationsMatch ? 'All Rates Math Match' : 'Discrepancies Flagged'}
                </span>
              </div>
              
              {!agent3.data.calculationsMatch && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-[11px] space-y-1">
                  <div className="font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Tax Deficit: ₹{agent3.data.discrepancyAmount?.toFixed(2)} INR
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                    Tax charged in invoice exceeds legal rate calculation sums. Review pricing schedules with supplier.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Agent 5: Fraud indicators vectors check */}
          <div className="glass-panel p-5 rounded-2xl text-left space-y-3.5">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3.5 text-red-400">
              <ShieldCheck className="w-4.5 h-4.5 text-blue-500" />
              <h4 className="text-white text-xs font-bold uppercase tracking-wider">Threat Profile Vectors</h4>
            </div>
            
            <div className="space-y-2 text-xs">
              {agent5.data.indicators && agent5.data.indicators.map((ind, idx) => (
                <div key={idx} className="flex justify-between items-center p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                  <span className="text-gray-300 font-medium">{ind.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-gray-500 uppercase tracking-widest font-extrabold">Impact: {ind.impact}</span>
                    {ind.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* RAW JSON MODAL VIEW */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-white border-b border-white/5 pb-3">
            <Terminal className="w-4.5 h-4.5 text-blue-500" />
            <span className="text-sm font-bold uppercase tracking-wider font-sans">Raw Audit Response Payload</span>
          </div>
        }
        open={isJsonModalOpen}
        onCancel={() => setIsJsonModalOpen(false)}
        footer={null}
        width={700}
        style={{ top: 80 }}
        className="dark-modal"
      >
        <div className="bg-[#030712] p-4 rounded-xl border border-white/5 max-h-[450px] overflow-y-auto mt-4">
          <pre className="text-[10px] text-green-400 font-mono leading-relaxed whitespace-pre-wrap select-all">
            {JSON.stringify(report, null, 2)}
          </pre>
        </div>
      </Modal>

      {/* Override global ant modal styling for dark mode integration */}
      <style>{`
        .ant-modal-content {
          background-color: #111827 !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6) !important;
          border-radius: 20px !important;
        }
        .ant-modal-header {
          background-color: transparent !important;
          padding: 0 !important;
        }
        .ant-modal-close {
          color: rgba(255, 255, 255, 0.4) !important;
        }
        .ant-modal-close:hover {
          color: white !important;
        }
      `}</style>
    </motion.div>
  );
};

export default Results;
