import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const TrustScoreTrend = ({ data = [] }) => {
  return (
    <div className="w-full h-80 glass-panel p-6 rounded-2xl">
      <h3 className="text-white text-base font-bold tracking-tight mb-4">Trust Score & Fraud Volume Trends</h3>
      
      <ResponsiveContainer width="100%" height="90%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#6B7280" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#6B7280" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
            domain={[70, 100]}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#111827', 
              borderColor: 'rgba(255,255,255,0.08)',
              borderRadius: '12px',
              fontSize: '12px',
              color: '#F9FAFB'
            }} 
          />
          <Area 
            type="monotone" 
            dataKey="score" 
            name="Trust Score %"
            stroke="#3B82F6" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#scoreColor)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrustScoreTrend;
