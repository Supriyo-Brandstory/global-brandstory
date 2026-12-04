"use client";

import { BlocksRenderer } from "@strapi/blocks-react-renderer";
import richStyles from "@/style/common/hashRichText.module.css";

function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

const INLINE_TAG_RE =
  /<(strong|b|em|i|u)>([\s\S]*?)<\/\1>|<\/?(strong|b|em|i|u)>/gi;

/** Turn literal <strong>/<em> in plain text into Strapi text modifiers. */
function expandInlineHtml(text, base = {}) {
  const source = text ?? "";
  if (!/<\/?(?:strong|b|em|i|u)\b/i.test(source)) {
    return [{ ...base, type: "text", text: source }];
  }

  const nodes = [];
  let last = 0;
  const re = new RegExp(INLINE_TAG_RE.source, INLINE_TAG_RE.flags);
  let match;

  while ((match = re.exec(source)) !== null) {
    if (match.index > last) {
      nodes.push({
        ...base,
        type: "text",
        text: source.slice(last, match.index),
      });
    }

    if (match[1] && match[2] != null) {
      const tag = match[1].toLowerCase();
      const mods = { ...base };
      if (tag === "strong" || tag === "b") mods.bold = true;
      if (tag === "em" || tag === "i") mods.italic = true;
      if (tag === "u") mods.underline = true;
      nodes.push(...expandInlineHtml(match[2], mods));
    }

    last = match.index + match[0].length;
  }

  if (last < source.length) {
    nodes.push({ ...base, type: "text", text: source.slice(last) });
  }

  return nodes.length ? nodes : [{ ...base, type: "text", text: "" }];
}

function normalizeTextChild(child) {
  if (!child || typeof child !== "object") {
    return expandInlineHtml(String(child ?? ""));
  }
  if (child.type === "text" || child.text != null) {
    const { type: _type, text, ...rest } = child;
    return expandInlineHtml(text ?? "", rest);
  }
  if (child.type === "link") {
    const linkChildren = Array.isArray(child.children)
      ? child.children.flatMap((linkChild) => normalizeTextChild(linkChild))
      : [{ type: "text", text: "" }];
    return [{ ...child, children: linkChildren }];
  }
  return [child];
}

function normalizeBlocks(content) {
  if (!content) return null;

  if (typeof content === "string") {
    const trimmed = content.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return normalizeBlocks(parsed);
      } catch {
        /* plain text */
      }
    }
    if (looksLikeHtml(trimmed)) {
      return null; // handled by string short-circuit in component
    }
    return [
      {
        type: "paragraph",
        children: expandInlineHtml(content),
      },
    ];
  }

  if (!Array.isArray(content) || content.length === 0) return null;

  return content.map((block) => {
    if (!block || typeof block !== "object") {
      return {
        type: "paragraph",
        children: expandInlineHtml(String(block ?? "")),
      };
    }

    const children = Array.isArray(block.children)
      ? block.children.flatMap((child) => normalizeTextChild(child))
      : [{ type: "text", text: "" }];

    return { ...block, children };
  });
}

function looksLikeHtml(value) {
  return typeof value === "string" && /<\/?[a-z][\s\S]*>/i.test(value);
}

/** Safe Strapi blocks renderer — links go in blocks.link (not modifiers). */
export default function HashRichText({ content, className, linkClassName }) {
  const rootClass = cx(richStyles.root, className);

  if (typeof content === "string") {
    const trimmed = content.trim();
    if (!trimmed) return null;
    if (!trimmed.startsWith("[")) {
      if (looksLikeHtml(trimmed)) {
        return (
          <div
            className={rootClass}
            dangerouslySetInnerHTML={{ __html: content }}
          />
        );
      }
      return <p className={className}>{content}</p>;
    }
  }

  const blocks = normalizeBlocks(content);
  if (!blocks) return null;

  const inheritType = {
    fontSize: "inherit",
    lineHeight: "inherit",
    fontFamily: "inherit",
    fontWeight: "inherit",
    letterSpacing: "inherit",
    color: "inherit",
  };

  return (
    <div className={rootClass}>
      <BlocksRenderer
        content={blocks}
        blocks={{
          paragraph: ({ children }) => <p style={inheritType}>{children}</p>,
          list: ({ children, format }) =>
            format === "ordered" ? (
              <ol style={{ margin: "0 0 0.75em", paddingLeft: "1.25em" }}>
                {children}
              </ol>
            ) : (
              <ul style={{ margin: "0 0 0.75em", paddingLeft: "1.25em" }}>
                {children}
              </ul>
            ),
          "list-item": ({ children }) => (
            <li style={{ ...inheritType, margin: 0 }}>{children}</li>
          ),
          link: ({ children, url }) => {
            const href = url || "#";
            const isExternal = /^https?:\/\//i.test(href);
            return (
              <a
                href={href}
                className={linkClassName}
                {...(isExternal
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {children}
              </a>
            );
          },
        }}
      />
    </div>
  );
}
