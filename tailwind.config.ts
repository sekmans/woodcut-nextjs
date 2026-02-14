import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        timber: {
          50: '#F8F5EE',
          100: '#F0EBE0',
          200: '#E0D5C4',
          300: '#D0BFA8',
          400: '#B99D7A',
          500: '#9A8C7D',
          600: '#7A6B5A',
          700: '#5A4D3F',
          800: '#3D352B',
          900: '#2C1810',
        },
        accent: {
          orange: '#EA580C',
          amber: '#FBBF24',
          green: '#15803D',
          red: '#B91C1C',
        },
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-timber': 'linear-gradient(135deg, #EA580C 0%, #FBBF24 100%)',
        'gradient-wood': 'linear-gradient(180deg, #F8F5EE 0%, #E0D5C4 100%)',
      },
      boxShadow: {
        'timber': '0 4px 20px rgba(44, 24, 16, 0.15)',
        'timber-lg': '0 8px 40px rgba(44, 24, 16, 0.2)',
      },
    },
  },
  plugins: [],
};

export default config;
