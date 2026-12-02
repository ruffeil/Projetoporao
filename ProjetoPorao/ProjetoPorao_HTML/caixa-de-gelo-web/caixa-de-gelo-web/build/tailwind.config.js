/** Config usada só para compilar o styles.css estático (Tailwind v3). */
const c = (v) => `oklch(var(${v}) / <alpha-value>)`;

module.exports = {
  content: ["../index.html", "../app.js", "../ui.js", "../store.js", "../icons.js", "../data.js"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        background: c("--background"),
        foreground: c("--foreground"),
        card: { DEFAULT: c("--card"), foreground: c("--card-foreground") },
        popover: { DEFAULT: c("--popover"), foreground: c("--popover-foreground") },
        primary: { DEFAULT: c("--primary"), foreground: c("--primary-foreground") },
        secondary: { DEFAULT: c("--secondary"), foreground: c("--secondary-foreground") },
        muted: { DEFAULT: c("--muted"), foreground: c("--muted-foreground") },
        accent: { DEFAULT: c("--accent"), foreground: c("--accent-foreground") },
        success: { DEFAULT: c("--success"), foreground: c("--success-foreground"), soft: c("--success-soft") },
        destructive: { DEFAULT: c("--destructive"), foreground: c("--destructive-foreground") },
        "success-soft": c("--success-soft"),
        "warning-soft": c("--warning-soft"),
        "info-soft": c("--info-soft"),
        border: c("--border"),
        input: c("--input"),
        ring: c("--ring"),
      },
      borderRadius: {
        none: "0px",
        sm: "0.75rem", // radius - 4px
        DEFAULT: "0.875rem", // radius - 2px
        md: "0.875rem",
        lg: "1rem", // radius
        xl: "1.25rem", // radius + 4px
        "2xl": "1.5rem", // radius + 8px
        "3xl": "1.75rem", // radius + 12px
        "4xl": "2rem", // radius + 16px
        full: "9999px",
      },
      opacity: {
        85: "0.85",
      },
    },
  },
  plugins: [],
};
