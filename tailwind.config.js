/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#102B46',
          light: '#1A3D61',
          dark: '#0A1C2F',
        },
        teal: {
          primary: '#087F8C',
          deep: '#066670',
          light: '#E6F5F6',
        },
        mint: {
          DEFAULT: '#DDF5EE',
          soft: '#EEFBF7',
        },
        surface: {
          DEFAULT: '#F5F8FA',
          card: '#FFFFFF',
        },
        ink: {
          DEFAULT: '#172B3A',
          muted: '#526576',
        },
        accent: {
          green: '#42B883',
        },
      },
      fontFamily: {
        heading: ['Manrope', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(16, 43, 70, 0.06), 0 1px 4px -1px rgba(16, 43, 70, 0.04)',
        elevated: '0 16px 40px -10px rgba(16, 43, 70, 0.10), 0 4px 12px -2px rgba(8, 127, 140, 0.06)',
        glass: '0 8px 32px rgba(16, 43, 70, 0.08)',
      },
    },
  },
  plugins: [],
};
