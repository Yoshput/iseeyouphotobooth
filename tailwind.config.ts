import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens — Premium Optik I See You Master Palette
        isy: {
          forest:         "#104735", // Primary Forest Green
          "forest-hover": "#0D3A2C",
          green:          "#167B48", // Secondary Green
          ivory:          "#F7F4EC", // Warm Ivory
          white:          "#FFFFFF", // Pure White
          "text-primary": "#263B32", // Primary Text
          "text-secondary":"#68746D", // Secondary Text
          border:         "#E6E3D9", // Subtle Border
          line:           "#E6E3D9", // Border / Line
          mist:           "#F3F8F4",
          // Backward compatibility mappings
          emerald:        "#104735",
          "emerald-hover":"#0D3A2C",
          "green-deep":   "#104735",
          "green-bright": "#167B48",
          ink:            "#263B32",
        },
      },
      backgroundImage: {
        "isy-gradient": "linear-gradient(180deg, #F7F4EC 0%, #FFFFFF 100%)",
      },
      fontFamily: {
        sans:       ["var(--font-pjs)", "var(--font-poppins)", "Plus Jakarta Sans", "Poppins", "system-ui", "sans-serif"],
        poppins:    ["var(--font-poppins)", "Poppins", "system-ui", "sans-serif"],
        serif:      ["var(--font-playfair)", "Playfair Display", "Georgia", "serif"],
        playfair:   ["var(--font-playfair)", "Playfair Display", "Georgia", "serif"],
        'dm-serif': ["var(--font-playfair)", "Playfair Display", "Georgia", "serif"],
        pjs:        ["var(--font-pjs)", "Plus Jakarta Sans", "Poppins", "system-ui", "sans-serif"],
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
        card: "0 4px 20px -2px rgba(16, 71, 53, 0.05)",
        "card-hover": "0 12px 32px -4px rgba(16, 71, 53, 0.12)",
        luxury: "0 20px 40px -15px rgba(16, 71, 53, 0.15)",
      },
      borderRadius: {
        card: "1.25rem", // 20px
        pill: "9999px",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
