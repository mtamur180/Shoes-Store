import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // LUMZAE brand plate
        espresso: "#2C1A0E", // primary
        charcoal: "#222222", // secondary / headings
        warmgrey: "#5E574D", // body text
        gold: "#CAA669", // accent
        ivory: "#F7F5F0", // background
        ink: "#0D0D0D", // dark
        cognac: "#8B4A2B", // sale
        sand: "#E4DDD0", // borders
        navy: "#0F2A44", // badges (optional)
        "custom-yellow": "#FED700",
      },
      fontFamily: {
        // Headings + product names: Cormorant Garamond 400. Body, labels, buttons: Instrument Sans 400/500.
        sans: ["var(--font-instrument-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        editorial: ["var(--font-cormorant)", "Georgia", "serif"],
      },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/forms"), require("daisyui")],
};
export default config;
