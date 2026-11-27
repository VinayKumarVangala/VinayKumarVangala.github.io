/** @type {import('tailwindcss').Config} */

// Every colour resolves to a CSS variable set per theme in globals.css.
// color-mix keeps Tailwind opacity modifiers (bg-accent/60) working with hex tokens.
const token = (name) => `color-mix(in srgb, var(${name}) calc(<alpha-value> * 100%), transparent)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        desk: '1100px',
      },
      colors: {
        background: token('--color-background'),
        'background-elevated': token('--color-background-elevated'),
        surface: {
          DEFAULT: token('--color-surface'),
          bg: token('--color-background'),
          elevated: token('--color-background-elevated'),
          panel: token('--color-surface'),
          raised: token('--color-surface-raised'),
        },
        border: token('--color-border'),
        accent: {
          DEFAULT: token('--color-accent'),
          hover: token('--color-accent-hover'),
          contrast: token('--color-accent-contrast'),
        },
        'primary-text': token('--color-primary-text'),
        'secondary-text': token('--color-secondary-text'),
        'muted-text': token('--color-muted-text'),
        primary: token('--color-primary-text'),
        secondary: token('--color-secondary-text'),
        muted: token('--color-muted-text'),
        success: token('--color-success'),
        warning: token('--color-warning'),
        error: token('--color-error'),
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
        serif: ['var(--font-serif)'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '4px',
        md: '8px',
        lg: '12px',
        xl: '12px',
        '2xl': '12px',
      },
    },
  },
  plugins: [],
};
