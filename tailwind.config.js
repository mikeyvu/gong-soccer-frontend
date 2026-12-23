import animate from "tailwindcss-animate"

/** @type {import('tailwindcss').Config} */
const v = (name) => `hsl(var(--${name}) / <alpha-value>)`

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Gong Soccer design system on shadcn/ui: see src/ui/README.md
      colors: {
        border: v("border"),
        input: v("input"),
        ring: v("ring"),
        background: v("background"),
        foreground: v("foreground"),
        primary: { DEFAULT: v("primary"), foreground: v("primary-foreground"), hover: v("primary-hover") },
        secondary: { DEFAULT: v("secondary"), foreground: v("secondary-foreground"), hover: v("secondary-hover") },
        destructive: { DEFAULT: v("destructive"), foreground: v("destructive-foreground"), soft: v("destructive-soft") },
        muted: { DEFAULT: v("muted"), foreground: v("muted-foreground") },
        accent: { DEFAULT: v("accent"), foreground: v("accent-foreground") },
        popover: { DEFAULT: v("popover"), foreground: v("popover-foreground") },
        card: { DEFAULT: v("card"), foreground: v("card-foreground") },
        pitch: { DEFAULT: v("pitch"), foreground: v("pitch-foreground"), line: v("pitch-line"), muted: v("pitch-muted") },
        success: { DEFAULT: v("success"), soft: v("success-soft") },
        warning: { DEFAULT: v("warning"), soft: v("warning-soft") },
        neutral: { soft: v("neutral-soft") },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ['"Barlow Condensed"', "Inter", "sans-serif"],
      },
      fontSize: {
        // Condensed uppercase display sizes (use with font-display)
        "display-xs": ["26px", { lineHeight: "1.1" }],
        "display-sm": ["30px", { lineHeight: "1.1" }],
        "display-md": ["36px", { lineHeight: "1.1" }],
        "display-lg": ["52px", { lineHeight: "1" }],
        "display-xl": ["56px", { lineHeight: "1" }],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        tile: "14px",
        card: "20px",
        hero: "24px",
      },
      spacing: {
        13: "3.25rem", // 52px: default control height
        gutter: "20px", // screen side padding
        card: "18px", // card padding
      },
      maxWidth: {
        app: "480px", // phones, forms, dialogs
        "app-md": "720px", // wide screens from md
        "app-lg": "1040px", // wide screens from lg
      },
    },
  },
  plugins: [animate],
}
