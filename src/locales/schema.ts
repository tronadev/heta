import type { enMessages } from "./en"

/**
 * Widens string literal types to `string` while preserving exact object shape
 * so every locale dictionary is verified for missing/extra keys at compile time.
 */
type WidenStrings<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends { other: string }
      ? Partial<
          Record<"zero" | "one" | "two" | "few" | "many", string>
        > & { other: string }
      : T[K] extends Record<string, unknown>
        ? WidenStrings<T[K]>
        : T[K]
}

export type AppMessages = WidenStrings<typeof enMessages>
export type BackgroundMessages = WidenStrings<{
  contextMenu: (typeof enMessages)["contextMenu"]
}>
