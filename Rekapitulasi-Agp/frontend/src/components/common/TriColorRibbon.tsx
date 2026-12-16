import React from 'react';

interface TriColorRibbonProps {
  position?: 'top-right' | 'bottom-left';
  className?: string;
}

/**
 * Official AGP IV 2027 sweeping tri-color ribbon motif (Forest Green, Crimson Red, Golden Amber).
 */
export function TriColorRibbon({ position = 'top-right', className }: TriColorRibbonProps) {
  const isBottomLeft = position === 'bottom-left';
  const defaultPlacement = isBottomLeft
    ? 'bottom-0 left-0 rotate-180 w-[150px] sm:w-[190px]'
    : 'top-0 right-0 w-[260px] sm:w-[380px]';

  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute h-auto ${className || defaultPlacement}`}
    >
      <path
        d="M120 0 C225 46, 322 128, 420 228 L420 178 C332 95, 250 32, 168 0 Z"
        fill="#09540C"
        opacity="0.88"
      />
      <path
        d="M188 0 C276 38, 352 104, 420 176 L420 132 C358 72, 294 24, 228 0 Z"
        fill="#D61A13"
        opacity="0.92"
      />
      <path
        d="M250 0 C318 30, 374 78, 420 130 L420 92 C380 52, 334 18, 286 0 Z"
        fill="#E89B00"
        opacity="0.95"
      />
    </svg>
  );
}
