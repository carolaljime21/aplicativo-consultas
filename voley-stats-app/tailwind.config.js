/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blue: {
          50: '#ebf8ff',
          100: '#bee3f8',
          700: '#2a4365',
          800: '#2c5282',
          900: '#1a365d',
        },
        yellow: {
          50: '#fffbeb',
          300: '#f6e05e',
          400: '#fcd34d',
          500: '#ecc94b',
        },
        gray: {
          600: '#4b5563',
          700: '#3d3d3d',
        },
        neutral: {
          50: '#f7f5f2',
        }
      },
      fontFamily: {
        'inter': ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        '3xl': '0 35px 60px -12px rgba(0, 0, 0, 0.25)',
      },
      dropShadow: {
        '2xl': '0 25px 25px rgb(0 0 0 / 0.15)',
      },
      textShadow: {
        'lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      }
    },
  },
  plugins: [],
} 