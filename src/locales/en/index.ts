import { enApp } from "./app"
import { enBlocked } from "./blocked"
import { enCommon } from "./common"
import { enContextMenu } from "./contextMenu"
import { enBatchUrl } from "./features/batchUrl"
import { enBlockSite } from "./features/blockSite"
import { enExtractor } from "./features/extractor"
import { enFreezeTab } from "./features/freezeTab"
import { enInstances } from "./features/instances"
import { enProfiles } from "./features/profiles"
import { enRedirect } from "./features/redirect"
import { enUrlEditor } from "./features/urlEditor"

export const enMessages = {
  common: enCommon,
  app: enApp,
  blocked: enBlocked,
  contextMenu: enContextMenu,
  batchUrl: enBatchUrl,
  extractor: enExtractor,
  blockSite: enBlockSite,
  redirect: enRedirect,
  instances: enInstances,
  profiles: enProfiles,
  freezeTab: enFreezeTab,
  urlEditor: enUrlEditor
} as const
