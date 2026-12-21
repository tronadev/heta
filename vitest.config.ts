import { WxtVitest } from "wxt/testing/vitest-plugin"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [WxtVitest()],
  test: {
    environment: "node",
    setupFiles: ["./src/test/setup.ts"],
    exclude: [
      "e2e/**",
      ".output/**",
      ".wxt/**",
      "node_modules/**",
      "dist/**",
      "build/**",
      "old-src/**"
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: [
        "src/core/**/*.{ts,tsx}",
        "src/features/**/*.{ts,tsx}",
        "src/entrypoints/**/*.{ts,tsx}",
        "src/app/**/*.{ts,tsx}",
        "src/ui/**/*.{ts,tsx}"
      ],
      exclude: ["**/*.test.{ts,tsx}", "src/test/**", "**/*.d.ts"]
    }
  }
})
