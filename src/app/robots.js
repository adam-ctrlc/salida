import { SITE_URL } from "@/lib/metadata";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Character pages use up AniList's request limit when crawled
      disallow: ["/api/", "/characters/", "/voice-actors/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
