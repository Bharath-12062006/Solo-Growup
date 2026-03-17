/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neonBlue: '#00f3ff',
        neonPurple: '#b026ff',
        systemDark: '#0a0a0c',
        systemPanel: 'rgba(16, 16, 20, 0.85)',
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 10px #00f3ff, 0 0 20px #00f3ff, 0 0 40px #00f3ff',
        neonPurple: '0 0 10px #b026ff, 0 0 20px #b026ff, 0 0 40px #b026ff',
      }
    },
  },
  plugins: [],
}
