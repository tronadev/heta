export const enApp = {
  brand: "Heta",
  slogan: "Tab Helper",
  name: "Heta - Tab Helper",
  description:
    "Manage browser tab sessions and URLs in one workspace—open, export, organize, protect, and route tabs with custom rules.",
  aboutSubtitle: "Tab Helper & Workspace Organizer",
  modes: {
    workspace: "Workspace",
    activeTab: "Active Tab",
    switchTo: "Switch to {{mode}}",
    switchToWorkspaceHint: "Switch to Workspace (1)",
    switchToActiveTabHint: "Switch to Active Tab (2)"
  },
  tabs: {
    "batch-url": "Batch",
    extractor: "Extractor",
    "block-site": "Block",
    redirect: "Redirect",
    instance: "Instance",
    profiles: "Profiles",
    "freeze-tab": "Freeze",
    "url-editor": "URL Editor"
  },
  toolbar: {
    shortcuts: "Keyboard Shortcuts",
    settings: "Extension Settings",
    about: "About Heta"
  },
  donate: {
    title: "Support the project",
    comingSoon: "Link coming soon",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR (VN Bank)",
    authorPage: "Author Donation Page"
  },
  about: {
    author: "Author:",
    license: "License:",
    linksTitle: "Links & Legal",
    sourceCode: "GitHub",
    changelog: "Changelog",
    viewChangelog: "View changelog",
    permissionsTitle: "Permissions",
    permissionsOptional: "optional",
    permissionsHosts: "Host access:",
    homePage: "Home Page",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    attributionsTitle: "Open Source Attributions",
    libraryCount: {
      one: "{{count}} library",
      other: "{{count}} libraries"
    }
  },
  shortcuts: {
    title: "Keyboard Shortcuts",
    description: "Popup navigation and global extension hotkeys",
    tabs: {
      popup: "Popup",
      extension: "Extension"
    },
    popup: {
      switchWorkspace: {
        title: "Switch to Workspace",
        description:
          "Switch to Workspace tools group (Batch, Extractor, Block, Redirect, Instance, Profiles)"
      },
      switchActiveTab: {
        title: "Switch to Active Tab",
        description: "Switch to Active Tab tools group (Freeze, URL Editor)"
      },
      prevTab: {
        title: "Previous Tab",
        description: "Navigate to the previous tab in the current mode"
      },
      nextTab: {
        title: "Next Tab",
        description: "Navigate to the next tab in the current mode"
      },
      closeDialog: {
        title: "Close Dialog",
        description: "Quickly close open dialogs or modals"
      }
    },
    extension: {
      openPopup: {
        title: "Open Heta Popup",
        description: "Open the Heta - Tab Helper popup from anywhere"
      },
      toggleFreeze: {
        title: "Toggle Freeze (Active Tab)",
        description:
          "Lock or unlock Freeze protection on the currently active http/https tab"
      },
      fallbackDescription: "Browser extension command",
      loading: "Loading browser shortcuts...",
      empty: "No extension shortcuts are registered in this browser.",
      customize: "Customize",
      footerDefault: "Remap global shortcuts in browser settings.",
      footerFirefoxManual: "Open about:addons -> Manage Extension Shortcuts.",
      footerChromiumManual: "Open {{url}} in your browser."
    }
  },
  settings: {
    title: "Settings",
    description: "Appearance, language & context menu preferences",
    appearance: {
      title: "Appearance",
      themeLabel: "Theme",
      themeDescription: "Follow system appearance or force a theme",
      themes: {
        system: "System",
        light: "Light",
        dark: "Dark"
      },
      languageLabel: "Language",
      languageDescription: "Follow browser language or choose manually",
      languageAuto: "Auto ({{language}})"
    },
    contextMenu: {
      title: "Context Menu",
      modes: {
        cascading: "Cascading",
        flat: "Flat",
        hidden: "Hidden"
      },
      linkedInstance: {
        label: "Linked Instance",
        description: "Add, Push, and Pop tab actions"
      },
      protectCurrentTab: {
        label: "Protect Current Tab",
        description: "Freeze, Anti-Redirect, Unprotect"
      },
      openUrl: {
        label: "Open Link Protected",
        description: "Triggered on links and media"
      },
      openSelection: {
        label: "Open Selection Protected",
        description: "Triggered on selected text"
      }
    },
    redirect: {
      title: "Redirect",
      badgeLabel: "Show temporary badge on redirect",
      badgeDescription:
        "Briefly flashes a badge on the extension icon when a redirect rule triggers."
    },
    diagnostics: {
      title: "Diagnostics",
      urlInfoLabel: "Show detected URL info in context menu",
      urlInfoDescription:
        "Adds 2 info items below \"Open Heta Helper\" showing the detected target and selected URL (max {{maxLength}} chars)."
    }
  }
} as const
