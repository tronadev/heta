import type { AppMessages } from "../schema"
import { esApp } from "./app"
import { esBlocked } from "./blocked"
import { esCommon } from "./common"
import { esContextMenu } from "./contextMenu"
import { esBatchUrl } from "./features/batchUrl"
import { esBlockSite } from "./features/blockSite"
import { esExtractor } from "./features/extractor"
import { esFreezeTab } from "./features/freezeTab"
import { esInstances } from "./features/instances"
import { esProfiles } from "./features/profiles"
import { esRedirect } from "./features/redirect"
import { esUrlEditor } from "./features/urlEditor"

export const esMessages: AppMessages = {
  common: esCommon,
  app: esApp,
  blocked: esBlocked,
  contextMenu: esContextMenu,
  batchUrl: esBatchUrl,
  extractor: esExtractor,
  blockSite: esBlockSite,
  redirect: esRedirect,
  instances: esInstances,
  profiles: esProfiles,
  freezeTab: esFreezeTab,
  urlEditor: esUrlEditor
}
