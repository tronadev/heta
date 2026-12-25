import type { AppMessages } from "../schema"
import { ruApp } from "./app"
import { ruBlocked } from "./blocked"
import { ruCommon } from "./common"
import { ruContextMenu } from "./contextMenu"
import { ruBatchUrl } from "./features/batchUrl"
import { ruBlockSite } from "./features/blockSite"
import { ruExtractor } from "./features/extractor"
import { ruFreezeTab } from "./features/freezeTab"
import { ruInstances } from "./features/instances"
import { ruProfiles } from "./features/profiles"
import { ruRedirect } from "./features/redirect"
import { ruUrlEditor } from "./features/urlEditor"

export const ruMessages: AppMessages = {
  common: ruCommon,
  app: ruApp,
  blocked: ruBlocked,
  contextMenu: ruContextMenu,
  batchUrl: ruBatchUrl,
  extractor: ruExtractor,
  blockSite: ruBlockSite,
  redirect: ruRedirect,
  instances: ruInstances,
  profiles: ruProfiles,
  freezeTab: ruFreezeTab,
  urlEditor: ruUrlEditor
}
