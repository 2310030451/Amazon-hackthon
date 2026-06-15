import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'indigo' | 'violet' | 'emerald' | 'none';
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  glow = 'none',
  onClick
}) => {
  const glowClass = 
    glow === 'indigo' ? 'glow-indigo' : 
    glow === 'violet' ? 'glow-violet' : 
    glow === 'emerald' ? 'glow-emerald' : '';

  return (
    <div
      onClick={onClick}
      className={`glass rounded-2xl p-6 transition-all duration-300 ${onClick ? 'cursor-pointer hover:bg-dark-card-hover hover:scale-[1.01] hover:-translate-y-0.5' : ''} ${glowClass} ${className}`}
    >
      {children}
    </div>
  );
};
