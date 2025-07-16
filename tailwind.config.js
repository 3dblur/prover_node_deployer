/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Step 1: Define the entire color palette with semantic names
      colors: {
        'succinct-pink': '#FE11C5',
        'text-primary': '#171717',
        'text-secondary': '#737373',
        'text-subtle': '#A3A3A3',
        'border-default': '#D4D4D4',
        'border-subtle': '#E5E7EB',
        'bg-default': '#FFFFFF',
        'bg-subtle': '#F5F5F5',
        'status-success': '#16A34A',
        'status-warning': '#CA8A04',
        'status-danger': '#DC2626',
      },
      
      // Step 2: Define the font families using Inter and Manrope (free alternatives)
      fontFamily: {
        oracle: ['Inter', 'sans-serif'],
        viafont: ['Manrope', 'sans-serif'],
        sans: ['Inter', 'sans-serif'], // Default to Inter
      },
      
      // Step 3: Ensure border radius follows sharp design (0px default)
      borderRadius: {
        'none': '0',
        'full': '9999px', // for circles only
      },
      
      // Add max-width for 1400px container as per design system
      maxWidth: {
        'container': '1400px',
      },
      
      // Spacing follows 4px base unit (already matches Tailwind default)
      spacing: {
        // Tailwind's default spacing already follows 4px base unit
        // keeping for reference: 1=4px, 2=8px, 3=12px, 4=16px, 6=24px, 8=32px, 10=40px
      },
      
      // Typography scale from design system
      fontSize: {
        'xs': ['12px', { lineHeight: '16px', fontWeight: '500' }], // UPPERCASE LABELS
        'sm': ['14px', { lineHeight: '20px', fontWeight: '400' }], // Body text, button text
        'base': ['16px', { lineHeight: '24px', fontWeight: '400' }], // Prover names
        'lg': ['18px', { lineHeight: '28px', fontWeight: '500' }], // Section titles
        '3xl': ['30px', { lineHeight: '36px', fontWeight: '600' }], // Page titles
        '5xl': ['48px', { lineHeight: '54px', fontWeight: '600' }], // Large metrics
      },
      
      // Transitions for smooth interactions (200ms)
      transitionDuration: {
        'default': '200ms',
      },
    },
  },
  plugins: [],
} 