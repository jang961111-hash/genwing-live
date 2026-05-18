import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        wing: {
          50: "#f3f1ff",
          100: "#ebe6ff",
          400: "#9a7cff",
          500: "#7c5cff",
          600: "#6845f0",
          700: "#5736cc",
          900: "#1a0f3d",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Pretendard", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
