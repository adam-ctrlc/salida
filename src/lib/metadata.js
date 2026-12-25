export const SITE_NAME = "Salida";

// Vercel sets this to the site's own address, so links in previews always point to it.
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const shorten = (text, max = 160) => {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
};

/**
 * Title, description and link preview for a page. The layout adds the site's name.
 * @param {boolean} [page.hasOwnImage]  The page's folder has its own opengraph-image.
 */
export function pageMetadata({ title, description, path, hasOwnImage = false }) {
  const text = description ? shorten(description) : undefined;
  return {
    title,
    description: text,
    alternates: { canonical: path },
    openGraph: { title, description: text, url: path, siteName: SITE_NAME, type: "website", ...(!hasOwnImage && { images: ["/opengraph-image"] }) },
  };
}
