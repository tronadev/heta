import { describe, expect, it } from "vitest"

import { analyzeCleanableUrl } from "./urlCleaner"
import { buildUrlFromParts, parseUrlParts } from "./urlEditorDomain"

const cleanRawUrl = (raw: string) => {
  const parts = parseUrlParts(raw)
  if (!parts) throw new Error(`Failed to parse test URL: ${raw}`)
  const result = analyzeCleanableUrl(parts)
  return {
    ...result,
    cleanedUrl: buildUrlFromParts(result.cleanedParts)
  }
}

describe("urlCleaner", () => {
  it("reports canClean=false for already clean URLs", () => {
    const cleanUrls = [
      "https://example.com/docs",
      "https://www.google.com/search?q=heta&tbm=isch&hl=vi",
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42&list=PL123",
      "https://github.com/user/repo?tab=repositories"
    ]

    for (const url of cleanUrls) {
      const result = cleanRawUrl(url)
      expect(result.canClean).toBe(false)
      expect(result.removedParamCount).toBe(0)
      expect(result.unwrappedFrom).toBeNull()
    }
  })

  it("ignores non-HTTP schemes", () => {
    const fileResult = cleanRawUrl("file:///tmp/page.html?utm_source=test")
    expect(fileResult.canClean).toBe(false)

    const chromeResult = cleanRawUrl("chrome://extensions/?utm_source=test")
    expect(chromeResult.canClean).toBe(false)
  })

  it("strips global tracking parameters on any website", () => {
    const result = cleanRawUrl(
      "https://blog.example.org/post?id=10&utm_source=newsletter&UTM_MEDIUM=email&fbclid=IwAR123&gclid=abc&_ga=1.2.3&srsltid=xyz"
    )

    expect(result.canClean).toBe(true)
    expect(result.removedParamCount).toBe(6)
    expect(result.cleanedUrl).toBe("https://blog.example.org/post?id=10")
    expect(result.matchedRuleLabels).toContain("Global")
  })

  it("cleans Google Search URLs while keeping functional params", () => {
    const result = cleanRawUrl(
      "https://www.google.com.vn/search?q=wxt+extension&sca_esv=123&ei=abc&ved=def&oq=wxt&gs_lcrp=xyz&sclient=gws-wiz&hl=vi&tbm=nws"
    )

    expect(result.canClean).toBe(true)
    expect(result.cleanedUrl).toBe(
      "https://www.google.com.vn/search?q=wxt+extension&hl=vi&tbm=nws"
    )
    expect(result.matchedRuleLabels).toContain("Google Search")
  })

  it("unwraps Google Redirect URLs and cleans destination tracking params", () => {
    const target = encodeURIComponent(
      "https://www.youtube.com/watch?v=abc123&si=share999&utm_source=google"
    )
    const result = cleanRawUrl(
      `https://www.google.com/url?sa=t&source=web&q=${target}&usg=AOvVaw`
    )

    expect(result.canClean).toBe(true)
    expect(result.unwrappedFrom).toBe("Google Redirect")
    expect(result.cleanedUrl).toBe("https://www.youtube.com/watch?v=abc123")
    expect(result.matchedRuleLabels).toEqual(
      expect.arrayContaining(["Google Redirect", "YouTube", "Global"])
    )
  })

  it("unwraps Facebook Redirect URLs", () => {
    const target = encodeURIComponent("https://example.com/article?fbclid=xyz")
    const result = cleanRawUrl(
      `https://l.facebook.com/l.php?u=${target}&h=AT123`
    )

    expect(result.canClean).toBe(true)
    expect(result.unwrappedFrom).toBe("Facebook Redirect")
    expect(result.cleanedUrl).toBe("https://example.com/article")
  })

  it("cleans YouTube, X/Twitter, Facebook, Instagram, TikTok, Reddit, and LinkedIn", () => {
    expect(
      cleanRawUrl(
        "https://www.youtube.com/watch?v=abc&t=12&si=xyz&pp=yg&feature=share"
      ).cleanedUrl
    ).toBe("https://www.youtube.com/watch?v=abc&t=12")

    expect(
      cleanRawUrl("https://x.com/user/status/123?s=20&t=abc").cleanedUrl
    ).toBe("https://x.com/user/status/123")

    expect(
      cleanRawUrl(
        "https://www.facebook.com/permalink.php?story_fbid=1&id=2&mibextid=Zxz&__cft__[0]=abc&__tn__=R"
      ).cleanedUrl
    ).toBe("https://www.facebook.com/permalink.php?story_fbid=1&id=2")

    expect(
      cleanRawUrl("https://www.instagram.com/p/abc123/?img_index=2&igsh=xyz")
        .cleanedUrl
    ).toBe("https://www.instagram.com/p/abc123/?img_index=2")

    expect(
      cleanRawUrl(
        "https://www.tiktok.com/@user/video/123?is_from_webapp=1&sender_device=pc&_r=1"
      ).cleanedUrl
    ).toBe("https://www.tiktok.com/@user/video/123")

    expect(
      cleanRawUrl(
        "https://www.reddit.com/r/reactjs/comments/abc/title/?share_id=1&rdt=2&sort=top"
      ).cleanedUrl
    ).toBe("https://www.reddit.com/r/reactjs/comments/abc/title/?sort=top")

    expect(
      cleanRawUrl(
        "https://www.linkedin.com/jobs/view/123?trk=public&trackingId=abc&currentJobId=123"
      ).cleanedUrl
    ).toBe("https://www.linkedin.com/jobs/view/123?currentJobId=123")
  })

  it("cleans Amazon params and trailing /ref=... path segment", () => {
    const result = cleanRawUrl(
      "https://www.amazon.com/dp/B08N5WRWNW/ref=sr_1_1?tag=aff-20&crid=123&qid=456&pd_rd_w=abc&th=1"
    )

    expect(result.canClean).toBe(true)
    expect(result.pathCleaned).toBe(true)
    expect(result.cleanedUrl).toBe("https://www.amazon.com/dp/B08N5WRWNW?th=1")
  })

  it("cleans e-commerce and media sites (Shopee, Lazada, Tiki, AliExpress, eBay, Spotify, Bilibili, GitHub)", () => {
    expect(
      cleanRawUrl(
        "https://shopee.vn/product-i.1.2?sp_atk=abc&xptdk=def&extraParams=1"
      ).cleanedUrl
    ).toBe("https://shopee.vn/product-i.1.2")

    expect(
      cleanRawUrl(
        "https://www.lazada.vn/products/item-i123.html?spm=a2o4n&scm=1007&pvid=999"
      ).cleanedUrl
    ).toBe("https://www.lazada.vn/products/item-i123.html")

    expect(
      cleanRawUrl(
        "https://tiki.vn/item-p123.html?spid=456&itm_campaign=abc&itm_source=home"
      ).cleanedUrl
    ).toBe("https://tiki.vn/item-p123.html?spid=456")

    expect(
      cleanRawUrl(
        "https://www.aliexpress.com/item/123.html?spm=a2g0o&algo_pvid=abc&pdp_npi=xyz"
      ).cleanedUrl
    ).toBe("https://www.aliexpress.com/item/123.html")

    expect(
      cleanRawUrl(
        "https://www.ebay.com/itm/123?_trkparms=abc&_trksid=def&var=99"
      ).cleanedUrl
    ).toBe("https://www.ebay.com/itm/123?var=99")

    expect(
      cleanRawUrl("https://open.spotify.com/track/abc?si=12345&nd=1").cleanedUrl
    ).toBe("https://open.spotify.com/track/abc")

    expect(
      cleanRawUrl(
        "https://www.bilibili.com/video/BV1xx?p=2&spm_id_from=333&vd_source=abc"
      ).cleanedUrl
    ).toBe("https://www.bilibili.com/video/BV1xx?p=2")

    expect(
      cleanRawUrl(
        "https://github.com/org/repo?ref_cta=Sign+up&email_token=secret&tab=readme"
      ).cleanedUrl
    ).toBe("https://github.com/org/repo?tab=readme")
  })

  it("preserves blank draft query parameter rows", () => {
    const result = analyzeCleanableUrl({
      scheme: "https",
      host: "example.com",
      port: "",
      path: "/",
      queryParams: [
        { key: "utm_source", value: "twitter" },
        { key: "", value: "" },
        { key: "page", value: "2" }
      ],
      fragment: ""
    })

    expect(result.canClean).toBe(true)
    expect(result.removedParamIndices).toEqual([0])
    expect(result.cleanedParts.queryParams).toEqual([
      { key: "", value: "" },
      { key: "page", value: "2" }
    ])
  })
})
