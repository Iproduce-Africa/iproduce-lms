/**
 * Rich text content is stored as HTML so it can be reused in Expo via
 * @10play/tentap-editor (TipTap-based) without changing the data model.
 */

export const RICH_TEXT_CONTENT_FORMAT = "html" as const;

export function isRichTextEmpty(html: string) {
  const normalized = html
    .replace(/<p><br><\/p>/gi, "")
    .replace(/<p>\s*<\/p>/gi, "")
    .replace(/&nbsp;/gi, " ")
    .trim();

  return normalized === "" || normalized === "<p></p>";
}
