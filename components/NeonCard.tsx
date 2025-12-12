import React from 'react';

interface NeonCardProps {
  children: React.ReactNode;
  variant?: 'blue' | 'green' | 'default';
  className?: string;
  title?: string;
}

const NeonCard: React.FC<NeonCardProps> = ({ children, variant = 'default', className = '', title }) => {
  const glowClass = 
    variant === 'blue' ? 'border-neon-blue/30 hover:shadow-neon-blue' :
    variant === 'green' ? 'border-neon-green/30 hover:shadow-neon-green' :
    'border-slate-700 hover:border-slate-500';

  const titleColor = 
    variant === 'blue' ? 'text-neon-blue' :
    variant === 'green' ? 'text-neon-green' :
    'text-slate-200';

  return (
    <div className={`bg-dark-card border rounded-xl p-6 transition-all duration-300 ${glowClass} ${className}`}>
      {title && (
        <h3 className={`text-sm font-bold uppercase tracking-widest mb-4 ${titleColor} opacity-90`}>
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};

export default NeonCard;
