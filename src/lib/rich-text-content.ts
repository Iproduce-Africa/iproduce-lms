/**
 * Shared prose styles for staff-authored TipTap HTML (lesson content,
 * quiz instructions, etc.). Both the editor surface and the read-only
 * renderer use this list so authoring and learner views stay identical.
 *
 * Tables are spaced/scrolled through `.tableWrapper`: TipTap's node view
 * creates that element while editing, and `normalizeRichTextHtml` adds it
 * when rendering stored HTML. Only the table scrolls sideways — never the
 * whole lesson body.
 */
export const richTextContentClassName = [
  // break-words + the per-element scroll boxes below keep long URLs, code and
  // tables inside the card instead of scrolling the whole lesson body.
  "max-w-none break-words text-sm leading-relaxed text-on-surface-variant lg:text-base",
  "[&_p]:mb-3 [&_p:last-child]:mb-0",
  "[&_a]:text-primary [&_a]:underline",
  "[&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5",
  "[&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5",
  "[&_li]:my-1",
  "[&_strong]:font-semibold [&_strong]:text-on-surface",
  "[&_em]:italic",
  "[&_u]:underline",
  "[&_h1]:mb-2 [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:text-on-surface",
  "[&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-on-surface lg:[&_h2]:text-lg",
  "[&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:font-semibold [&_h3]:text-on-surface",
  "[&_img]:my-4 [&_img]:mx-auto [&_img]:block [&_img]:max-h-[28rem] [&_img]:h-auto [&_img]:w-auto [&_img]:max-w-full [&_img]:rounded-xl [&_img]:object-contain",
  "[&_.tableWrapper]:my-4 [&_.tableWrapper]:max-w-full [&_.tableWrapper]:overflow-x-auto [&_.tableWrapper]:overscroll-x-contain",
  // Spacing lives on the wrapper so it survives the horizontal scroll box.
  "[&_table]:my-0 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_table]:text-on-surface",
  // Cell minimums keep columns readable on phones; the wrapper scrolls instead.
  "[&_th]:min-w-[7.5rem] [&_th]:border [&_th]:border-card-border [&_th]:bg-surface-container-low [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:align-top [&_th]:font-semibold [&_th]:text-on-surface",
  "[&_td]:min-w-[7.5rem] [&_td]:border [&_td]:border-card-border [&_td]:px-3 [&_td]:py-2 [&_td]:align-top",
  "[&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-outline-variant [&_blockquote]:pl-4 [&_blockquote]:italic",
  "[&_hr]:my-4 [&_hr]:border-card-border",
  "[&_code]:rounded [&_code]:bg-surface-container [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em]",
  "[&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-surface-container-low [&_pre]:p-3 [&_pre]:text-sm",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0",
].join(" ");

/** Nodes that carry meaning without contributing any text. */
const visibleVoidNodePattern = /<(img|table|hr|video|audio)\b/i;

/** True when TipTap HTML has no visible content. */
export function isEmptyRichTextHtml(html: string | null | undefined) {
  if (!html) return true;
  const trimmed = html.trim();
  if (!trimmed) return true;
  // An image- or table-only lesson has no text but is definitely not empty.
  if (visibleVoidNodePattern.test(trimmed)) return false;
  // TipTap empty doc is often <p></p> / <p><br></p>
  const withoutTags = trimmed
    .replace(/<br\s*\/?>/gi, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/<[^>]+>/g, "")
    .trim();
  return withoutTags.length === 0;
}

const scriptOrStyleBlockPattern =
  /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;

/** Matches one tag with its attributes, keeping quoted values intact. */
const tagPattern =
  /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)\/?>/g;

const eventHandlerAttrPattern =
  /\son[a-zA-Z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/g;

const unsafeUrlAttrPattern =
  /\s(href|src|srcset|xlink:href)\s*=\s*(?:"\s*(?:javascript|vbscript|data):[^"]*"|'\s*(?:javascript|vbscript|data):[^']*'|(?:javascript|vbscript|data):[^\s>]+)/gi;

/** Tags the TipTap schema never emits and that we refuse to render. */
const disallowedTags = new Set([
  "base",
  "embed",
  "form",
  "iframe",
  "input",
  "link",
  "meta",
  "object",
  "script",
  "style",
  "svg",
  "textarea",
]);

/**
 * Hosts `next.config.ts` lists in `images.remotePatterns`. Only these can go
 * through the built-in optimizer — anything else would 400.
 */
const supabaseImageHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
})();

/** Subset of Next's default `deviceSizes`; other widths are rejected. */
const imageWidths = [828, 1200, 1920];
const imageQuality = 75;
const imageSizes =
  "(min-width: 1280px) 720px, (min-width: 768px) 60vw, 100vw";

function isOptimizableImage(src: string) {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (url.hostname === "res.cloudinary.com") return true;
  return (
    url.hostname === supabaseImageHost &&
    url.pathname.startsWith("/storage/v1/object/public/")
  );
}

/** `&amp;` because this string is parsed as HTML before it becomes a URL. */
function optimizedImageUrl(src: string, width: number) {
  return `/_next/image?url=${encodeURIComponent(src)}&amp;w=${width}&amp;q=${imageQuality}`;
}

function attributeValue(attrs: string, name: string) {
  const match = new RegExp(
    `\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i",
  ).exec(attrs);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? "";
}

function hasAttribute(attrs: string, name: string) {
  return new RegExp(`\\s${name}\\s*=`, "i").test(attrs);
}

function setAttribute(attrs: string, name: string, value: string) {
  const pattern = new RegExp(
    `\\s${name}\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s>]+)`,
    "i",
  );
  const next = ` ${name}="${value}"`;
  return pattern.test(attrs) ? attrs.replace(pattern, next) : attrs + next;
}

/**
 * Points an uploaded image at the Next optimizer so learners get a resized
 * WebP/AVIF instead of the full-size original, and records the largest
 * variant for the zoom overlay.
 */
function optimizeImageAttrs(attrs: string) {
  const src = attributeValue(attrs, "src");
  if (!src || !isOptimizableImage(src)) return attrs;

  const srcSet = imageWidths
    .map((width) => `${optimizedImageUrl(src, width)} ${width}w`)
    .join(", ");

  let next = setAttribute(attrs, "src", optimizedImageUrl(src, imageWidths[1]));
  next = setAttribute(next, "srcset", srcSet);
  next = setAttribute(next, "sizes", imageSizes);
  return setAttribute(
    next,
    "data-zoom-src",
    optimizedImageUrl(src, imageWidths[imageWidths.length - 1]),
  );
}

/**
 * Prepares stored TipTap HTML for rendering:
 *
 * - wraps tables in the scroll container the styles expect;
 * - lazy-loads images and gives them an `alt` so screen readers skip
 *   decorative ones instead of reading the storage URL;
 * - opens external links in a new tab so learners don't lose the player;
 * - drops script/style blocks, inline event handlers and `javascript:` URLs.
 *
 * The last point is defence in depth for content that only staff can author —
 * it is not a general-purpose sanitiser. If untrusted authors ever get access,
 * sanitise server-side with a real parser (DOMPurify/sanitize-html) instead.
 */
export function normalizeRichTextHtml(html: string | null | undefined) {
  if (!html) return "";

  const withoutBlocks = html.replace(scriptOrStyleBlockPattern, "");

  const cleaned = withoutBlocks.replace(
    tagPattern,
    (match, closing: string, rawName: string, rawAttrs: string) => {
      const name = rawName.toLowerCase();
      if (disallowedTags.has(name)) return "";
      if (closing) return match;

      let attrs = rawAttrs
        // Drop a trailing "/" from XHTML-style void tags before appending.
        .replace(/\/\s*$/, "")
        .replace(eventHandlerAttrPattern, "")
        .replace(unsafeUrlAttrPattern, "");

      if (name === "img") {
        if (!hasAttribute(attrs, "alt")) attrs += ' alt=""';
        if (!hasAttribute(attrs, "loading")) attrs += ' loading="lazy"';
        if (!hasAttribute(attrs, "decoding")) attrs += ' decoding="async"';
        // Focusable so the zoom overlay in RichTextContent is reachable
        // without a pointer.
        if (!hasAttribute(attrs, "tabindex")) attrs += ' tabindex="0"';
        attrs = optimizeImageAttrs(attrs);
      }

      if (name === "a") {
        const href = attributeValue(attrs, "href") ?? "";
        // Only outbound links; in-app links should keep client navigation.
        if (/^https?:\/\//i.test(href) && !hasAttribute(attrs, "target")) {
          attrs += ' target="_blank" rel="noopener noreferrer"';
        }
      }

      return `<${name}${attrs}>`;
    },
  );

  return wrapTables(cleaned);
}

/**
 * Wraps top-level tables in `.tableWrapper` unless the HTML already has one
 * (TipTap can emit it), so the scroll styles apply exactly once.
 */
function wrapTables(html: string) {
  if (!html.includes("<table")) return html;

  const boundaries = /<table\b[^>]*>|<\/table\s*>/gi;
  const wrapperBefore = /class="[^"]*\btableWrapper\b[^"]*"[^>]*>\s*$/;
  let result = "";
  let lastIndex = 0;
  let depth = 0;
  let wrapped = false;
  let match: RegExpExecArray | null;

  while ((match = boundaries.exec(html))) {
    result += html.slice(lastIndex, match.index);
    lastIndex = match.index + match[0].length;

    if (match[0][1] !== "/") {
      if (depth === 0) {
        wrapped = !wrapperBefore.test(result);
        if (wrapped) result += '<div class="tableWrapper">';
      }
      depth += 1;
      result += match[0];
      continue;
    }

    result += match[0];
    if (depth === 0) continue;
    depth -= 1;
    if (depth === 0 && wrapped) result += "</div>";
  }

  return result + html.slice(lastIndex);
}
