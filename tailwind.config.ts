import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./popup.tsx", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Segoe UI", "Tahoma", "sans-serif"],
        mono: ["IBM Plex Mono", "Consolas", "monospace"]
      },
      boxShadow: {
        panel: "0 12px 40px -20px rgba(13, 64, 61, 0.55)",
        soft: "0 8px 28px -18px rgba(32, 56, 74, 0.5)"
      }
    }
  },
  plugins: []
}

export default config
