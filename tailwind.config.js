/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Exact Succinct Color Palette
      colors: {
        // Primary brand colors
        'primary-pink': '#FE11C5',
        'dark-gray': '#6B6F71',
        'light-gray': '#ADADAD',
        'white': '#FFFFFF',
        'black': '#000000',
        
        // Status colors
        'success-green': '#22C55E',
        'warning-yellow': '#FBBF24',
        'error-red': '#EF4444',
        
        // Alias for compatibility
        primary: {
          50: '#fef2f2',
          500: '#FE11C5',
          600: '#e60fb4',
          700: '#cc0ea0',
        }
      },
      
      // Succinct Typography - ABCOracle & ABCViafont
      fontFamily: {
        'oracle': ['ABCOracle', 'system-ui', 'sans-serif'],
        'viafont': ['ABCViafont', 'system-ui', 'sans-serif'],
        'sans': ['ABCViafont', 'system-ui', 'sans-serif'], // Default to body font
      },
      
      // Exact Font Hierarchy
      fontSize: {
        // Main Headings (h1)
        'heading-main': ['2.25rem', { lineHeight: '1.2', fontWeight: '600' }], // 36px
        // Sub-Headings (h2) 
        'heading-sub': ['1.5rem', { lineHeight: '1.3', fontWeight: '500' }], // 24px
        // Body Text
        'body': ['1rem', { lineHeight: '1.5', fontWeight: '400' }], // 16px
        // Labels & Captions
        'caption': ['0.875rem', { lineHeight: '1.4', fontWeight: '300' }], // 14px
      },
      
      // Exact Spacing Scale
      spacing: {
        'xs': '8px',
        'sm': '16px', 
        'md': '24px',
        'lg': '32px',
        'xl': '48px',
        'xxl': '64px',
        
        // Grid system
        'gutter': '24px', // 1.5rem
      },
      
      // Zero Border Radius - Override ALL defaults
      borderRadius: {
        'none': '0px',
        'DEFAULT': '0px',
        'sm': '0px',
        'md': '0px',
        'lg': '0px',
        'xl': '0px',
        '2xl': '0px',
        '3xl': '0px',
        'full': '0px',
      },
      
      // Grid System
      maxWidth: {
        'container': '1400px',
      },
      
      // Box Shadow for Cards
      boxShadow: {
        'card': '0 4px 6px rgba(0, 0, 0, 0.1)',
      },
      
      // Grid columns (12-column system)
      gridTemplateColumns: {
        '12': 'repeat(12, minmax(0, 1fr))',
      }
    },
  },
  plugins: [],
} 