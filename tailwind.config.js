const { heroui } = require("@heroui/react");

// Paleta institucional de Fundación ARU, tomada de su logotipo:
// naranja ladrillo #BF480E, franjas #CC6D4A / #D88E77 / #E4B2A3 y gris de texto #3E3F3C.
const aruNaranja = {
  50: '#fbf3ef',
  100: '#f6e2d9',
  200: '#e4b2a3',
  300: '#d88e77',
  400: '#cc6d4a',
  500: '#bf480e',
  600: '#a8400d',
  700: '#8f360b',
  800: '#722b09',
  900: '#552007',
};

const aruGris = {
  50: '#f6f6f5',
  100: '#e9e9e7',
  200: '#d3d3d0',
  300: '#b0b0ac',
  400: '#85857f',
  500: '#64645f',
  600: '#50504c',
  700: '#3e3f3c',
  800: '#2e2e2c',
  900: '#1f1f1e',
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aru: {
          naranja: aruNaranja,
          gris: aruGris,
        },
      },
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      themes: {
        light: {
          colors: {
            background: "#FFFFFF",
            foreground: aruGris[700],
            primary: {
              ...aruNaranja,
              DEFAULT: aruNaranja[500],
              foreground: '#ffffff',
            },
            secondary: {
              ...aruGris,
              DEFAULT: aruGris[700],
              foreground: '#ffffff',
            },
            success: {
              50: '#ecfdf5',
              100: '#d1fae5',
              200: '#a7f3d0',
              300: '#6ee7b7',
              400: '#34d399',
              500: '#10b981',
              600: '#059669',
              700: '#047857',
              800: '#065f46',
              900: '#064e3b',
              DEFAULT: '#059669',
              foreground: '#ffffff',
            },
            warning: {
              50: '#fffbeb',
              100: '#fef3c7',
              200: '#fde68a',
              300: '#fcd34d',
              400: '#fbbf24',
              500: '#f59e0b',
              600: '#d97706',
              700: '#b45309',
              800: '#92400e',
              900: '#78350f',
              DEFAULT: '#d97706',
              foreground: '#ffffff',
            },
            danger: {
              50: '#fef2f2',
              100: '#fee2e2',
              200: '#fecaca',
              300: '#fca5a5',
              400: '#f87171',
              500: '#ef4444',
              600: '#dc2626',
              700: '#b91c1c',
              800: '#991b1b',
              900: '#7f1d1d',
              DEFAULT: '#dc2626',
              foreground: '#ffffff',
            },
            focus: aruNaranja[500],
          },
          layout: {
            disabledOpacity: "0.5",
            radius: {
              small: "8px",
              medium: "12px",
              large: "16px",
            },
            borderWidth: {
              small: "1px",
              medium: "2px",
              large: "3px",
            },
          },
        },
      },
    }),
  ],
};
