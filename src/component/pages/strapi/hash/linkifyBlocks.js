const MANHATTAN_SERVICES_URL =
  "https://brandstory-seo-cities.accessbrandstory.chatgpt.site/";

const PHRASE_LINKS = [
  {
    pattern: /Manhattan SEO services/gi,
    url: MANHATTAN_SERVICES_URL,
  },
];

function textNode(text, base = {}) {
  return { ...base, type: "text", text: text ?? "" };
}

function linkNode(url, label, base = {}) {
  return {
    type: "link",
    url,
    children: [textNode(label, base)],
  };
}

/** Split a plain text string on known phrases into text + link nodes. */
function linkifyPlainText(text, base = {}) {
  const source = String(text ?? "");
  if (!source) return [textNode("", base)];

  const explore = source.match(
    /^(Explore our\s+)(.+?)(\s+for the full approach\.?)$/i
  );
  if (explore) {
    return [
      textNode(explore[1], base),
      linkNode(MANHATTAN_SERVICES_URL, explore[2], base),
      textNode(explore[3], base),
    ];
  }

  const nodes = [];
  let remaining = source;

  while (remaining) {
    let earliest = null;
    let earliestRe = null;

    for (const item of PHRASE_LINKS) {
      const re = new RegExp(item.pattern.source, item.pattern.flags);
      const match = re.exec(remaining);
      if (!match) continue;
      if (!earliest || match.index < earliest.index) {
        earliest = match;
        earliestRe = item;
      }
    }

    if (!earliest || !earliestRe) {
      nodes.push(textNode(remaining, base));
      break;
    }

    if (earliest.index > 0) {
      nodes.push(textNode(remaining.slice(0, earliest.index), base));
    }
    nodes.push(linkNode(earliestRe.url, earliest[0], base));
    remaining = remaining.slice(earliest.index + earliest[0].length);
  }

  return nodes.length ? nodes : [textNode("", base)];
}

function childHasLink(children) {
  return (
    Array.isArray(children) &&
    children.some(
      (child) =>
        child?.type === "link" ||
        (Array.isArray(child?.children) && childHasLink(child.children))
    )
  );
}

function linkifyChildren(children) {
  if (!Array.isArray(children) || !children.length) return children;
  if (childHasLink(children)) return children;

  return children.flatMap((child) => {
    if (!child || typeof child !== "object") {
      return linkifyPlainText(String(child ?? ""));
    }
    if (child.type === "link") return [child];
    if (child.type === "text" || child.text != null) {
      const { type: _type, text, ...rest } = child;
      return linkifyPlainText(text ?? "", rest);
    }
    if (Array.isArray(child.children)) {
      return [{ ...child, children: linkifyChildren(child.children) }];
    }
    return [child];
  });
}

/** Ensure legacy borough phrases become real Strapi link nodes. */
export function linkifyBlocks(content) {
  if (!content) return content;

  if (typeof content === "string") {
    const trimmed = content.trim();
    if (!trimmed) return content;
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return linkifyBlocks(parsed);
      } catch {
        /* plain */
      }
    }
    return [
      {
        type: "paragraph",
        children: linkifyPlainText(content),
      },
    ];
  }

  if (!Array.isArray(content)) return content;

  return content.map((block) => {
    if (!block || typeof block !== "object") return block;
    if (!Array.isArray(block.children)) return block;
    return { ...block, children: linkifyChildren(block.children) };
  });
}

export { MANHATTAN_SERVICES_URL };
