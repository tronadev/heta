import type { AppMessages } from "../schema"
import { zhTWApp } from "./app"
import { zhTWBlocked } from "./blocked"
import { zhTWCommon } from "./common"
import { zhTWContextMenu } from "./contextMenu"
import { zhTWBatchUrl } from "./features/batchUrl"
import { zhTWBlockSite } from "./features/blockSite"
import { zhTWExtractor } from "./features/extractor"
import { zhTWFreezeTab } from "./features/freezeTab"
import { zhTWInstances } from "./features/instances"
import { zhTWProfiles } from "./features/profiles"
import { zhTWRedirect } from "./features/redirect"
import { zhTWUrlEditor } from "./features/urlEditor"

export const zhTWMessages: AppMessages = {
  common: zhTWCommon,
  app: zhTWApp,
  blocked: zhTWBlocked,
  contextMenu: zhTWContextMenu,
  batchUrl: zhTWBatchUrl,
  extractor: zhTWExtractor,
  blockSite: zhTWBlockSite,
  redirect: zhTWRedirect,
  instances: zhTWInstances,
  profiles: zhTWProfiles,
  freezeTab: zhTWFreezeTab,
  urlEditor: zhTWUrlEditor
}
