import { heroui } from "@heroui/react";

export default heroui({
  themes: {
    light: {
      colors: {
        primary: {
          50: '#f0f9fa',
          100: '#d4ebee',
          200: '#a8d5da',
          300: '#7EBEC5',
          400: '#6aafb7',
          500: '#5a9da5',
          600: '#4a8d94',
          700: '#3d7d84',
          800: '#326b71',
          900: '#285860',
          DEFAULT: '#5a9da5',
          foreground: '#ffffff',
        },
        secondary: {
          50: '#fef6ee',
          100: '#fdebd7',
          200: '#fbd4ad',
          300: '#f8b779',
          400: '#f59043',
          500: '#d4a373',
          600: '#c18f5f',
          700: '#9d7249',
          800: '#7f5d3e',
          900: '#684e35',
          DEFAULT: '#d4a373',
          foreground: '#ffffff',
        },
        success: {
          DEFAULT: '#10b981',
          foreground: '#ffffff',
        },
        warning: {
          DEFAULT: '#f59e0b',
          foreground: '#ffffff',
        },
        danger: {
          DEFAULT: '#ef4444',
          foreground: '#ffffff',
        },
      },
    },
  },
});