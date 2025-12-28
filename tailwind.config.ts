import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    // 1. CATCH THE ROOT FILES (Critical for puck.config.tsx)
    "./*.{js,ts,jsx,tsx,mdx}",
    
    // 2. Standard Next.js paths
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    
    // 3. Catch 'src' folder if you moved files there
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--primary-color)",
          hsl: "hsl(var(--primary-color-hsl))",
        },
        secondary: {
          DEFAULT: "var(--secondary-color)",
          hsl: "hsl(var(--secondary-color-hsl))",
        },
      },
      fontFamily: {
        sans: ['var(--main-font, "Roboto")', "sans-serif"],
        mono: ["monospace"],
      },
    },
  },
  plugins: [],
};
export default config;