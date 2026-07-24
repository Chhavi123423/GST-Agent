import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const StatCard = ({ title, value, change, isPositive, icon: Icon, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="glass-panel p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden group min-h-[140px]"
    >
      {/* Decorative Corner Glow */}
      <div className="absolute -right-6 -top-6 w-20 h-20 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all duration-300" />
      
      <div className="flex items-center justify-between mb-4">
        <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">{title}</span>
        <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
          <p className="text-[10px] text-gray-500 mt-1">Reflects last 30 days active audits</p>
        </div>

        {change && (
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
            isPositive 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' 
              : 'bg-red-500/10 text-red-400 border border-red-500/10'
          }`}>
            {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {change}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
