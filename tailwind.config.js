/** @type {import('tailwindcss').Config} */
// Tokens do DriverPro. Conceito "painel de bordo": o azul é a cabine
// (navegação, topo), o amarelo é o sinal (ação principal, item ativo).
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./pages/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
    // As classes dos selos de status ficam em utils/rideStatus.ts.
    "./utils/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1A237E",
          light: "#283593",
          dark: "#121858",
          deep: "#0E1452", // menu lateral e fundos de destaque
          tint: "#EEF0FB", // fundo suave de ícones e seleção
        },
        accent: {
          DEFAULT: "#FDD835",
          light: "#FFF3B0",
          dark: "#E6C200",
        },
        background: {
          DEFAULT: "#F3F4F8", // cinza frio, não creme
          paper: "#FFFFFF",
        },
        ink: {
          DEFAULT: "#161A3A", // texto principal
          soft: "#3B4063",
        },
        status: {
          success: "#16A34A",
          danger: "#DC2626",
          warning: "#D97706",
          info: "#2563EB",
        },
        surface: {
          // #646A8A no branco tem contraste ~5,3:1 (o antigo #9CA3AF tinha ~2,5:1)
          muted: "#646A8A",
          border: "#E3E5EE",
          subtle: "#F7F8FB",
        },
      },
      borderRadius: {
        "4xl": "40px",
      },
    },
  },
  plugins: [],
};
