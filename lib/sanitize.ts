/**
 * Text sanitizing helpers that behave the same on the server and in the browser
 * (no DOM library needed, so they're safe in server components and avoid hydration mismatches).
 */

const ALLOWED_HTML_TAGS = ['p', 'br', 'strong', 'em', 'u', 'b', 'i'];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Removes any HTML tags and returns plain text.
 * Use for values rendered as React text (`{sanitize(x)}`) or attributes — React escapes those itself,
 * so the result must NOT be entity-encoded (that would show "&#x27;" instead of "'").
 */
export function sanitize(text: string | null | undefined): string {
  if (!text) return '';
  return String(text)
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]*>?/g, '')
    .trim();
}

/**
 * Returns HTML that is safe for `dangerouslySetInnerHTML`: everything is escaped, then only a small set
 * of simple formatting tags (without any attributes) is turned back into real tags.
 */
export function sanitizeHtml(text: string | null | undefined): string {
  if (!text) return '';
  const withoutDangerousBlocks = String(text).replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const tagPattern = new RegExp(`&lt;(\\/?)(${ALLOWED_HTML_TAGS.join('|')})(?:\\s[^&]*?)?\\s*(\\/?)&gt;`, 'gi');
  return escapeHtml(withoutDangerousBlocks).replace(tagPattern, (_match, closing: string, tag: string) =>
    tag.toLowerCase() === 'br' ? '<br>' : `<${closing}${tag.toLowerCase()}>`,
  );
}
