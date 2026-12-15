import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // AGP IV 2027 Official Brand Guidelines Palette
        'agp-navy': '#0B1930',
        'agp-green': '#09540C',
        'agp-red': '#D61A13',
        'agp-amber': '#E89B00',

        'forest-canvas': '#0B1930',
        'forest-card': '#112340',
        'forest-well': '#071121',
        'emerald-surface': '#162E52',
        'lime-pulse': '#E89B00',
        'void-black': '#0B1930',
        ink: '#112340',
        obsidian: '#071121',
        graphite: '#1B365D',
        smoke: '#8EA4C4',
        ash: '#C8D6EA',
        mist: '#E89B00',
        iron: '#1E3A63',
        slate: {
          DEFAULT: '#1B365D',
          border: '#25487A',
        },
        'pure-white': '#FFFFFF',
        'coral-pulse': '#E89B00',
        'ember-hush': '#162E52',
        'electric-sky': '#38BDF8',
        'cobalt-edge': '#1E3A63',
        'deep-space': '#071121',
        'info-blue': '#38BDF8',
        'success-green': '#22C55E',

        // Semantic Surface & Landing Page Tokens
        bg: '#0B1930',
        surface: '#112340',
        surface2: '#162E52',
        textMain: '#FFFFFF',
        muted: '#C8D6EA',
        accent: '#E89B00',
        focus: '#E89B00',

        brand: {
          primary: {
            50: '#071121',
            100: '#112340',
            500: '#09540C',
            600: '#E89B00',
            700: '#D61A13',
            900: '#0B1930',
          },
        },
        neutral: {
          50: '#0B1930',
          100: '#112340',
          200: '#071121',
          300: '#1E3A63',
          400: '#25487A',
          500: '#536D94',
          600: '#8EA4C4',
          700: '#C8D6EA',
          800: '#E89B00',
          900: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        inter: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
        bebas: ['var(--font-bebas)', 'sans-serif'],
        display: ['var(--font-bebas)', 'var(--font-sans)', 'sans-serif'],
      },
      borderRadius: {
        btn: '8px',
        card: '16px',
        'large-card': '20px',
        input: '8px',
        badge: '6px',
        pill: '9999px',
      },
      boxShadow: {
        'key-card':
          'rgba(232, 155, 0, 0.08) 0px 1px 0px 0px inset, rgba(37, 72, 122, 0.65) 0px 0px 0px 1px, rgba(0, 0, 0, 0.45) 0px -1px 0px 0px inset',
        'key-card-hover':
          'rgba(232, 155, 0, 0.18) 0px 1px 0px 0px inset, rgba(232, 155, 0, 0.45) 0px 0px 0px 1px, rgba(0, 0, 0, 0.55) 0px -1px 0px 0px inset',
        'key-btn':
          'rgba(0, 0, 0, 0.08) 0px 7px 3px 0px, rgba(0, 0, 0, 0.35) 0px 4px 4px 0px',
        'key-inset':
          'rgba(255, 255, 255, 0.06) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.5) 0px 2px 4px 0px inset',
      },
    },
  },
  plugins: [],
};

export default config;
