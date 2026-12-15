'use client';

import React, { useState, useEffect } from 'react';

export interface ScoreStepperProps {
  value: number | string;
  minScore?: number;
  maxScore?: number;
  step?: number;
  onChange: (val: number) => void;
  inputRef?: (el: HTMLInputElement | null) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  className?: string;
}

export const ScoreStepper: React.FC<ScoreStepperProps> = ({
  value,
  minScore = 0,
  maxScore = 100,
  step = 1,
  onChange,
  inputRef,
  onKeyDown,
  disabled = false,
  className = '',
}) => {
  const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
  const [draft, setDraft] = useState<string>(value === '' ? '' : String(numericValue));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(value === '' ? '' : String(numericValue));
    }
  }, [value, numericValue, isFocused]);

  const isMin = numericValue <= minScore;
  const isMax = numericValue >= maxScore;

  const parsedDraft = parseFloat(draft);
  const isDraftInvalid =
    isFocused &&
    draft !== '' &&
    (Number.isNaN(parsedDraft) || parsedDraft < minScore || parsedDraft > maxScore);

  const commitDraft = (raw: string) => {
    if (raw.trim() === '') {
      setDraft(String(minScore));
      onChange(minScore);
      return;
    }
    const num = parseFloat(raw);
    if (Number.isNaN(num)) {
      setDraft(String(numericValue));
      return;
    }
    const clamped = Math.min(Math.max(num, minScore), maxScore);
    setDraft(String(clamped));
    onChange(clamped);
  };

  const handleDecrement = () => {
    if (isMin || disabled) return;
    const newVal = Math.max(minScore, numericValue - step);
    setDraft(String(newVal));
    onChange(newVal);
  };

  const handleIncrement = () => {
    if (isMax || disabled) return;
    const newVal = Math.min(maxScore, numericValue + step);
    setDraft(String(newVal));
    onChange(newVal);
  };

  const handleSetPreset = (target: number) => {
    if (disabled) return;
    const clamped = Math.min(Math.max(target, minScore), maxScore);
    setDraft(String(clamped));
    onChange(clamped);
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 bg-[#112340] p-1 rounded-[10px] border ${
        isDraftInvalid ? 'border-rose-500' : 'border-[#1E3A63]'
      } key-card ${className}`}
    >
      {/* Decrement Button (Touch target >= 40px) */}
      <button
        type="button"
        onClick={handleDecrement}
        disabled={isMin || disabled}
        aria-label="Kurangi nilai"
        className="w-10 h-10 rounded-[8px] bg-[#1E3A63] border border-[#E89B00]/25 text-[#ffffff] font-bold text-base hover:bg-[#E89B00] hover:text-[#0B1930] active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center justify-center cursor-pointer"
      >
        −
      </button>

      {/* Free-typing Numeric Input (validates on Blur / Enter instead of mid-keystroke) */}
      <input
        type="text"
        inputMode="numeric"
        value={draft}
        ref={inputRef}
        onFocus={(e) => {
          setIsFocused(true);
          e.currentTarget.select();
        }}
        onChange={(e) => {
          const val = e.target.value.replace(/[^0-9]/g, '');
          setDraft(val);
          const num = parseInt(val, 10);
          if (!Number.isNaN(num) && num >= minScore && num <= maxScore) {
            onChange(num);
          }
        }}
        onBlur={() => {
          setIsFocused(false);
          commitDraft(draft);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commitDraft(draft);
          }
          onKeyDown?.(e);
        }}
        disabled={disabled}
        className={`w-16 sm:w-20 h-10 text-center rounded-[8px] bg-[#071121] border outline-none text-sm font-mono font-bold shadow-inner ${
          isDraftInvalid
            ? 'border-rose-500 text-rose-400'
            : 'border-[#1E3A63] focus:border-[#E89B00] text-[#E89B00]'
        }`}
        placeholder="-"
      />

      {/* Increment Button */}
      <button
        type="button"
        onClick={handleIncrement}
        disabled={isMax || disabled}
        aria-label="Tambah nilai"
        className="w-10 h-10 rounded-[8px] bg-[#1E3A63] border border-[#E89B00]/25 text-[#ffffff] font-bold text-base hover:bg-[#E89B00] hover:text-[#0B1930] active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center justify-center cursor-pointer"
      >
        +
      </button>

      {/* Quick Presets: MIN / MAX */}
      <div className="hidden sm:flex items-center gap-1 ml-1 pl-1.5 border-l border-[#1E3A63]">
        <button
          type="button"
          onClick={() => handleSetPreset(minScore)}
          disabled={disabled}
          className="px-2.5 h-8 rounded-md bg-[#071121] hover:bg-[#1E3A63] text-[#C8D6EA] hover:text-[#ffffff] border border-[#1E3A63] text-xs font-mono font-medium transition-colors cursor-pointer"
          title={`Set nilai minimum (${minScore})`}
        >
          MIN ({minScore})
        </button>
        <button
          type="button"
          onClick={() => handleSetPreset(maxScore)}
          disabled={disabled}
          className="px-2.5 h-8 rounded-md bg-[#1E3A63] hover:bg-[#E89B00] text-[#E89B00] hover:text-[#0B1930] border border-[#E89B00]/35 text-xs font-mono font-semibold transition-colors cursor-pointer"
          title={`Set nilai maksimum (${maxScore})`}
        >
          MAX ({maxScore})
        </button>
      </div>
    </div>
  );
};
