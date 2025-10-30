// Nativewind Color Type Extensions
// This allows TypeScript to recognize custom Tailwind colors

declare module "nativewind" {
  interface Config {
    theme: {
      colors: {
        // Primary Colors
        primary: string;
        primaryLight: string;
        primaryDark: string;

        // Background
        background: string;
        white: string;

        // Text Colors
        textPrimary: string;
        textSecondary: string;
        textLight: string;

        // Gray Scale (50-900)
        gray50: string;
        gray100: string;
        gray200: string;
        gray300: string;
        gray400: string;
        gray500: string;
        gray600: string;
        gray700: string;
        gray800: string;
        gray900: string;

        // Status Colors
        success: string;
        warning: string;
        error: string;
        info: string;

        // Legacy Colors
        dark: string;
        light: string;
        blue: string;
        purple: string;
        red: string;
        fuchsia: string;
        lightBlue: string;
        darkBg: string;
        gray: string;
        green: string;

        // Rating
        star: string;
      };
    };
  }
}

export {};
