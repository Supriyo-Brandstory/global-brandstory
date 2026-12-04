"use client";

import styles from "@/style/common/hashSeoGaps.module.css";
import HashRichText from "./HashRichText";

function formatNumber(value, index) {
  if (value != null && String(value).trim() !== "") {
    const raw = String(value).trim();
    if (/^\d+$/.test(raw)) return raw.padStart(2, "0");
    return raw;
  }
  return String(index + 1).padStart(2, "0");
}

export default function HashSeoGaps({ data }) {
  const cards = Array.isArray(data?.cards) ? data.cards : [];
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() || null;

  if (!data?.eyebrow && !heading && !data?.intro && !cards.length) return null;

  return (
    <section className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.lead}>
          {data?.eyebrow ? (
            <p className={styles.eyebrow}>{data.eyebrow}</p>
          ) : null}
          {heading ? <h2 className={styles.title}>{heading}</h2> : null}
          <HashRichText
            content={data?.intro}
            className={styles.intro}
            linkClassName={styles.introLink}
          />
        </div>

        {cards.length > 0 ? (
          <div className={styles.list}>
            {cards.map((card, index) => (
              <article key={card?.id || index} className={styles.line}>
                <div className={styles.num}>
                  {formatNumber(card?.number, index)}
                </div>
                {card?.title ? (
                  <h3 className={styles.lineTitle}>{card.title}</h3>
                ) : (
                  <h3 className={styles.lineTitle}>&nbsp;</h3>
                )}
                {card?.description ? (
                  <HashRichText
                    content={card.description}
                    className={styles.lineDesc}
                    linkClassName={styles.introLink}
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
