import { version as pkgVersion } from "../../../package.json"

export const DONATION_LINKS = {
  BUY_ME_A_COFFEE: "https://buymeacoffee.com/trongajtt",
  GITHUB_SPONSORS: "https://github.com/sponsors/tronadev",
  VIETQR: "https://www.tronadev.com/donate/?vietqr=1",
  AUTHOR_SPONSOR: "https://www.tronadev.com/sponsor/"
} as const

export const PROJECT_LINKS = {
  GITHUB: "https://github.com/tronadev/heta",
  HOMEPAGE: "https://www.tronadev.com/apps/heta",
  TERMS: "https://www.tronadev.com/apps/heta/terms",
  PRIVACY: "https://www.tronadev.com/apps/heta/policy",
  CHANGELOG: "https://www.tronadev.com/apps/heta/changelog",
  AUTHOR: "TronaDev",
  LICENSE: "Apache-2.0",
  VERSION: pkgVersion
} as const
