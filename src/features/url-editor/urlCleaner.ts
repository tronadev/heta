import type { CleanUrlResult, ParsedUrlParts, QueryParam } from "./types"
import { isHttpScheme, parseUrlParts } from "./urlEditorDomain"

export type ParamMatcher = string | RegExp

export interface UrlCleanerRule {
  id: string
  label: string
  hostMatch: (hostname: string) => boolean
  pathMatch?: (pathname: string) => boolean
  removeParams?: readonly ParamMatcher[]
  cleanPath?: (pathname: string) => { pathname: string; changed: boolean }
  unwrapRedirect?: {
    paramNames: readonly string[]
  }
}

const stripWww = (hostname: string): string =>
  hostname.trim().toLowerCase().replace(/^www\./, "")

const isDomainOrSubdomain = (hostname: string, domain: string): boolean =>
  hostname === domain || hostname.endsWith(`.${domain}`)

const GOOGLE_HOST_REGEX = /^google\.[a-z]{2,3}(?:\.[a-z]{2})?$/i
const AMAZON_HOST_REGEX = /^amazon\.[a-z]{2,3}(?:\.[a-z]{2})?$/i
const SHOPEE_HOST_REGEX = /^shopee\.[a-z]{2,3}(?:\.[a-z]{2})?$/i
const LAZADA_HOST_REGEX = /^lazada\.[a-z]{2,3}(?:\.[a-z]{2})?$/i
const ALIEXPRESS_HOST_REGEX = /^(?:[a-z]{2}\.)?aliexpress\.[a-z]{2,3}(?:\.[a-z]{2})?$/i
const EBAY_HOST_REGEX = /^(?:[a-z]{2}\.)?ebay\.[a-z]{2,3}(?:\.[a-z]{2})?$/i

export const GLOBAL_TRACKING_PARAMS: readonly ParamMatcher[] = [
  /^utm_/i,
  /^mtm_/i,
  /^pk_/i,
  /^hsa_/i,
  /^mc_/i,
  /^oly_/i,
  /^vero_/i,
  /^_hs(enc|mi)$/i,
  "fbclid",
  "gclid",
  "gclsrc",
  "gbraid",
  "wbraid",
  "dclid",
  "msclkid",
  "yclid",
  "ttclid",
  "twclid",
  "li_fat_id",
  "igshid",
  "igsh",
  "_ga",
  "_gl",
  "_gac",
  "_ke",
  "srsltid",
  "ref_src",
  "ref_url",
  "mkt_tok",
  "wickedid",
  "zanpid",
  "irclickid",
  "irgwc",
  "epik",
  "scid",
  "s_kwcid"
]

export const SITE_CLEANER_RULES: readonly UrlCleanerRule[] = [
  {
    id: "google-redirect",
    label: "Google Redirect",
    hostMatch: (host) => GOOGLE_HOST_REGEX.test(host),
    pathMatch: (path) => /^\/url\/?$/i.test(path),
    unwrapRedirect: {
      paramNames: ["q", "url"]
    }
  },
  {
    id: "google-search",
    label: "Google Search",
    hostMatch: (host) => GOOGLE_HOST_REGEX.test(host),
    pathMatch: (path) => /^\/search\/?$/i.test(path),
    removeParams: [
      "ved",
      "ei",
      "oq",
      "gs_lcrp",
      "gs_lcp",
      "sclient",
      "sourceid",
      "source",
      "uact",
      "sca_esv",
      "sca_upv",
      "rlz",
      "bih",
      "biw",
      "dpr",
      "sxsrf",
      "aqs",
      "iflsig",
      "sei",
      "sa",
      "usg",
      "opi",
      "rct",
      "esrc",
      "cad",
      "client",
      "ie",
      "oe",
      "vet",
      "prmd"
    ]
  },
  {
    id: "youtube",
    label: "YouTube",
    hostMatch: (host) =>
      isDomainOrSubdomain(host, "youtube.com") || host === "youtu.be",
    removeParams: [
      "si",
      "pp",
      "feature",
      "ab_channel",
      "kw",
      "embeds_referring_euri",
      "source_ve_path"
    ]
  },
  {
    id: "facebook-redirect",
    label: "Facebook Redirect",
    hostMatch: (host) => host === "l.facebook.com" || host === "lm.facebook.com",
    pathMatch: (path) => /^\/l\.php\/?$/i.test(path),
    unwrapRedirect: {
      paramNames: ["u"]
    }
  },
  {
    id: "facebook",
    label: "Facebook",
    hostMatch: (host) =>
      isDomainOrSubdomain(host, "facebook.com") ||
      isDomainOrSubdomain(host, "fb.com"),
    removeParams: [
      "mibextid",
      "rdid",
      "share_url",
      "ref",
      "refsrc",
      "fref",
      "hc_ref",
      "hc_location",
      "notif_id",
      "notif_t",
      "ref_notif_type",
      "epa",
      "acontext",
      "comment_tracking",
      "tracking",
      /^__cft__/i,
      /^__tn__$/i
    ]
  },
  {
    id: "x-twitter",
    label: "X / Twitter",
    hostMatch: (host) =>
      isDomainOrSubdomain(host, "x.com") ||
      isDomainOrSubdomain(host, "twitter.com"),
    removeParams: ["s", "t", "src", "cxt", "cn", "ref"]
  },
  {
    id: "instagram",
    label: "Instagram",
    hostMatch: (host) => isDomainOrSubdomain(host, "instagram.com"),
    removeParams: ["igsh", "igshid"]
  },
  {
    id: "tiktok",
    label: "TikTok",
    hostMatch: (host) => isDomainOrSubdomain(host, "tiktok.com"),
    removeParams: [
      "is_from_webapp",
      "sender_device",
      "sender_web_id",
      "_r",
      "_t",
      "checksum",
      "sec_uid",
      "sec_user_id",
      /^share_/i,
      "social_sharing",
      "tt_from",
      "u_code",
      "ug_btm",
      "user_id",
      "web_id"
    ]
  },
  {
    id: "reddit",
    label: "Reddit",
    hostMatch: (host) => isDomainOrSubdomain(host, "reddit.com"),
    removeParams: ["rdt", "share_id", "ref", "ref_source", "correlation_id"]
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    hostMatch: (host) => isDomainOrSubdomain(host, "linkedin.com"),
    removeParams: [
      "trk",
      "trkInfo",
      "trackingId",
      "refId",
      "lipi",
      "licu",
      "midToken",
      "midSig",
      "originalSubdomain",
      "rcm",
      "eBP"
    ]
  },
  {
    id: "amazon",
    label: "Amazon",
    hostMatch: (host) => AMAZON_HOST_REGEX.test(host),
    removeParams: [
      "tag",
      "linkCode",
      "linkId",
      "crid",
      "dib",
      "dib_tag",
      "qid",
      "sr",
      "sprefix",
      "ref_",
      "ref",
      /^pd_rd_/i,
      /^pf_rd_/i,
      "_encoding",
      "content-id",
      "hvadid",
      "hvdev",
      "hvlocphy",
      "hvnetw",
      "hvqmt",
      "hvrand",
      "hvtargid",
      "hydadcr",
      "mcid",
      "camp",
      "creative",
      "creativeASIN"
    ],
    cleanPath: (pathname) => {
      const cleaned = pathname.replace(/\/ref=[^/]*\/?$/i, "")
      if (cleaned !== pathname) {
        return {
          pathname: cleaned || "/",
          changed: true
        }
      }
      return { pathname, changed: false }
    }
  },
  {
    id: "shopee",
    label: "Shopee",
    hostMatch: (host) => SHOPEE_HOST_REGEX.test(host),
    removeParams: [
      "sp_atk",
      "xptdk",
      "uls_trackid",
      "mmp_pid",
      "smtt",
      /^af_/i,
      "pid",
      "c",
      "is_from_signup",
      "gads_t_sig",
      "publish_id",
      "extraParams"
    ]
  },
  {
    id: "lazada",
    label: "Lazada",
    hostMatch: (host) => LAZADA_HOST_REGEX.test(host),
    removeParams: [
      "spm",
      "scm",
      "pvid",
      "clickTrackInfo",
      "search",
      "freeshipping",
      "fs_ab",
      "fuse_fs",
      "bucket_id",
      "imp_id",
      "exlaz",
      "dsource",
      "laz_share_info",
      "laz_token",
      "sub_aff_id",
      /^sub_id\d*$/i,
      "trafficFrom"
    ]
  },
  {
    id: "tiki",
    label: "Tiki",
    hostMatch: (host) => isDomainOrSubdomain(host, "tiki.vn"),
    removeParams: ["itm_campaign", "itm_medium", "itm_source", "src"]
  },
  {
    id: "aliexpress",
    label: "AliExpress",
    hostMatch: (host) => ALIEXPRESS_HOST_REGEX.test(host),
    removeParams: [
      "spm",
      /^scm/i,
      "pvid",
      /^algo_/i,
      "pdp_npi",
      "pdp_ext_f",
      "curPageLogUid",
      "utparam-url",
      /^aff_/i,
      "terminal_id",
      "gatewayAdapt"
    ]
  },
  {
    id: "ebay",
    label: "eBay",
    hostMatch: (host) => EBAY_HOST_REGEX.test(host),
    removeParams: [
      "_trkparms",
      "_trksid",
      "amdata",
      "itmmeta",
      "itmprp",
      "mkcid",
      "mkevt",
      "mkrid",
      "campid",
      "toolid",
      "customid"
    ]
  },
  {
    id: "spotify",
    label: "Spotify",
    hostMatch: (host) => host === "open.spotify.com",
    removeParams: ["si", "nd", "dlsi", "context", "pt"]
  },
  {
    id: "bilibili",
    label: "Bilibili",
    hostMatch: (host) => isDomainOrSubdomain(host, "bilibili.com"),
    removeParams: [
      "spm_id_from",
      "vd_source",
      "from_spmid",
      /^share_/i,
      "bbid",
      "ts",
      "buvid",
      "is_story_h5",
      "mid",
      "up_id"
    ]
  },
  {
    id: "github",
    label: "GitHub",
    hostMatch: (host) => isDomainOrSubdomain(host, "github.com"),
    removeParams: ["ref_cta", "ref_loc", "ref_page", "email_source", "email_token"]
  }
]

const matchesParamRule = (key: string, matchers: readonly ParamMatcher[]): boolean => {
  const lowerKey = key.toLowerCase()
  return matchers.some((matcher) =>
    typeof matcher === "string"
      ? matcher.toLowerCase() === lowerKey
      : matcher.test(key)
  )
}

const findMatchingRules = (
  hostname: string,
  pathname: string
): UrlCleanerRule[] =>
  SITE_CLEANER_RULES.filter(
    (rule) =>
      rule.hostMatch(hostname) && (!rule.pathMatch || rule.pathMatch(pathname))
  )

const tryUnwrapRedirect = (
  parts: ParsedUrlParts,
  rules: readonly UrlCleanerRule[]
): { unwrappedParts: ParsedUrlParts; ruleLabel: string } | null => {
  for (const rule of rules) {
    if (!rule.unwrapRedirect) continue
    for (const paramName of rule.unwrapRedirect.paramNames) {
      const match = parts.queryParams.find(
        (param) => param.key.trim().toLowerCase() === paramName.toLowerCase()
      )
      if (!match?.value) continue
      const parsedTarget = parseUrlParts(match.value.trim())
      if (parsedTarget && isHttpScheme(parsedTarget.scheme) && parsedTarget.host) {
        return {
          unwrappedParts: parsedTarget,
          ruleLabel: rule.label
        }
      }
    }
  }
  return null
}

const createNoopResult = (parts: ParsedUrlParts): CleanUrlResult => ({
  canClean: false,
  cleanedParts: parts,
  removedParamCount: 0,
  removedParamNames: [],
  removedParamIndices: [],
  pathCleaned: false,
  unwrappedFrom: null,
  matchedRuleLabels: []
})

/**
 * Analyzes decomposed URL parts and computes a cleaned version along with
 * metadata describing which rules matched and what would be removed.
 * Only operates on http/https URLs with a host.
 */
export const analyzeCleanableUrl = (parts: ParsedUrlParts): CleanUrlResult => {
  const hostname = stripWww(parts.host)
  if (!isHttpScheme(parts.scheme) || !hostname) {
    return createNoopResult(parts)
  }

  const matchedRuleLabels: string[] = []
  const addRuleLabel = (label: string) => {
    if (!matchedRuleLabels.includes(label)) {
      matchedRuleLabels.push(label)
    }
  }

  const initialRules = findMatchingRules(hostname, parts.path)
  const unwrapped = tryUnwrapRedirect(parts, initialRules)

  const workingParts = unwrapped ? unwrapped.unwrappedParts : parts
  const workingHost = stripWww(workingParts.host)
  const workingRules = unwrapped
    ? findMatchingRules(workingHost, workingParts.path)
    : initialRules

  if (unwrapped) {
    addRuleLabel(unwrapped.ruleLabel)
  }

  // Path cleaning
  let nextPath = workingParts.path
  let pathCleaned = false
  for (const rule of workingRules) {
    if (!rule.cleanPath) continue
    const result = rule.cleanPath(nextPath)
    if (result.changed) {
      nextPath = result.pathname
      pathCleaned = true
      addRuleLabel(rule.label)
    }
  }

  // Query param cleaning (preserve blank draft rows)
  const keptParams: QueryParam[] = []
  const removedParamNames: string[] = []
  const removedParamIndices: number[] = []

  workingParts.queryParams.forEach((param, index) => {
    const trimmedKey = param.key.trim()
    if (!trimmedKey) {
      keptParams.push(param)
      return
    }

    let matchedLabel: string | null = null
    for (const rule of workingRules) {
      if (rule.removeParams && matchesParamRule(trimmedKey, rule.removeParams)) {
        matchedLabel = rule.label
        break
      }
    }

    if (!matchedLabel && matchesParamRule(trimmedKey, GLOBAL_TRACKING_PARAMS)) {
      matchedLabel = "Global"
    }

    if (matchedLabel) {
      removedParamNames.push(trimmedKey)
      removedParamIndices.push(index)
      addRuleLabel(matchedLabel)
    } else {
      keptParams.push(param)
    }
  })

  const removedParamCount = removedParamNames.length
  const canClean = removedParamCount > 0 || pathCleaned || unwrapped !== null

  if (!canClean) {
    return createNoopResult(parts)
  }

  return {
    canClean: true,
    cleanedParts: {
      ...workingParts,
      path: nextPath,
      queryParams: keptParams
    },
    removedParamCount,
    removedParamNames,
    removedParamIndices,
    pathCleaned,
    unwrappedFrom: unwrapped?.ruleLabel ?? null,
    matchedRuleLabels
  }
}
