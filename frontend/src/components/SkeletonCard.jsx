import React from 'react';

/** Loading placeholder that mirrors the course card's real geometry (no layout shift). */
export default function SkeletonCard() {
  return (
    <div className="rounded-[14px] bg-dark-900 border border-white/[0.06] overflow-hidden flex flex-col" aria-hidden="true">
      <div className="relative aspect-video bg-white/[0.04] overflow-hidden">
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.05] to-transparent animate-shimmer" />
      </div>
      <div className="p-4 pb-5 flex flex-col gap-3">
        <div className="w-20 h-3 bg-white/[0.06] rounded" />
        <div className="space-y-2">
          <div className="w-full h-4 bg-white/[0.06] rounded" />
          <div className="w-2/3 h-4 bg-white/[0.06] rounded" />
        </div>
        <div className="space-y-1.5 mt-1">
          <div className="w-full h-3 bg-white/[0.04] rounded" />
          <div className="w-4/5 h-3 bg-white/[0.04] rounded" />
        </div>
        <div className="flex justify-between mt-3">
          <div className="w-24 h-3 bg-white/[0.06] rounded" />
          <div className="w-16 h-3 bg-white/[0.06] rounded" />
        </div>
      </div>
    </div>
  );
}
