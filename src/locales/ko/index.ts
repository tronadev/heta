import type { AppMessages } from "../schema"
import { koApp } from "./app"
import { koBlocked } from "./blocked"
import { koCommon } from "./common"
import { koContextMenu } from "./contextMenu"
import { koBatchUrl } from "./features/batchUrl"
import { koBlockSite } from "./features/blockSite"
import { koExtractor } from "./features/extractor"
import { koFreezeTab } from "./features/freezeTab"
import { koInstances } from "./features/instances"
import { koProfiles } from "./features/profiles"
import { koRedirect } from "./features/redirect"
import { koUrlEditor } from "./features/urlEditor"

export const koMessages: AppMessages = {
  common: koCommon,
  app: koApp,
  blocked: koBlocked,
  contextMenu: koContextMenu,
  batchUrl: koBatchUrl,
  extractor: koExtractor,
  blockSite: koBlockSite,
  redirect: koRedirect,
  instances: koInstances,
  profiles: koProfiles,
  freezeTab: koFreezeTab,
  urlEditor: koUrlEditor
}
