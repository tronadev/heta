import type { AppMessages } from "../schema"
import { jaApp } from "./app"
import { jaBlocked } from "./blocked"
import { jaCommon } from "./common"
import { jaContextMenu } from "./contextMenu"
import { jaBatchUrl } from "./features/batchUrl"
import { jaBlockSite } from "./features/blockSite"
import { jaExtractor } from "./features/extractor"
import { jaFreezeTab } from "./features/freezeTab"
import { jaInstances } from "./features/instances"
import { jaProfiles } from "./features/profiles"
import { jaRedirect } from "./features/redirect"
import { jaUrlEditor } from "./features/urlEditor"

export const jaMessages: AppMessages = {
  common: jaCommon,
  app: jaApp,
  blocked: jaBlocked,
  contextMenu: jaContextMenu,
  batchUrl: jaBatchUrl,
  extractor: jaExtractor,
  blockSite: jaBlockSite,
  redirect: jaRedirect,
  instances: jaInstances,
  profiles: jaProfiles,
  freezeTab: jaFreezeTab,
  urlEditor: jaUrlEditor
}
