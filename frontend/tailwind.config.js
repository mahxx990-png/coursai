/** @type {import('tailwindcss').Config} */

/*
 * Coursai design tokens — "Reading room at night"
 * Warm charcoal surfaces, warm-neutral ink, one verdigris accent, terracotta for "saved".
 * See /DESIGN.md for the reasoning. The palette is remapped centrally so every page
 * (including ones still using legacy `slate`, `indigo`, `purple`, `pink` classes) inherits it.
 */

// Warm neutrals (replace the cool default slate everywhere)
const ink = {
  50: '#FAF8F5',
  100: '#F2EFEA',
  200: '#E6E1D9',
  300: '#D2CBC0',
  400: '#ADA597',
  500: '#8A8377',
  600: '#625C53',
  700: '#46423B',
  800: '#2E2B27',
  900: '#1F1D1A',
  950: '#141311',
};

// Verdigris — the single accent
const verdigris = {
  50: '#EDFAF4',
  100: '#D3F3E4',
  200: '#A8E6CB',
  300: '#74D3AD',
  400: '#45BC8F',
  500: '#22A176',
  600: '#158260',
  700: '#12684E',
  800: '#115340',
  900: '#0F4436',
  950: '#06261E',
};

// Terracotta — "saved" / bookmarked state
const terracotta = {
  50: '#FDF3EF',
  100: '#FAE3DA',
  200: '#F4C4B2',
  300: '#EC9F83',
  400: '#E27D5B',
  500: '#CF6140',
  600: '#B24D31',
  700: '#8F3D28',
  800: '#6E3122',
  900: '#55281D',
  950: '#2E130D',
};

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        slate: ink,
        indigo: verdigris,
        purple: verdigris,
        pink: terracotta,
        dark: {
          950: '#141311',
          900: '#1B1A17',
          800: '#24221F',
          700: '#302D29',
        },
        primary: {
          DEFAULT: '#158260',
          hover: '#12684E',
          light: '#74D3AD',
          glow: 'rgba(21, 130, 96, 0.35)',
        },
        // Components were written as `bg-primary-DEFAULT`, which Tailwind does not
        // generate from a nested DEFAULT key. Expose it explicitly so those classes work.
        'primary-DEFAULT': '#158260',
      },
      fontFamily: {
        sans: ['Geist', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        display: ['Geist', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', '"IBM Plex Sans Arabic"', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass-gradient': 'linear-gradient(180deg, rgba(255,248,235,0.03) 0%, rgba(255,248,235,0) 100%)',
      },
      boxShadow: {
        // Real, offset depth instead of zero-offset coloured halos
        glass: '0 1px 2px rgba(0,0,0,0.25), 0 8px 24px -12px rgba(0,0,0,0.45)',
        glow: '0 1px 2px rgba(0,0,0,0.25), 0 6px 16px -8px rgba(0,0,0,0.5)',
        'glow-strong': '0 2px 4px rgba(0,0,0,0.3), 0 18px 40px -16px rgba(0,0,0,0.65)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        shimmer: 'shimmer 1.6s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
};
