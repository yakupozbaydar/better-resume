/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{js,ts,jsx,tsx}"],
  safelist: [
    // Gray colors for static validation
    { pattern: /^(bg|text|border|divide)-gray(50|100|200|300|400|500|600|700|800|900)$/ },
    // Primary colors
    { pattern: /^(bg|text|border)-primary(Light|Dark)?$/ },
    // Status colors
    { pattern: /^(bg|text|border)-(success|warning|error|info)$/ },
  ],
  theme: {
    extend: {
      fontFamily: {
        manrope: ["Manrope_Regular", "sans-serif"],
        manropeBold: ["Manrope_Bold", "sans-serif"],
        manropeLight: ["Manrope_Light", "sans-serif"],
      },
      colors: {
        // Primary
        primary: "#0066FF",
        primaryLight: "#E6F0FF",
        primaryDark: "#0052CC",

        // Background
        background: "#F8F9FE",
        white: "#FFFFFF",

        // Text
        textPrimary: "#1A1A1A",
        textSecondary: "#6B7280",
        textLight: "#9CA3AF",

        // Gray Scale
        gray50: "#F9FAFB",
        gray100: "#F3F4F6",
        gray200: "#E5E7EB",
        gray300: "#D1D5DB",
        gray400: "#9CA3AF",
        gray500: "#6B7280",
        gray600: "#4B5563",
        gray700: "#374151",
        gray800: "#1F2937",
        gray900: "#111827",

        // Status
        success: "#10B981",
        warning: "#F59E0B",
        error: "#EF4444",
        info: "#3B82F6",

        // Legacy (keep for backward compatibility)
        dark: "#27272A",
        light: "#FAFAFA",
        blue: "#0066FF",
        purple: "#943DFF",
        red: "#EF4444",
        fuchsia: "#C26CFF",
        lightBlue: "#1C55FF",
        darkBg: "#09090B",
        gray: "#71717A",
        green: "#10B981",

        // Rating
        star: "#FFC107",
      },
    },
  },
  plugins: [],
};
