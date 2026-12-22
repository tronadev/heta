import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "wxt"

import pkg from "./package.json"

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react", "@wxt-dev/auto-icons"],
  vite: () => ({
    plugins: [tailwindcss()]
  }),
  autoIcons: {
    baseIconPath: "assets/icon.png",
    sizes: [16, 32, 48, 64, 128]
  },
  zip: {
    artifactTemplate: "{{name}}-{{version}}-{{browser}}.zip",
    sourcesTemplate: "{{name}}-{{version}}-sources.zip",
    excludeSources: [
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
      "TODO.md",
      "SPECIFICATION.md",
      "EVALUATION.md",
      "*.tsbuildinfo"
    ]
  },
  manifest: ({ browser }) => ({
    default_locale: "en",
    name: "__MSG_extName__",
    description: "__MSG_extDescription__",
    version: pkg.version,
    author:
      browser === "chrome"
        ? {
            email: "tronadev@gmail.com"
          }
        : pkg.author,
    permissions: [
      "storage",
      "tabs",
      ...(browser === "firefox" ? [] : ["tabGroups"]),
      "declarativeNetRequest",
      "contextMenus",
      "webNavigation"
    ],
    commands: {
      _execute_action: {
        suggested_key: {
          default: "Alt+Shift+H",
          mac: "Alt+Shift+H"
        },
        description: "__MSG_cmdOpenPopup__"
      },
      "toggle-freeze-active-tab": {
        suggested_key: {
          default: "Alt+Shift+F",
          mac: "Alt+Shift+F"
        },
        description: "__MSG_cmdToggleFreeze__"
      }
    },
    ...(browser === "firefox"
      ? {
          optional_permissions: ["tabGroups"]
        }
      : {}),
    host_permissions: ["http://*/*", "https://*/*"],
    web_accessible_resources: [
      {
        resources: ["blocked.html"],
        matches: ["<all_urls>"]
      }
    ],
    ...(browser === "firefox"
      ? {
          browser_specific_settings: {
            gecko: {
              id: "heta@tronadev.com",
              strict_min_version: "113.0",
              data_collection_permissions: {
                required: ["none"]
              }
            }
          }
        }
      : {})
  })
})
