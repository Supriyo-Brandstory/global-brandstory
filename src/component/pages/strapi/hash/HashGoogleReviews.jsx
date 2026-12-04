"use client";

import { useState } from "react";
import { HashLink } from "./shared";
import styles from "@/style/common/hashGoogleReviews.module.css";
import HashRichText from "./HashRichText";

const DEFAULT_CTA_DESCRIPTION =
  "See where your website loses visibility, which competitors attract your potential customers, and how a focused SEO strategy can help you reach buyers in New York.";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

const REFERENCE_REVIEWS = [
  {
    author: "Yashwanth",
    sourceLabel: "2 weeks ago",
    quote: "The team was responsive, understood what we were looking for",
  },
  {
    author: "Ajeet Kumar Pal",
    sourceLabel: "1 year ago",
    quote: "Affordable, responsive and extremely professional",
  },
  {
    author: "Namadev R",
    sourceLabel: "1 year ago",
    quote: "Responsive, affordable and highly skilled",
  },
  {
    author: "Gowtham Cintu",
    sourceLabel: "1 year ago",
    quote:
      "Praised the team’s attention to responsive design and website performance.",
  },
];

function initials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`.toUpperCase();
}

function formatQuote(quote) {
  const raw = String(quote || "").trim();
  if (!raw) return "";
  // Keep as-is if it already has wrapping quotes; otherwise match HTML curly quotes
  // except the last reference card which has no quotes.
  if (/^[“"']/.test(raw) || /praised the team/i.test(raw)) return raw;
  return `“${raw.replace(/^["“”']+|["“”']+$/g, "")}”`;
}

export default function HashGoogleReviews({ data }) {
  const cmsReviews = Array.isArray(data?.reviews) ? data.reviews : [];
  const reviews =
    cmsReviews.length > 0
      ? cmsReviews.filter((item) => item?.quote || item?.author)
      : REFERENCE_REVIEWS;

  const [index, setIndex] = useState(0);
  const safeIndex = reviews.length
    ? Math.min(index, reviews.length - 1)
    : 0;
  const active = reviews[safeIndex] || null;

  const ratingValue = data?.ratingValue || "4";
  const ratingLabel = data?.ratingLabel || "Google rating";
  const reviewsCountRaw = String(data?.reviewsCount || "111").trim();
  const reviewsCountMatch = reviewsCountRaw.match(/^(\d+)\s*(.*)$/);
  const reviewsCountValue = reviewsCountMatch?.[1] || reviewsCountRaw;
  const reviewsCountSuffix =
    reviewsCountMatch?.[2] && /review/i.test(reviewsCountMatch[2])
      ? reviewsCountMatch[2]
      : "Client reviews";
  const ctaTitle =
    data?.ctaTitle || "Turn Missed Searches Into Business Opportunities";
  const ctaDescription = hasRichContent(data?.ctaDescription)
    ? data.ctaDescription
    : DEFAULT_CTA_DESCRIPTION;
  const ctaButtonLabel = String(
    data?.ctaButtonLabel || "Get Your SEO Growth Consultation"
  )
    .replace(/\s*[→➔➜➝➞]\s*$/u, "")
    .trim();
  const ctaButtonUrl =
    data?.ctaButtonUrl || "https://brandstoryglobal.com/contact-us";

  const showArrows = reviews.length > 1;

  const step = (direction) => {
    if (!reviews.length) return;
    setIndex((prev) => (prev + direction + reviews.length) % reviews.length);
  };

  return (
    <section
      className={styles.section}
      id="google-reviews"
      aria-label="Google reviews and SEO consultation"
    >
      <div className={styles.wrap}>
        <div className={styles.panel}>
          <div className={styles.stats}>
            <span className={styles.stat}>
              <strong className={styles.statStrong}>
                {ratingValue}
                <span aria-hidden="true"> ★</span>
              </strong>{" "}
              {ratingLabel}
            </span>
            <span className={styles.stat}>
              <strong className={styles.statStrong}>{reviewsCountValue}</strong>{" "}
              {reviewsCountSuffix}
            </span>
          </div>

          <div className={styles.stage}>
            <button
              type="button"
              className={`${styles.arrow} ${showArrows ? "" : styles.arrowHidden}`}
              aria-label="Previous Google review"
              onClick={() => step(-1)}
              disabled={!showArrows}
            >
              ‹
            </button>

            <div className={styles.stack} aria-live="polite">
              {active ? (
                <article className={styles.card} key={safeIndex}>
                  <div className={styles.author}>
                    <span className={styles.avatar} aria-hidden="true">
                      {initials(active.author)}
                    </span>
                    <div className={styles.meta}>
                      {active.author ? (
                        <strong className={styles.metaName}>
                          {active.author}
                        </strong>
                      ) : null}
                      {active.sourceLabel ? (
                        <small className={styles.metaDate}>
                          {active.sourceUrl ? (
                            <HashLink href={active.sourceUrl}>
                              {active.sourceLabel}
                            </HashLink>
                          ) : (
                            active.sourceLabel
                          )}
                        </small>
                      ) : null}
                    </div>
                    <img
                      className={styles.logo}
                      src="/google-g-icon.ico"
                      alt="Google"
                      width={22}
                      height={22}
                    />
                  </div>
                  <div
                    className={styles.stars}
                    role="img"
                    aria-label="5 out of 5 stars"
                  >
                    ★★★★★
                  </div>
                  {active.quote ? (
                    <p className={styles.cardQuote}>
                      {formatQuote(active.quote)}
                    </p>
                  ) : null}
                </article>
              ) : null}
            </div>

            <button
              type="button"
              className={`${styles.arrow} ${showArrows ? "" : styles.arrowHidden}`}
              aria-label="Next Google review"
              onClick={() => step(1)}
              disabled={!showArrows}
            >
              ›
            </button>
          </div>
        </div>

        <div className={`${styles.panel} ${styles.ctaPanel}`}>
          <h2 className={styles.ctaTitle}>{ctaTitle}</h2>
          <HashRichText
            content={ctaDescription}
            className={styles.ctaDesc}
            linkClassName={styles.richLink}
          />
          {ctaButtonLabel ? (
            <HashLink href={ctaButtonUrl} className={styles.ctaBtn}>
              {ctaButtonLabel}
              <span aria-hidden="true">→</span>
            </HashLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}
