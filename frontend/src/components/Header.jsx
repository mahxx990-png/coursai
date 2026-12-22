import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Zap } from 'lucide-react';
import Logo from './Logo';

export default function Header({ leftContent, rightContent, centerContent }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [xp, setXp] = useState(parseInt(localStorage.getItem('coursai_xp') || '0', 10));
  const [streak, setStreak] = useState(parseInt(localStorage.getItem('coursai_streak') || '1', 10));

  useEffect(() => {
    const handleStorageChange = () => {
      setXp(parseInt(localStorage.getItem('coursai_xp') || '0', 10));
      setStreak(parseInt(localStorage.getItem('coursai_streak') || '1', 10));
    };

    // Custom event for immediate update in the same tab
    window.addEventListener('coursai_xp_update', handleStorageChange);
    return () => window.removeEventListener('coursai_xp_update', handleStorageChange);
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,box-shadow] duration-300 ease-out-expo border-b ${
        isScrolled
          ? 'bg-dark-950/85 backdrop-blur-md border-white/[0.08] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.6)]'
          : 'bg-dark-950 border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 md:gap-5 min-w-0">
          <Link to="/" aria-label="Coursai home" className="rounded-md">
            <Logo size="sm" />
          </Link>
          {leftContent && (
            <>
              <div className="hidden sm:block h-5 w-px bg-white/10" aria-hidden="true" />
              <div className="hidden sm:flex items-center gap-3">{leftContent}</div>
            </>
          )}
        </div>

        {centerContent && (
          <div className="hidden lg:flex items-center justify-center flex-1 mx-4">{centerContent}</div>
        )}

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Progress: streak and XP */}
          <div
            className="hidden sm:flex items-center h-9 rounded-full border border-white/[0.08] bg-dark-900 px-3 gap-3 text-sm font-medium tabular"
            aria-label={`${streak} day streak, ${xp} experience points`}
          >
            <span className="flex items-center gap-1.5 text-amber-300" title="Day streak">
              <Flame className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
              {streak}
            </span>
            <span className="w-px h-4 bg-white/10" aria-hidden="true" />
            <span className="flex items-center gap-1.5 text-slate-200" title="Experience points">
              <Zap className="w-4 h-4 text-primary-light" strokeWidth={2.25} aria-hidden="true" />
              {xp.toLocaleString()} <span className="text-slate-400 font-normal">XP</span>
            </span>
          </div>
          {rightContent}
        </div>
      </div>
    </header>
  );
}
