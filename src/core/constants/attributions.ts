export interface LibraryAttribution {
  name: string
  version: string
  description: string
  license: string
  url: string
}

export const ATTRIBUTIONS: LibraryAttribution[] = [
  {
    name: "WXT",
    version: "^0.21.5",
    description: "Next-gen Web Extension Framework powered by Vite targeting Chrome, Firefox, and Edge MV3.",
    license: "MIT",
    url: "https://wxt.dev"
  },
  {
    name: "React & React DOM",
    version: "^18.2.0",
    description: "Declarative, component-based user interface library.",
    license: "MIT",
    url: "https://react.dev"
  },
  {
    name: "TypeScript",
    version: "^5.9.3",
    description: "Typed superset of JavaScript providing static compile-time type safety.",
    license: "Apache-2.0",
    url: "https://www.typescriptlang.org"
  },
  {
    name: "Tailwind CSS",
    version: "^4.3.5",
    description: "Utility-first CSS framework for rapid, responsive, and compact UI styling.",
    license: "MIT",
    url: "https://tailwindcss.com"
  },
  {
    name: "Lucide React",
    version: "^1.7.0",
    description: "Beautiful and consistent icon library for modern web applications.",
    license: "ISC",
    url: "https://lucide.dev"
  },
  {
    name: "rosetta",
    version: "^1.1.0",
    description: "Tiny, zero-dependency internationalization utility for runtime translations.",
    license: "MIT",
    url: "https://github.com/lukeed/rosetta"
  },
  {
    name: "clsx & tailwind-merge",
    version: "^2.1.1 / ^3.5.0",
    description: "Utilities for conditional and conflict-free Tailwind class construction.",
    license: "MIT",
    url: "https://github.com/dcastil/tailwind-merge"
  },
  {
    name: "Vitest",
    version: "^4.1.11",
    description: "Blazing fast unit test framework powered by Vite.",
    license: "MIT",
    url: "https://vitest.dev"
  }
]
