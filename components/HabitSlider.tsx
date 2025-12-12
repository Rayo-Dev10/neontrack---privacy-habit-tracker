import React, { useState } from 'react';

interface HabitSliderProps {
  label: string;
  value: number | null;
  onChange: (val: number) => void;
  color: 'blue' | 'green' | 'purple';
}

const HabitSlider: React.FC<HabitSliderProps> = ({ label, value, onChange, color }) => {
  const [localValue, setLocalValue] = useState(value || 5);
  const [isDirty, setIsDirty] = useState(false);

  const handleCommit = () => {
    onChange(localValue);
    setIsDirty(false);
  };

  const accentColor = 
    color === 'blue' ? 'accent-neon-blue' :
    color === 'green' ? 'accent-neon-green' :
    'accent-neon-purple';
    
  const textColor = 
    color === 'blue' ? 'text-neon-blue' :
    color === 'green' ? 'text-neon-green' :
    'text-neon-purple';

  return (
    <div className="mb-6 last:mb-0">
      <div className="flex justify-between items-end mb-2">
        <label className="text-slate-400 text-sm font-medium">{label}</label>
        <span className={`text-xl font-bold font-mono ${value !== null ? textColor : 'text-slate-600'}`}>
           {value !== null ? value : '-'} <span className="text-xs text-slate-600">/ 10</span>
        </span>
      </div>
      <div className="flex items-center gap-4">
        <input 
          type="range" 
          min="1" 
          max="10" 
          value={localValue}
          onChange={(e) => {
            setLocalValue(Number(e.target.value));
            setIsDirty(true);
          }}
          className={`w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer ${accentColor}`}
        />
        <button
          onClick={handleCommit}
          disabled={!isDirty && value !== null}
          className={`
            px-3 py-1 rounded text-xs font-bold uppercase tracking-wider transition-all
            ${isDirty || value === null
              ? `bg-slate-700 text-white hover:bg-slate-600` 
              : 'bg-transparent text-slate-600 cursor-default'}
          `}
        >
          {value === null ? 'Set' : 'Upd'}
        </button>
      </div>
    </div>
  );
};

export default HabitSlider;
