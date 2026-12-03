function unwrapCellParagraphs(html) {
  return String(html).replace(
    /<(td|th)([^>]*)>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/\1>/gi,
    "<$1$2>$3</$1>"
  );
}

function promoteHeaderRow(tableHtml) {
  // Already has proper header cells.
  if (/<th[\s>]/i.test(tableHtml) || /<thead[\s>]/i.test(tableHtml)) {
    return tableHtml;
  }

  const match = tableHtml.match(
    /^(<table\b[^>]*>)\s*(?:<tbody\b[^>]*>\s*)?(<tr\b[^>]*>[\s\S]*?<\/tr>)([\s\S]*)<\/table>$/i
  );
  if (!match) return tableHtml;

  const [, tableOpen, firstRow, rest] = match;
  const cells = [...firstRow.matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/gi)];
  if (!cells.length) return tableHtml;

  // Treat first row as header when most cells are bold labels.
  const boldCount = cells.filter(([, , inner]) =>
    /<(strong|b)[\s>]/i.test(inner)
  ).length;
  if (boldCount < Math.ceil(cells.length / 2)) return tableHtml;

  const ths = cells
    .map(
      ([, attrs, inner]) =>
        `<th${attrs}>${inner.replace(/<\/?(strong|b)>/gi, "")}</th>`
    )
    .join("");

  const bodyRows = rest.replace(/^\s*<\/tbody>/i, "").replace(/<\/tbody>\s*$/i, "");
  return `${tableOpen}<thead><tr>${ths}</tr></thead><tbody>${bodyRows}</tbody></table>`;
}

function normalizeTables(html) {
  let out = String(html);

  // Drop TinyMCE/CKEditor table helper classes.
  out = out.replace(/\sclass="(?:mce-item-table|ck-table-resized)[^"]*"/gi, "");

  // Normalize each table: unwrap cell <p>, promote bold first row to <th>.
  out = out.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (table) => {
    let next = unwrapCellParagraphs(table);
    next = promoteHeaderRow(next);
    return `<div class="blog-html-table">${next}</div>`;
  });

  // Flatten figure.table wrappers that only hold our table wrap.
  out = out.replace(
    /<figure[^>]*class="[^"]*\btable\b[^"]*"[^>]*>\s*(<div class="blog-html-table">[\s\S]*?<\/div>)\s*<\/figure>/gi,
    "$1"
  );

  return out;
}

/** Normalize CKEditor / Google Docs HTML for the dark blog theme. */
export function normalizeBlogHtml(html = "") {
  let out = String(html);

  // Drop paste/editor inline styles and empty class noise.
  out = out.replace(/\sstyle="[^"]*"/gi, "");
  out = out.replace(/\sstyle='[^']*'/gi, "");
  out = out.replace(/\sdir="[^"]*"/gi, "");
  out = out.replace(/\sclass="ck[^"]*"/gi, "");
  out = out.replace(/<(span)(\s[^>]*)?>/gi, "");
  out = out.replace(/<\/span>/gi, "");

  // Collapse leftover empty tags from span stripping.
  out = out.replace(/<([a-z0-9]+)(\s[^>]*)?>\s*<\/\1>/gi, "");

  out = normalizeTables(out);

  // Add TOC-friendly ids to h2s.
  out = out.replace(/<h2([^>]*)>(.*?)<\/h2>/gi, (_, attrs, inner) => {
    const text = String(inner).replace(/<[^>]+>/g, "").trim();
    const id = text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]/g, "");
    if (/id\s*=/.test(attrs)) return `<h2${attrs}>${inner}</h2>`;
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  // Open external links in a new tab.
  out = out.replace(
    /<a(?![^>]*\btarget=)([^>]*\bhref="https?:\/\/[^"]*")/gi,
    '<a target="_blank" rel="noopener noreferrer"$1'
  );

  return out;
}
