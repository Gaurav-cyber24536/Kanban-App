import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#141414",
        paper: "#f8f6f0",
        moss: "#496b4f",
        clay: "#b65f45",
        lemon: "#e8c547",
        sky: "#75aadb"
      },
      boxShadow: {
        soft: "0 18px 55px rgba(20, 20, 20, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
