import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sm: {
          white: "#FDFBF7",
          cream: "#F5EFE5",
          cream2: "#EFE6D8",
          ink: "#3A332E",
          inksoft: "#857D73",
          border: "#E8E1D3",
          red: {
            DEFAULT: "#7A1E2E",
            hover: "#611825",
          },
          terracota: {
            DEFAULT: "#D9694A",
            soft: "#F3D9CC",
          },
          green: {
            DEFAULT: "#6E9C7D",
            soft: "#E1EDE3",
          },
          amber: "#E0A445",
          critical: "#C23B2E",
        },
      },
      fontFamily: {
        serif: ["var(--font-logo)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        shimmer: "shimmer 2s linear infinite",
        "pulse-soft": "pulse-soft 2.2s ease-in-out infinite",
        "fade-in-up": "fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(58,51,46,0.04), 0 12px 24px rgba(122,30,46,0.06)",
        card: "0 1px 2px rgba(58,51,46,0.04), 0 8px 20px rgba(58,51,46,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
