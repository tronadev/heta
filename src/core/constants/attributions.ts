export interface LibraryAttribution {
  name: string
  version: string
  description: string
  license: string
  url: string
}

export const ATTRIBUTIONS: LibraryAttribution[] = [
  {
    name: "Plasmo",
    version: "^0.90.5",
    description: "The Browser Extension Framework targeting Chrome, Firefox, and Edge MV3.",
    license: "MIT",
    url: "https://www.plasmo.com"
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
    version: "^5.3.3",
    description: "Typed superset of JavaScript providing static compile-time type safety.",
    license: "Apache-2.0",
    url: "https://www.typescriptlang.org"
  },
  {
    name: "Tailwind CSS",
    version: "^3.4.17",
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
    name: "@plasmohq/storage",
    version: "^1.15.0",
    description: "Reactive and typed storage abstraction for WebExtension APIs.",
    license: "MIT",
    url: "https://github.com/PlasmoHQ/storage"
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
