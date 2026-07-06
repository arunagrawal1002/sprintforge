/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Bricolage Grotesque', 'system-ui', 'sans-serif'],
        body: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        sf: { bg: '#FAFAFA', surface: '#FFFFFF', raised: '#F4F4F5' },
        bd: { DEFAULT: '#E4E4E7', strong: '#D4D4D8' },
        tx: { primary: '#09090B', secondary: '#52525B', tertiary: '#A1A1AA' },
      },
      borderRadius: {
        xs: '3px', sm: '4px', md: '6px', lg: '8px', xl: '10px', '2xl': '12px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(0,0,0,0.04)',
        sm: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        md: '0 2px 6px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)',
      },
    },
  },
  plugins: [],
};
