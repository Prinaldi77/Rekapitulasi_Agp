'use client';

import React, { useState, useEffect } from 'react';
import { Clock, Timer } from 'lucide-react';

interface LiveClockProps {
  showSeconds?: boolean;
  className?: string;
}

export const LiveClock: React.FC<LiveClockProps> = ({ showSeconds = true, className = '' }) => {
  const [mounted, setMounted] = useState<boolean>(false);
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const time = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: showSeconds ? '2-digit' : undefined,
        hour12: false,
      });
      const date = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      setMounted(true);
      setTimeStr(`${time} WIB`);
      setDateStr(date);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [showSeconds]);

  if (!mounted || !timeStr) return null;

  return (
    <div
      className={`inline-flex items-center gap-2.5 bg-[#071121] text-white px-3.5 py-2 rounded-lg border border-[#1E3A63] ${className}`}
    >
      <Clock className="w-4 h-4 text-[#E89B00] shrink-0" />
      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 leading-none">
        <span className="font-mono tabular-nums font-bold text-xs text-[#E89B00]">{timeStr}</span>
        <span className="hidden md:inline text-[#2B4C7E]">|</span>
        <span className="hidden md:inline text-xs font-medium text-[#C8D6EA]">{dateStr}</span>
      </div>
    </div>
  );
};

interface PerformanceTimerProps {
  initialSeconds?: number;
  isRunning?: boolean;
  onTimeUp?: () => void;
}

export const PerformanceTimer: React.FC<PerformanceTimerProps> = ({
  initialSeconds = 480,
  isRunning = true,
  onTimeUp,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (onTimeUp) onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, onTimeUp]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(seconds).padStart(2, '0');

  const isWarning = isRunning && secondsLeft <= 120 && secondsLeft > 30;
  const isDanger = isRunning && secondsLeft <= 30;

  return (
    <div
      className={`inline-flex items-center gap-3 px-4 py-2 rounded-lg border transition-colors ${
        isDanger
          ? 'bg-[#D61A13]/20 text-[#FCA5A5] border-[#D61A13]'
          : isWarning
          ? 'bg-[#162E52] text-[#E89B00] border-[#E89B00]/60'
          : 'bg-[#071121] text-[#E89B00] border-[#1E3A63]'
      }`}
    >
      <Timer className="w-4 h-4 shrink-0" />
      <div className="flex items-baseline gap-2.5">
        <span className="text-xs font-medium text-[#C8D6EA]">
          {isDanger ? 'Sisa Waktu!' : isWarning ? '2 Menit Akhir' : 'Batas Tampil'}
        </span>
        <span className="font-mono tabular-nums text-base font-bold text-white tracking-wider">
          {formattedMinutes}:{formattedSeconds}
        </span>
      </div>
    </div>
  );
};
