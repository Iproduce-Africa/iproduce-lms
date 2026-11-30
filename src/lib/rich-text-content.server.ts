import "server-only";

import sanitizeHtml from "sanitize-html";

/**
 * Allowlist mirroring what the course builder's TipTap schema can produce.
 * Anything else in a stored lesson body did not come from the editor.
 */
const options: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "hr",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "code",
    "pre",
    "blockquote",
    "h1",
    "h2",
    "h3",
    "ul",
    "ol",
    "li",
    "a",
    "img",
    "div",
    "span",
    "table",
    "colgroup",
    "col",
    "thead",
    "tbody",
    "tfoot",
    "tr",
    "th",
    "td",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    ol: ["type", "start", "style"],
    ul: ["style"],
    li: ["style"],
    th: ["colspan", "rowspan", "colwidth", "style"],
    td: ["colspan", "rowspan", "colwidth", "style"],
    col: ["style", "width"],
    table: ["style"],
    div: ["class"],
    p: ["style"],
  },
  // Storage/CDN URLs only; `javascript:` and friends never survive.
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesAppliedToAttributes: ["href", "src"],
  // The editor only sets list-style-type, table widths and text alignment.
  allowedStyles: {
    "*": {
      "list-style-type": [/^[a-z-]+$/],
      "text-align": [/^(left|right|center|justify)$/],
      width: [/^\d+(\.\d+)?(px|%|em|rem)$/],
      "min-width": [/^\d+(\.\d+)?(px|%|em|rem)$/],
    },
  },
  allowedClasses: { div: ["tableWrapper"] },
  disallowedTagsMode: "discard",
};

/**
 * Strips anything the editor could not have produced from stored lesson HTML.
 *
 * Courses are saved straight from the browser with the Supabase client (see
 * `saveCourseToSupabase`), so the database trusts whatever a staff session
 * sends — a compromised or malicious staff account could store markup that
 * runs in every learner's browser. Render paths must pass lesson HTML through
 * here on the server before it reaches `dangerouslySetInnerHTML`.
 */
export function sanitizeRichTextHtml(html: string | null | undefined) {
  if (!html) return "";
  return sanitizeHtml(html, options);
}
