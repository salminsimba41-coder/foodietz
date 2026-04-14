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
        primary: '#FF6B00',
        'primary-light': '#FFF3E6',
        'primary-dark': '#E05E00',
        'dark-text': '#1A1A1A',
        'light-text': '#6B6B6B',
        'bg-main': '#FAFAFA',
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