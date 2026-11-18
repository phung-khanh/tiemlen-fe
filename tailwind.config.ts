import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sand: {
          50: "#F7F5EF",
          100: "#EEEAE0",
          200: "#E4DED1",
        },
        ink: "#252B25",
        olive: "#65715A",
        clay: "#BD795F",
        line: "#E8E4DA",
        muted: "#85877F",
      },
      fontFamily: {
        sans: ['"Avenir Next"', "Avenir", "Segoe UI", "sans-serif"],
        serif: ['"Iowan Old Style"', "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
