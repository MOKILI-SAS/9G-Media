/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Source Serif 4', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#041C1C',
          900: '#021212',
        },
        teal: {
          DEFAULT: '#00B289',
          deep: '#006854',
        },
        sand: '#F3F7F5',
      },
      minHeight: {
        hero: '70vh',
      },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        nineg: {
          primary: '#00B289',
          'primary-content': '#041C1C',
          secondary: '#006854',
          'secondary-content': '#FFFFFF',
          accent: '#00B289',
          'accent-content': '#041C1C',
          neutral: '#041C1C',
          'neutral-content': '#F8FAFC',
          'base-100': '#FFFFFF',
          'base-200': '#F3F7F5',
          'base-300': '#D7E4DF',
          'base-content': '#041C1C',
          info: '#006854',
          success: '#00B289',
          warning: '#B45309',
          error: '#BE123C',
        },
      },
    ],
    darkTheme: 'nineg',
    base: true,
    styled: true,
    utils: true,
    logs: false,
  },
}
