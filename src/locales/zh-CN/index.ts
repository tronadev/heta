import type { AppMessages } from "../schema"
import { zhCNApp } from "./app"
import { zhCNBlocked } from "./blocked"
import { zhCNCommon } from "./common"
import { zhCNContextMenu } from "./contextMenu"
import { zhCNBatchUrl } from "./features/batchUrl"
import { zhCNBlockSite } from "./features/blockSite"
import { zhCNExtractor } from "./features/extractor"
import { zhCNFreezeTab } from "./features/freezeTab"
import { zhCNInstances } from "./features/instances"
import { zhCNProfiles } from "./features/profiles"
import { zhCNRedirect } from "./features/redirect"
import { zhCNUrlEditor } from "./features/urlEditor"

export const zhCNMessages: AppMessages = {
  common: zhCNCommon,
  app: zhCNApp,
  blocked: zhCNBlocked,
  contextMenu: zhCNContextMenu,
  batchUrl: zhCNBatchUrl,
  extractor: zhCNExtractor,
  blockSite: zhCNBlockSite,
  redirect: zhCNRedirect,
  instances: zhCNInstances,
  profiles: zhCNProfiles,
  freezeTab: zhCNFreezeTab,
  urlEditor: zhCNUrlEditor
}
