import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { Habit } from '../types';

interface StatsChartProps {
  habits: Habit[];
}

const StatsChart: React.FC<StatsChartProps> = ({ habits }) => {
  // Calculate completion % for the last 7 days across all habits
  const data = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    
    let possible = 0;
    let actual = 0;

    habits.forEach(h => {
      if (!h.archived) {
        possible++;
        if (h.completed_dates.includes(dateStr)) actual++;
      }
    });

    return {
      name: d.toLocaleDateString('en-US', { weekday: 'short' }),
      completion: possible > 0 ? Math.round((actual / possible) * 100) : 0,
    };
  });

  return (
    <div className="w-full h-64 bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
      <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-4">Weekly Completion Rate</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis 
            dataKey="name" 
            stroke="#94a3b8" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            unit="%" 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
          />
          <Line 
            type="monotone" 
            dataKey="completion" 
            stroke="#0ea5e9" 
            strokeWidth={3} 
            dot={{ r: 4, fill: '#0ea5e9', strokeWidth: 0 }} 
            activeDot={{ r: 6 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatsChart;
