import { useMemo } from 'react';

export default function HabitHeatmap({ completions }) {
  const days = useMemo(() => {
    const result = [];
    for (let i = 89; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const filled = completions.some(c => {
        const cDate = new Date(c).toISOString().split('T')[0];
        return cDate === key;
      });
      result.push({ date: key, filled });
    }
    return result;
  }, [completions]);

  return (
    <div className="flex flex-wrap gap-1" style={{ width: '180px' }}>
      {days.map(({ date, filled }) => (
        <div
          key={date}
          title={date}
          className={`w-3 h-3 rounded-sm ${filled ? 'bg-green-500' : 'bg-gray-200'}`}
        />
      ))}
    </div>
  );
}
