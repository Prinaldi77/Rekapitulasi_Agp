import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'warning' | 'danger' | 'info' | 'success';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  className = '',
}) => {
  const baseStyle =
    'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold uppercase tracking-wider transition-all duration-200';

  const variants = {
    primary:   'bg-[#1E3A63] text-[#E89B00] border border-[#E89B00]/35',
    secondary: 'bg-[#071121] text-[#C8D6EA] border border-[#1E3A63]',
    warning:   'bg-[#1E3A63]/70 text-[#E89B00] border border-[#E89B00]/50',
    danger:    'bg-rose-950/70 text-rose-300 border border-rose-500/40',
    info:      'bg-[#071121] text-[#38bdf8] border border-[#38bdf8]/35',
    success:   'bg-[#1E3A63] text-[#E89B00] border border-[#E89B00]/40',
  };

  return (
    <span className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};
