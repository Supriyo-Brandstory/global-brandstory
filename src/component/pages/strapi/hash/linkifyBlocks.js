/**
 * Normalize rich-text content for HashRichText.
 * Does not inject URLs — links must come from Strapi.
 */
export function linkifyBlocks(content) {
  if (!content) return content;

  if (typeof content === "string") {
    const trimmed = content.trim();
    if (!trimmed) return content;
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        /* plain string */
      }
    }
    return [
      {
        type: "paragraph",
        children: [{ type: "text", text: content }],
      },
    ];
  }

  return content;
}
