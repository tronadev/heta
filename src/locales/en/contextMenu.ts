export const enContextMenu = {
  root: "Heta - Tab Helper",
  openHelper: "Open Heta Helper",
  instanceRoot: "\"{{name}}\" instance",
  tabCount: {
    one: "({{count}} tab)",
    other: "({{count}} tabs)"
  },
  addTabCascading: "Add tab (Keep tab)",
  pushTabCascading: "Push tab (Add & close)",
  popTabCascading: "Pop tab {{countLabel}}",
  addTabFlat: "Add to \"{{name}}\" (Keep tab)",
  pushTabFlat: "Push to \"{{name}}\" (Add & close)",
  popTabFlat: "Pop tab from \"{{name}}\" {{countLabel}}",
  protectCurrent: "Protect current tab",
  openUrl: "Open URL in new protected tab",
  openSelection: "Open selected URL in new protected tab",
  freezeMode: "Freeze Mode",
  antiRedirectMode: "Anti-Redirect Mode",
  unprotectFull: "Unprotect Tab (Turn Off)",
  unprotectFlat: "Unprotect Tab",
  customizeOpen: "Customize & Open...",
  debugUrl: "URL",
  debugSelected: "Selected",
  debugNone: "(none)"
} as const
