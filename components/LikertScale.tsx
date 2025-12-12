import React from 'react';

interface LikertScaleProps {
  label: string;
  value: number | null;
  onChange: (val: number) => void;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

const LikertScale: React.FC<LikertScaleProps> = ({ label, value, onChange, color }) => {
  const glowClass = 
    color === 'blue' ? 'peer-checked:bg-neon-blue peer-checked:shadow-[0_0_10px_#00f3ff]' :
    color === 'green' ? 'peer-checked:bg-neon-green peer-checked:shadow-[0_0_10px_#0aff00]' :
    color === 'orange' ? 'peer-checked:bg-orange-500 peer-checked:shadow-[0_0_10px_orange]' :
    'peer-checked:bg-neon-purple peer-checked:shadow-[0_0_10px_#bd00ff]';

  const textClass = 
     color === 'blue' ? 'peer-checked:text-black' :
     color === 'green' ? 'peer-checked:text-black' :
     'peer-checked:text-white';

  return (
    <div className="mb-6 last:mb-0">
      <div className="flex justify-between items-end mb-3">
        <label className="text-slate-400 text-xs font-bold uppercase tracking-wider">{label}</label>
        <span className="text-slate-500 text-xs font-mono">{value ? `${value}/10` : '-'}</span>
      </div>
      <div className="flex justify-between gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
          <label key={num} className="relative flex-1 cursor-pointer group">
            <input 
              type="radio" 
              name={`likert-${label.replace(/\s/g, '')}`}
              value={num} 
              checked={value === num}
              onChange={() => onChange(num)}
              className="peer sr-only"
            />
            <div className={`
              h-8 flex items-center justify-center rounded-md border border-slate-700 bg-slate-800/50 
              text-slate-500 text-xs font-bold transition-all duration-200
              hover:border-slate-500 hover:bg-slate-700
              ${glowClass} ${textClass}
            `}>
              {num}
            </div>
          </label>
        ))}
      </div>
    </div>
  );
};

export default LikertScale;
