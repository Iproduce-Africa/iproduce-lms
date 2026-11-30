/**
 * Helpers for turning the free-form URLs staff enter in the course builder
 * into something the learner player can actually render: playable video
 * (native file vs. embedded provider) and inline-readable documents.
 */

export type VideoEmbed =
  | { kind: "file"; src: string }
  | { kind: "iframe"; src: string; title: string };

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);

const LOOM_HOSTS = new Set(["loom.com", "www.loom.com"]);

const DIRECT_VIDEO_EXTENSIONS = [
  ".mp4",
  ".webm",
  ".ogg",
  ".ogv",
  ".mov",
  ".m4v",
];

function safeUrl(raw: string): URL | null {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url;
  } catch {
    return null;
  }
}

/** Extracts the 11-char YouTube video id from any of its URL shapes. */
function youtubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  if (host === "youtu.be" || host === "www.youtu.be") {
    return url.pathname.slice(1).split("/")[0] || null;
  }
  if (url.pathname === "/watch") {
    return url.searchParams.get("v");
  }
  const embedMatch = /^\/(?:embed|shorts|v|live)\/([^/?#]+)/.exec(url.pathname);
  return embedMatch?.[1] ?? null;
}

/**
 * Extracts the numeric Vimeo id (with optional privacy hash) from any Vimeo
 * URL shape: vimeo.com/ID, vimeo.com/ID/hash, player.vimeo.com/video/ID,
 * vimeo.com/channels/name/ID, vimeo.com/groups/name/videos/ID, …
 */
function vimeoEmbedPath(url: URL): string | null {
  const match = /\/(\d{6,})(?:\/(\w+))?\/?$/.exec(url.pathname);
  if (!match) return null;
  return match[2] ? `${match[1]}?h=${match[2]}` : match[1];
}

/**
 * Resolves a lesson's video URL to a playable form. Direct media files use the
 * native `<video>` element; YouTube and Vimeo links become player iframes.
 */
export function resolveVideoEmbed(raw: string): VideoEmbed | null {
  if (!raw?.trim()) return null;
  const url = safeUrl(raw);
  if (!url) return null;

  const host = url.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    const id = youtubeId(url);
    if (id) {
      return {
        kind: "iframe",
        src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
        title: "YouTube video player",
      };
    }
    // A YouTube URL we can't extract a video id from (playlist, channel, bare
    // /watch). YouTube blocks framing of non-embed pages, so show the poster
    // fallback instead of a blank iframe.
    return null;
  }

  if (VIMEO_HOSTS.has(host)) {
    const path = vimeoEmbedPath(url);
    if (path) {
      return {
        kind: "iframe",
        src: `https://player.vimeo.com/video/${path}`,
        title: "Vimeo video player",
      };
    }
    // Same as YouTube: vimeo.com pages without a video id can't be framed.
    return null;
  }

  if (LOOM_HOSTS.has(host)) {
    // Loom only allows framing of /embed/ URLs, not /share/ pages.
    const loomMatch = /^\/(?:share|embed)\/([a-zA-Z0-9]+)/.exec(url.pathname);
    if (loomMatch) {
      return {
        kind: "iframe",
        src: `https://www.loom.com/embed/${loomMatch[1]}`,
        title: "Loom video player",
      };
    }
    return null;
  }

  const pathname = url.pathname.toLowerCase();
  const isDirectFile = DIRECT_VIDEO_EXTENSIONS.some((ext) =>
    pathname.endsWith(ext),
  );
  if (isDirectFile) {
    return { kind: "file", src: raw.trim() };
  }

  // Unknown provider (Loom, Wistia, a bare embed link, etc.). An iframe is the
  // safest general-purpose renderer; a raw <video> would just fail on these.
  return { kind: "iframe", src: raw.trim(), title: "Video player" };
}

/** True when the URL points at a PDF (by extension, ignoring query/hash). */
export function isPdfUrl(raw: string): boolean {
  if (!raw?.trim()) return false;
  const url = safeUrl(raw);
  const pathname = (url?.pathname ?? raw).toLowerCase();
  return pathname.endsWith(".pdf");
}

/** A readable filename to show above the inline document viewer. */
export function documentFileName(raw: string, fallback: string): string {
  const url = safeUrl(raw);
  const pathname = url?.pathname ?? raw;
  const last = pathname.split("/").pop() ?? "";
  let name = last;
  try {
    name = decodeURIComponent(last);
  } catch {
    // Malformed percent-encoding — use the raw segment.
  }
  return name.trim() || fallback;
}
