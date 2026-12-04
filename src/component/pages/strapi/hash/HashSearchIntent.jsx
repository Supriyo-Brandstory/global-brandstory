"use client";

import styles from "@/style/common/hashSearchIntent.module.css";
import HashRichText from "./HashRichText";

function formatNumber(value, index) {
  if (value != null && String(value).trim() !== "") {
    const raw = String(value).trim();
    if (/^\d+$/.test(raw)) return raw.padStart(2, "0");
    return raw;
  }
  return String(index + 1).padStart(2, "0");
}

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashSearchIntent({ data }) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() || null;

  if (!data?.eyebrow && !heading && !data?.intro && !items.length) return null;

  return (
    <section className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.lead}>
          {data?.eyebrow ? (
            <div className={styles.eyebrow}>{data.eyebrow}</div>
          ) : null}
          {heading ? <h2 className={styles.title}>{heading}</h2> : null}
          <HashRichText
            content={data?.intro}
            className={styles.intro}
            linkClassName={styles.richLink}
          />
        </div>

        {items.length > 0 ? (
          <div className={styles.list}>
            {items.map((item, index) => (
              <article key={item?.id || index} className={styles.line}>
                <div className={styles.num}>
                  {formatNumber(item?.number, index)}
                </div>
                {item?.title ? (
                  <h3 className={styles.lineTitle}>{item.title}</h3>
                ) : (
                  <h3 className={styles.lineTitle}>&nbsp;</h3>
                )}
                {hasRichContent(item?.description) ? (
                  <HashRichText
                    content={item.description}
                    className={styles.lineDesc}
                    linkClassName={styles.richLink}
                  />
                ) : null}
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
