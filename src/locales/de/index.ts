import type { AppMessages } from "../schema"
import { deApp } from "./app"
import { deBlocked } from "./blocked"
import { deCommon } from "./common"
import { deContextMenu } from "./contextMenu"
import { deBatchUrl } from "./features/batchUrl"
import { deBlockSite } from "./features/blockSite"
import { deExtractor } from "./features/extractor"
import { deFreezeTab } from "./features/freezeTab"
import { deInstances } from "./features/instances"
import { deProfiles } from "./features/profiles"
import { deRedirect } from "./features/redirect"
import { deUrlEditor } from "./features/urlEditor"

export const deMessages: AppMessages = {
  common: deCommon,
  app: deApp,
  blocked: deBlocked,
  contextMenu: deContextMenu,
  batchUrl: deBatchUrl,
  extractor: deExtractor,
  blockSite: deBlockSite,
  redirect: deRedirect,
  instances: deInstances,
  profiles: deProfiles,
  freezeTab: deFreezeTab,
  urlEditor: deUrlEditor
}
