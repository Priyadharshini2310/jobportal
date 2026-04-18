/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#0A66C2',   // Main buttons
          hover: '#004182',     // Darker blue
          accent: '#70B5F9',    // Light accent blue
          glass: 'rgba(255, 255, 255, 0.7)',
        },
        ui: {
          bg: '#f0f2f5',        // Modern Light Gray
          card: '#FFFFFF',
          border: '#e1e9ee',
          glassBorder: 'rgba(255, 255, 255, 0.2)',
        },
        text: {
          main: '#1a1a1b',      // Darker text
          secondary: '#666666',
          disabled: '#9E9E9E',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}