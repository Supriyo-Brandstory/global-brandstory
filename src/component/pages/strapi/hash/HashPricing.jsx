"use client";

import { HashLink } from "./shared";
import styles from "@/style/common/hashPricing.module.css";
import HashRichText from "./HashRichText";

const DEFAULT_CTA_LABEL = "Get a tailored proposal";
const DEFAULT_CTA_URL = "https://brandstoryglobal.com/contact-us";
const DEFAULT_INTRO =
  "Pricing depends on website size, number of locations, and technical or content needs. A single-location business might start with its Google Business Profile and a few service pages. A large store may need its categories, filters, and product templates reviewed.";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashPricing({ data }) {
  const factors = Array.isArray(data?.factors) ? data.factors : [];
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() ||
    "What Determines the Cost of New York SEO?";
  const eyebrow = data?.eyebrow || "PRICING";
  const intro = hasRichContent(data?.intro) ? data.intro : DEFAULT_INTRO;
  const buttonLabel = data?.buttonLabel || DEFAULT_CTA_LABEL;
  const buttonUrl = data?.buttonUrl || DEFAULT_CTA_URL;

  return (
    <section className={styles.section} id="pricing">
      <div className={styles.wrap}>
        <div className={styles.header}>
          <div className={styles.copy}>
            <div className={styles.eyebrow}>{eyebrow}</div>
            <h2 className={styles.title}>{heading}</h2>
            <HashRichText
              content={intro}
              className={styles.intro}
              linkClassName={styles.richLink}
            />
          </div>
          <HashLink href={buttonUrl} className={styles.btn}>
            {buttonLabel}
            <span aria-hidden="true">→</span>
          </HashLink>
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
