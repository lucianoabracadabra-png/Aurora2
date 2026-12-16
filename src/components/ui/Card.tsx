import React, { forwardRef } from 'react';

export interface CardProps {
  title?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  titleClassName?: string;
  accentColor?: string;
  onHeaderClick?: () => void;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  rightContent?: React.ReactNode;
  variant?: 'glass' | 'solid' | 'subtle';
  padding?: 'normal' | 'compact' | 'none';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(({
  title,
  icon,
  children,
  className = '',
  titleClassName = 'text-violet-400',
  accentColor,
  onHeaderClick,
  onClick,
  rightContent,
  variant = 'glass',
  padding = 'normal'
}, ref) => {
  const variantStyles = {
    glass: 'bg-[#050508]/40 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.35)]',
    solid: 'bg-[#090715] border border-white/10 shadow-xl',
    subtle: 'bg-white/[0.02] border border-white/5'
  }[variant];

  const paddingStyles = {
    normal: 'px-6 pb-6 pt-0',
    compact: 'px-4 pb-4 pt-0',
    none: 'p-0'
  }[padding];

  const cardStyle: React.CSSProperties | undefined = accentColor
    ? {
        borderColor: `${accentColor}40`,
        boxShadow: `0 8px 32px rgba(0,0,0,0.35), 0 0 24px ${accentColor}16`,
      }
    : undefined;

  return (
    <div
      ref={ref}
      onClick={onClick}
      style={cardStyle}
      className={`cosmic-section-a ${variant === 'glass' ? 'cosmic-glass' : ''} rounded-[2rem] flex flex-col overflow-hidden relative transition-all duration-300 ${variantStyles} ${className}`}
    >
      {/* Subtle Specular Top Highlight Overlay */}
      <div
        className="cosmic-section-sheen absolute inset-x-0 top-0 h-px pointer-events-none"
        style={{
          background: accentColor
            ? `linear-gradient(90deg, transparent, ${accentColor}88, transparent)`
            : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
        }}
      />
      <div className="cosmic-section-sheen absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent opacity-60 pointer-events-none" />

      {(title || icon) && (
        <div
          className={`cosmic-section-header px-6 py-5 flex items-center justify-between relative z-10 select-none ${
            onHeaderClick ? 'cursor-pointer hover:bg-white/[0.02] transition-colors' : ''
          }`}
          onClick={onHeaderClick}
        >
          <div className="flex items-center gap-3">
            {icon && (
              <span
                className={accentColor ? '' : titleClassName}
                style={accentColor ? { color: accentColor, filter: `drop-shadow(0 0 8px ${accentColor}77)` } : undefined}
              >
                {icon}
              </span>
            )}
            {title && (
              <h2
                className={`cosmic-section-title text-[10px] font-bold tracking-[0.3em] uppercase ${accentColor ? '' : titleClassName} drop-shadow-[0_0_8px_currentColor]`}
                style={accentColor ? { color: accentColor } : undefined}
              >
                {title}
              </h2>
            )}
          </div>

          {rightContent ? (
            rightContent
          ) : (
            <div
              className={`flex gap-1.5 items-center ${accentColor ? '' : titleClassName}`}
              style={accentColor ? { color: accentColor } : undefined}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
              <div className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
              <div className="w-1.5 h-1.5 rounded-full bg-current opacity-30" />
            </div>
          )}
        </div>
      )}

      <div data-padding={padding} className={`cosmic-section-body flex-1 flex flex-col relative z-10 ${paddingStyles}`}>
        {children}
      </div>
    </div>
  );
});

Card.displayName = 'Card';
