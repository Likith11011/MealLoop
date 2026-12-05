import type { Config } from "tailwindcss";

const c = (v: string) => `rgb(var(--${v}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: c("brand"), dark: c("brand-dark"), hover: c("brand-hover"), soft: c("cream") },
        cream: c("cream"),
        ink: c("ink"),
        muted: c("muted"),
        charcoal: c("charcoal"),
        surface: c("surface"),
        line: c("line"),
        success: c("success"),
      },
      boxShadow: {
        card: "0 2px 8px rgba(2, 6, 12, 0.06)",
        lift: "0 8px 24px rgba(2, 6, 12, 0.10)",
      },
    },
  },
  plugins: [],
};
export default config;