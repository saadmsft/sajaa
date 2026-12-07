/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Segoe UI"', "Aptos", "Calibri", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["Consolas", '"Courier New"', "Courier", "monospace"],
      },
      colors: {
        border: "var(--cp-border)",
        input: "var(--cp-border-strong)",
        ring: "var(--cp-accent)",
        background: "var(--cp-bg)",
        foreground: "var(--cp-text)",
        primary: {
          DEFAULT: "var(--cp-accent)",
          foreground: "var(--cp-accent-fg)",
        },
        secondary: {
          DEFAULT: "var(--cp-surface-soft)",
          foreground: "var(--cp-text)",
        },
        destructive: {
          DEFAULT: "var(--cp-danger)",
          foreground: "var(--cp-accent-fg)",
        },
        muted: {
          DEFAULT: "var(--cp-surface-soft)",
          foreground: "var(--cp-text-muted)",
        },
        accent: {
          DEFAULT: "var(--cp-accent-soft)",
          foreground: "var(--cp-accent)",
        },
        popover: {
          DEFAULT: "var(--cp-panel-strong)",
          foreground: "var(--cp-text)",
        },
        card: {
          DEFAULT: "var(--cp-surface)",
          foreground: "var(--cp-text)",
        },
        cp: {
          bg: "var(--cp-bg)",
          elevated: "var(--cp-bg-elevated)",
          surface: "var(--cp-surface)",
          soft: "var(--cp-surface-soft)",
          border: "var(--cp-border)",
          strong: "var(--cp-border-strong)",
          text: "var(--cp-text)",
          muted: "var(--cp-text-muted)",
          textsoft: "var(--cp-text-soft)",
          accent: "var(--cp-accent)",
          accentHover: "var(--cp-accent-hover)",
          "accent-hover": "var(--cp-accent-hover)",
          accentSoft: "var(--cp-accent-soft)",
          "accent-soft": "var(--cp-accent-soft)",
          accentFg: "var(--cp-accent-fg)",
          "accent-fg": "var(--cp-accent-fg)",
          success: "var(--cp-success)",
          danger: "var(--cp-danger)",
          warning: "var(--cp-warning)",
          link: "var(--cp-link)",
          highlight: "var(--cp-highlight)",
          overlay: "var(--cp-overlay)",
          panel: "var(--cp-panel)",
          panelStrong: "var(--cp-panel-strong)",
          "panel-strong": "var(--cp-panel-strong)",
        },
      },
      borderRadius: {
        card: "16px",
        lg: "0.625rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
