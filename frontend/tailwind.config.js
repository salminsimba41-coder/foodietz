/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
colors: {
        primary: '#E86100',
        'primary-light': '#FFF5EC',
        'primary-dark': '#C75200',
        'dark-text': '#2D2D2D',
        'light-text': '#7A7A7A',
        'bg-main': '#F3F0ED',
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
fontFamily: {
  poppins: ['Poppins', 'sans-serif'],
  inter: ['Inter', 'sans-serif'],
  knewave: ['Knewave', 'cursive'],
  titan: ['Titan One', 'cursive'],
},
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.6s ease-out forwards',
        'pulse-slow': 'pulse 2s ease-in-out infinite',
        'bounce-slow': 'bounce 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}