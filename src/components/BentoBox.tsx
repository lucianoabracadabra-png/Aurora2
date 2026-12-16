import React, { forwardRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Card, CardProps } from './ui/Card';

export interface BentoBoxProps extends CardProps {
  animateOnScroll?: boolean;
  index?: number;
  delay?: number;
}

export const BentoBox = forwardRef<HTMLDivElement, BentoBoxProps>(({
  animateOnScroll = false,
  index = 0,
  delay,
  className = '',
  accentColor,
  ...props
}, ref) => {
  const shouldReduceMotion = useReducedMotion();

  const hoverSheenStyle: React.CSSProperties | undefined = accentColor
    ? { background: `linear-gradient(90deg, transparent, ${accentColor}30, transparent)` }
    : undefined;

  // If standalone animateOnScroll is enabled
  if (animateOnScroll && !shouldReduceMotion) {
    const staggerDelay = delay ?? Math.min((index % 4) * 0.08, 0.24);

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: '-40px 0px' }}
        transition={{
          duration: 0.32,
          delay: staggerDelay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative group/bento transition-colors duration-150"
      >
        {/* Subtle magical ambient sheen on hover */}
        <div
          style={hoverSheenStyle}
          className={`absolute -inset-[1px] rounded-[2.05rem] opacity-0 group-hover/bento:opacity-100 transition-opacity duration-200 blur-sm pointer-events-none ${
            accentColor ? '' : 'bg-gradient-to-r from-violet-500/0 via-violet-400/15 to-cyan-400/0'
          }`}
        />
        <Card className={className} accentColor={accentColor} {...props} />
      </motion.div>
    );
  }

  return (
    <div
      ref={ref}
      className="relative group/bento transition-colors duration-150"
    >
      {/* Subtle magical ambient sheen on hover */}
      <div
        style={hoverSheenStyle}
        className={`absolute -inset-[1px] rounded-[2.05rem] opacity-0 group-hover/bento:opacity-100 transition-opacity duration-200 blur-sm pointer-events-none ${
          accentColor ? '' : 'bg-gradient-to-r from-violet-500/0 via-violet-400/15 to-cyan-400/0'
        }`}
      />
      <Card className={className} accentColor={accentColor} {...props} />
    </div>
  );
});

BentoBox.displayName = 'BentoBox';
