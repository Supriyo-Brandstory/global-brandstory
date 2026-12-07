"use client";

import styles from "@/style/common/hashFaq.module.css";
import HashRichText from "./HashRichText";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashFaq({ data }) {
  const items = (Array.isArray(data?.items) ? data.items : []).filter(
    (item) => item?.question || hasRichContent(item?.answer)
  );

  const eyebrow = data?.eyebrow || "";
  const heading = [data?.title, data?.orangeText].filter(Boolean).join(" ").trim();

  if (!eyebrow && !heading && !hasRichContent(data?.intro) && !items.length) {
    return null;
  }

  return (
    <section className={styles.section} id="faq" aria-label={eyebrow || "FAQ"}>
      <div className={styles.layout}>
        <div className={styles.lead}>
          {eyebrow ? <div className={styles.eyebrow}>{eyebrow}</div> : null}
          {heading ? <h2 className={styles.title}>{heading}</h2> : null}
          <HashRichText
            content={data?.intro}
            className={styles.intro}
            linkClassName={styles.richLink}
          />
        </div>

        <div className={styles.list}>
          {items.map((item, index) => (
            <details
              key={item?.id || index}
              className={styles.item}
              open={index === 0 || undefined}
            >
              {item?.question ? (
                <summary className={styles.question}>{item.question}</summary>
              ) : null}
              <HashRichText
                content={item?.answer}
                className={styles.answer}
                linkClassName={styles.richLink}
              />
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
