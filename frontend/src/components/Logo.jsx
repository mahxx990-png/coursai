import React from 'react';

/**
 * Coursai mark: an open "C" (a course) with a reading-light dot in the bowl.
 * Solid colours only — the accent carries the brand, not a gradient.
 */
export default function Logo({
  size = 'md',
  className = '',
  showSubtitle = false,
  theme = 'dark',
  variant,
  textColor
}) {
  const isLight = theme === 'light' || variant === 'light';

  const sizeClasses = {
    sm: { icon: 'w-6 h-6', title: 'text-[1.35rem]', gap: 'gap-2' },
    md: { icon: 'w-8 h-8', title: 'text-2xl', gap: 'gap-2.5' },
    lg: { icon: 'w-10 h-10', title: 'text-3xl', gap: 'gap-3' },
    xl: { icon: 'w-14 h-14', title: 'text-5xl', gap: 'gap-3.5' }
  };

  const currentSize = sizeClasses[size] || sizeClasses.md;

  const markColor = isLight ? '#12684E' : '#45BC8F';
  const dotColor = isLight ? '#1F1D1A' : '#F2EFEA';
  const brandTitleColor = textColor || (isLight ? 'text-slate-900' : 'text-slate-100 print:text-slate-900');
  const accentText = isLight ? 'text-indigo-700' : 'text-primary-light';

  return (
    <div className={`flex items-center ${currentSize.gap} group ${className} select-none`}>
      <div className={`relative ${currentSize.icon} shrink-0 transition-transform duration-300 ease-out-expo group-hover:-rotate-6`}>
        <svg viewBox="0 0 32 32" fill="none" className="w-full h-full" aria-hidden="true">
          <path
            d="M 24 9.5 A 10 10 0 1 0 24 22.5"
            stroke={markColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="20.5" cy="16" r="3.25" fill={dotColor} />
        </svg>
      </div>

      <div className="flex flex-col justify-center">
        <span className={`font-serif font-semibold tracking-[-0.02em] leading-none ${brandTitleColor} ${currentSize.title}`}>
          Cours<span className={`${accentText} italic`}>ai</span>
        </span>
        {showSubtitle && (
          <span className={`text-[11px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'} mt-1`}>
            Education
          </span>
        )}
      </div>
    </div>
  );
}
