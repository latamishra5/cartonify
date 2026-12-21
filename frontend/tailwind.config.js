/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        toon: {
          purple: "#6f42e8",
          deep: "#13033d",
          gold: "#ffd76d",
          ink: "#161022",
          muted: "#6f677f"
        }
      },
      boxShadow: {
        soft: "0 18px 45px rgba(56, 35, 118, 0.10)"
      }
    }
  },
  plugins: []
};
