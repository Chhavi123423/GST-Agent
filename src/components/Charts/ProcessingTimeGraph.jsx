import React from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const ProcessingTimeGraph = ({ data = [] }) => {
  return (
    <div className="w-full h-80 glass-panel p-6 rounded-2xl">
      <h3 className="text-white text-base font-bold tracking-tight mb-4">Daily Volume & Latency</h3>
      
      <ResponsiveContainer width="100%" height="90%">
        <ComposedChart data={data} margin={{ top: 10, right: -10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#6B7280" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            yAxisId="left"
            stroke="#6B7280" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            stroke="#6B7280" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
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
          <Legend 
            verticalAlign="top"
            height={36}
            iconSize={10}
            formatter={(value) => <span className="text-[11px] text-gray-400 font-semibold">{value}</span>}
          />
          
          {/* Bar for volume */}
          <Bar 
            yAxisId="left" 
            dataKey="volume" 
            name="Invoices Audited" 
            fill="#3B82F6" 
            radius={[4, 4, 0, 0]} 
            maxBarSize={30}
          />
          
          {/* Line for processing speed */}
          <Line 
            yAxisId="right" 
            type="monotone" 
            dataKey="time" 
            name="Avg Latency (s)" 
            stroke="#10B981" 
            strokeWidth={3}
            dot={{ r: 3, fill: '#10B981', strokeWidth: 0 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ProcessingTimeGraph;
