import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/metadata";

export const OG_SIZE = { width: 1200, height: 630 };

// Only formats the image renderer can draw; anything else would fail the whole preview.
async function loadPicture(url) {
  if (!url) return null;
  try {
    const response = await fetch(url, { next: { revalidate: 86400 } });
    if (!response.ok) return null;
    const bytes = await response.arrayBuffer();
    const [first, second] = new Uint8Array(bytes);
    const isJpeg = first === 0xff && second === 0xd8;
    const isPng = first === 0x89 && second === 0x50;
    return isJpeg || isPng ? bytes : null;
  } catch {
    return null;
  }
}

/** The picture shown when a page is shared: the poster beside the title. */
export async function renderPreviewImage({ title, details, picture }) {
  const poster = await loadPicture(picture);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: 64,
          background: "#000",
          color: "#fff",
        }}
      >
        {poster && (
          <img src={poster} alt="" width={335} height={502} style={{ borderRadius: 32, objectFit: "cover" }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 24 }}>
          <div
            style={{
              fontSize: title.length > 40 ? 56 : 76,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -2,
              // Cuts very long titles after four lines
              maxHeight: title.length > 40 ? 236 : 320,
              overflow: "hidden",
            }}
          >
            {title}
          </div>
          {details && <div style={{ fontSize: 32, color: "#c4b5fd" }}>{details}</div>}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24, fontSize: 36 }}>
            <div style={{ width: 40, height: 40, borderRadius: 40, background: "#7f22fe" }} />
            {SITE_NAME}
          </div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}
