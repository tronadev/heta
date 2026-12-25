import type { AppMessages } from "../schema"
import { viApp } from "./app"
import { viBlocked } from "./blocked"
import { viCommon } from "./common"
import { viContextMenu } from "./contextMenu"
import { viBatchUrl } from "./features/batchUrl"
import { viBlockSite } from "./features/blockSite"
import { viExtractor } from "./features/extractor"
import { viFreezeTab } from "./features/freezeTab"
import { viInstances } from "./features/instances"
import { viProfiles } from "./features/profiles"
import { viRedirect } from "./features/redirect"
import { viUrlEditor } from "./features/urlEditor"

export const viMessages: AppMessages = {
  common: viCommon,
  app: viApp,
  blocked: viBlocked,
  contextMenu: viContextMenu,
  batchUrl: viBatchUrl,
  extractor: viExtractor,
  blockSite: viBlockSite,
  redirect: viRedirect,
  instances: viInstances,
  profiles: viProfiles,
  freezeTab: viFreezeTab,
  urlEditor: viUrlEditor
}
