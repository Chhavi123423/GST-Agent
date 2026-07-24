import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, ArrowRight, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

export const RecentActivity = ({ activities = [], onView }) => {
  const navigate = useNavigate();

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Verified':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Tax Mismatch':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Invalid GSTIN':
      case 'Suspected Fraud':
      default:
        return 'bg-red-500/10 text-red-400 border-red-500/20';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-emerald-400';
    if (score >= 50) return 'text-amber-400';
    return 'text-red-500';
  };

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
        <h3 className="text-white text-base font-bold tracking-tight">Recent Verification Audits</h3>
        <button 
          onClick={() => navigate('/history')}
          className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          View all ledgers
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 space-y-3.5 overflow-y-auto max-h-[300px] pr-1">
        {activities.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-8">
            <p className="text-gray-500 text-xs">No recent audits registered.</p>
          </div>
        ) : (
          activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-blue-500/20 hover:bg-white/10 transition-all duration-200 group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 text-left">
                  <h4 className="text-xs font-semibold text-white leading-normal truncate max-w-[150px] sm:max-w-[200px]">
                    {activity.fileName}
                  </h4>
                  <p className="text-[10px] text-gray-500 mt-0.5 truncate max-w-[120px] sm:max-w-[180px]">
                    {activity.vendor}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {/* Score */}
                <div className="text-right hidden sm:block">
                  <span className={`text-xs font-bold ${getScoreColor(activity.trustScore)}`}>
                    {activity.trustScore}%
                  </span>
                  <span className="text-[9px] text-gray-500 block leading-none mt-0.5 uppercase tracking-wider">Score</span>
                </div>

                {/* Status tag */}
                <div className={`px-2.5 py-0.5 rounded-md border text-[9px] font-bold uppercase tracking-wider ${getStatusBadge(activity.status)}`}>
                  {activity.status}
                </div>

                {/* View CTA */}
                <button
                  onClick={() => onView(activity.id)}
                  className="p-1.5 rounded-lg bg-white/5 border border-white/5 group-hover:bg-blue-600 group-hover:border-blue-500 text-gray-400 group-hover:text-white transition-all duration-200 cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentActivity;
