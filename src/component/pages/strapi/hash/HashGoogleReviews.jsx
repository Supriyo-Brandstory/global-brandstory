"use client";

import { useState } from "react";
import { HashLink } from "./shared";
import styles from "@/style/common/hashGoogleReviews.module.css";
import HashRichText from "./HashRichText";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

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
  if (/^[“"']/.test(raw)) return raw;
  return `“${raw.replace(/^["“”']+|["“”']+$/g, "")}”`;
}

export default function HashGoogleReviews({ data }) {
  const reviews = (Array.isArray(data?.reviews) ? data.reviews : []).filter(
    (item) => item?.quote || item?.author
  );

  const [index, setIndex] = useState(0);
  const safeIndex = reviews.length ? Math.min(index, reviews.length - 1) : 0;
  const active = reviews[safeIndex] || null;

  const ratingValue = data?.ratingValue || "";
  const ratingLabel = data?.ratingLabel || "";
  const reviewsCount = data?.reviewsCount || "";
  const reviewsCountLabel = data?.reviewsCountLabel || "";
  const ctaTitle = data?.ctaTitle || "";
  const ctaDescription = hasRichContent(data?.ctaDescription)
    ? data.ctaDescription
    : null;
  const ctaButtonLabel = String(data?.ctaButtonLabel || "")
    .replace(/\s*[→➔➜➝➞]\s*$/u, "")
    .trim();
  const ctaButtonUrl = data?.ctaButtonUrl || "";

  const showArrows = reviews.length > 1;
  const hasStats = ratingValue || ratingLabel || reviewsCount || reviewsCountLabel;
  const hasCta = ctaTitle || ctaDescription || ctaButtonLabel;

  if (!hasStats && !reviews.length && !hasCta) return null;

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
          {hasStats ? (
            <div className={styles.stats}>
              {ratingValue || ratingLabel ? (
                <span className={styles.stat}>
                  {ratingValue ? (
                    <strong className={styles.statStrong}>
                      {ratingValue}
                      <span aria-hidden="true"> ★</span>
                    </strong>
                  ) : null}{" "}
                  {ratingLabel}
                </span>
              ) : null}
              {reviewsCount || reviewsCountLabel ? (
                <span className={styles.stat}>
                  {reviewsCount ? (
                    <strong className={styles.statStrong}>{reviewsCount}</strong>
                  ) : null}{" "}
                  {reviewsCountLabel}
                </span>
              ) : null}
            </div>
          ) : null}

          {reviews.length > 0 ? (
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
          ) : null}
        </div>

        {hasCta ? (
          <div className={`${styles.panel} ${styles.ctaPanel}`}>
            {ctaTitle ? <h2 className={styles.ctaTitle}>{ctaTitle}</h2> : null}
            <HashRichText
              content={ctaDescription}
              className={styles.ctaDesc}
              linkClassName={styles.richLink}
            />
            {ctaButtonLabel && ctaButtonUrl ? (
              <HashLink href={ctaButtonUrl} className={styles.ctaBtn}>
                {ctaButtonLabel}
                <span aria-hidden="true">→</span>
              </HashLink>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
