/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FDFBF7',
          DEFAULT: '#FAF7F2',
          100: '#F4EFE6',
          200: '#EBE2D3',
        },
        ink: {
          light: '#3A3A42',
          DEFAULT: '#1B1B1F',
          dark: '#111114',
        },
        teal: {
          50: '#E8F1F3',
          100: '#C7DFE3',
          DEFAULT: '#1F4E5A',
          dark: '#15363E',
          deep: '#0F262C',
        },
        brass: {
          50: '#F7F3EB',
          100: '#EAE1CE',
          DEFAULT: '#B8924A',
          light: '#CEAA65',
          dark: '#8E6E32',
        },
        stone: {
          DEFAULT: '#E4DED3',
          light: '#F0ECE4',
          border: '#D9D0C3',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Playfair Display', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        'luxury': '14px',
        'luxury-lg': '18px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(27, 27, 31, 0.05)',
        'luxury': '0 12px 32px -4px rgba(31, 78, 90, 0.08), 0 4px 12px -2px rgba(27, 27, 31, 0.03)',
        'brass-glow': '0 0 0 2px rgba(184, 146, 74, 0.35)',
      },
    },
  },
  plugins: [],
};
