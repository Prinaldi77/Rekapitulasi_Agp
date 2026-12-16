'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { EmptyState } from '@/components/ui';

export interface KpiStatItem {
  label: string;
  val: string | number;
  sub?: string;
  desc?: string;
  highlight?: boolean;
}

export interface LeaderboardPreviewItem {
  id: string;
  teamName: string;
  schoolName: string;
  score: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function KpiStatGrid({
  items,
  animated = false,
}: {
  items: KpiStatItem[];
  animated?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {items.map((item, idx) => {
        const cardClass = `rounded-xl p-5 border flex flex-col justify-between gap-2 bg-[#162E52] ${
          item.highlight ? 'border-[#E89B00]' : 'border-[#25487A]'
        }`;

        const content = (
          <>
            <div className="text-xs font-mono text-[#8EA4C4] uppercase tracking-wider">
              {item.label}
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-black text-white">
              <span className={item.highlight ? 'text-[#E89B00]' : 'text-white'}>{item.val}</span>
              {item.sub && <span className="text-xs font-normal text-[#C8D6EA] ml-1">{item.sub}</span>}
            </div>
            {item.desc && <p className="text-xs text-[#C8D6EA]">{item.desc}</p>}
          </>
        );

        return animated ? (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.05, ease: EASE_OUT_EXPO }}
            className={`${cardClass} sm:p-6`}
          >
            {content}
          </motion.div>
        ) : (
          <div key={item.label} className={cardClass}>
            {content}
          </div>
        );
      })}
    </div>
  );
}

export function LeaderboardPreviewPanel({
  title,
  linkLabel,
  emptyTitle,
  emptyDescription,
  items,
}: {
  title: string;
  linkLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  items: LeaderboardPreviewItem[];
}) {
  return (
    <div className="lg:col-span-2 rounded-xl bg-[#162E52] border border-[#25487A] p-6">
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#1E3A63]">
        <h3 className="text-xs font-mono font-bold uppercase text-white tracking-wider">
          {title}
        </h3>
        <Link href="/admin/leaderboard" className="text-xs font-bold text-[#E89B00] hover:underline">
          {linkLabel}
        </Link>
      </div>
      {items.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="space-y-2.5">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="p-4 rounded-lg bg-[#0B1930] border border-[#1E3A63] flex items-center justify-between"
            >
              <div>
                <span className="text-xs font-mono text-[#E89B00] font-bold mr-2.5">
                  #{index + 1}
                </span>
                <span className="text-sm font-bold text-white">{item.teamName}</span>
                <span className="text-xs text-[#C8D6EA] block mt-0.5">{item.schoolName}</span>
              </div>
              <span className="font-mono font-bold text-sm text-[#E89B00]">{item.score} PTS</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
