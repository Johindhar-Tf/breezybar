/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: '#0A0A0A',
        amber: '#C9881A',
        ivory: '#F5F0E8',
        walnut: '#2C1A0E',
        honey: '#D4A843',
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'serif'],
        body: ['Lato', 'sans-serif'],
      },
      boxShadow: {
        amber: '0 0 30px rgba(201, 136, 26, 0.25)',
      },
      backgroundImage: {
        leather: 'radial-gradient(circle at 20% 20%, rgba(201, 136, 26, 0.2), transparent 45%), radial-gradient(circle at 80% 0%, rgba(44, 26, 14, 0.9), rgba(10, 10, 10, 1) 60%)',
      },
    },
  },
  plugins: [],
}
