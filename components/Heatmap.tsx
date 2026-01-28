import React from 'react';

interface HeatmapProps {
  completedDates: string[];
  color: string;
}

const Heatmap: React.FC<HeatmapProps> = ({ completedDates, color }) => {
  // Generate last 28 days for a neat 4-week grid
  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    return d.toISOString().split('T')[0];
  });

  return (
    <div className="flex gap-1 mt-2 flex-wrap justify-end sm:justify-start">
      {days.map((date) => {
        const isCompleted = completedDates.includes(date);
        return (
          <div
            key={date}
            title={date}
            className={`w-3 h-3 rounded-sm transition-all duration-300 ${isCompleted ? 'scale-110' : 'opacity-20 bg-slate-400 dark:bg-slate-600'}`}
            style={{ backgroundColor: isCompleted ? color : undefined }}
          />
        );
      })}
    </div>
  );
};

export default Heatmap;
