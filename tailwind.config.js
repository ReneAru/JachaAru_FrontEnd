import { heroui } from "@heroui/react";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aru: {
          teal: '#7EBEC5',
          'teal-light': '#a8d5da',
          'teal-lighter': '#d4ebee',
          'teal-dark': '#5a9da5',
          'teal-darker': '#3d7d84',
        },
      },
    },
  },
  darkMode: "class",
  plugins: [heroui({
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
  })],
}