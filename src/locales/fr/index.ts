import type { AppMessages } from "../schema"
import { frApp } from "./app"
import { frBlocked } from "./blocked"
import { frCommon } from "./common"
import { frContextMenu } from "./contextMenu"
import { frBatchUrl } from "./features/batchUrl"
import { frBlockSite } from "./features/blockSite"
import { frExtractor } from "./features/extractor"
import { frFreezeTab } from "./features/freezeTab"
import { frInstances } from "./features/instances"
import { frProfiles } from "./features/profiles"
import { frRedirect } from "./features/redirect"
import { frUrlEditor } from "./features/urlEditor"

export const frMessages: AppMessages = {
  common: frCommon,
  app: frApp,
  blocked: frBlocked,
  contextMenu: frContextMenu,
  batchUrl: frBatchUrl,
  extractor: frExtractor,
  blockSite: frBlockSite,
  redirect: frRedirect,
  instances: frInstances,
  profiles: frProfiles,
  freezeTab: frFreezeTab,
  urlEditor: frUrlEditor
}
