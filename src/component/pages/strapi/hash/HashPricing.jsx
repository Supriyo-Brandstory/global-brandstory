"use client";

import { HashLink } from "./shared";
import styles from "@/style/common/hashPricing.module.css";
import HashRichText from "./HashRichText";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashPricing({ data }) {
  const factors = Array.isArray(data?.factors) ? data.factors : [];
  const heading = [data?.title, data?.orangeText].filter(Boolean).join(" ").trim();
  const eyebrow = data?.eyebrow || "";
  const intro = hasRichContent(data?.intro) ? data.intro : null;
  const buttonLabel = data?.buttonLabel || "";
  const buttonUrl = data?.buttonUrl || "";

  if (!eyebrow && !heading && !intro && !factors.length && !hasRichContent(data?.note)) {
    return null;
  }

  return (
    <section className={styles.section} id="pricing">
      <div className={styles.wrap}>
        <div className={styles.header}>
          <div className={styles.copy}>
            {eyebrow ? <div className={styles.eyebrow}>{eyebrow}</div> : null}
            {heading ? <h2 className={styles.title}>{heading}</h2> : null}
            <HashRichText
              content={intro}
              className={styles.intro}
              linkClassName={styles.richLink}
            />
          </div>
          {buttonLabel && buttonUrl ? (
            <HashLink href={buttonUrl} className={styles.btn}>
              {buttonLabel}
              <span aria-hidden="true">→</span>
            </HashLink>
          ) : null}
        </div>

        {factors.length > 0 ? (
          <div className={styles.factors}>
            {factors.map((factor, index) => (
              <article key={factor?.id || index} className={styles.factor}>
                {factor?.title ? (
                  <h3 className={styles.factorTitle}>{factor.title}</h3>
                ) : null}
                <HashRichText
                  content={factor?.description}
                  className={styles.factorDesc}
                  linkClassName={styles.richLink}
                />
              </article>
            ))}
          </div>
        ) : null}

        <HashRichText
          content={data?.note}
          className={styles.note}
          linkClassName={styles.richLink}
        />
      </div>
    </section>
  );
}
