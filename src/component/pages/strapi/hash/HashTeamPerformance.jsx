"use client";

import styles from "@/style/common/hashTeamPerformance.module.css";
import HashRichText from "./HashRichText";
import { resolveMediaUrl } from "./shared";

function splitAccentTitle(title = "") {
  const parts = String(title).trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return { accent: title, rest: "" };
  return {
    accent: parts.slice(0, -1).join(" "),
    rest: parts[parts.length - 1],
  };
}

export default function HashTeamPerformance({ data }) {
  const cards = Array.isArray(data?.cards) ? data.cards : [];
  const imageUrl = resolveMediaUrl(data?.image);
  const { label, title, orangeText, titleSuffix, para } = data || {};
  const { footerText, footerOrangeText, footerNote } = data || {};

  if (!title && !orangeText && !cards.length && !imageUrl) return null;

  return (
    <section className={styles.section} id="team-performance">
      <div className={styles.container}>
        <div className={styles.left}>
          {label && (
            <div className={styles.labelRow}>
              <span className={styles.label}>{label}</span>
              <span className={styles.labelLine} aria-hidden="true" />
            </div>
          )}

          {(title || orangeText || titleSuffix) && (
            <h2 className={styles.heading}>
              {title && <span>{title} </span>}
              {orangeText && (
                <span className={styles.orangeText}>{orangeText} </span>
              )}
              {titleSuffix && <span>{titleSuffix}</span>}
            </h2>
          )}

          <HashRichText content={para} className={styles.para} />

          {cards.length > 0 && (
            <div className={styles.cards}>
              {cards.map((card, index) => {
                const iconUrl = resolveMediaUrl(card?.icon);
                const { accent, rest } = splitAccentTitle(card?.title || "");

                return (
                  <article
                    key={card?.id || `${card?.title || "card"}-${index}`}
                    className={styles.card}
                  >
                    {iconUrl && (
                      <div className={styles.iconBox}>
                        <img
                          src={iconUrl}
                          alt=""
                          width={22}
                          height={22}
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className={styles.cardBody}>
                      {card?.title && (
                        <h3 className={styles.cardTitle}>
                          <span className={styles.cardTitleAccent}>
                            {accent}
                          </span>
                          {rest ? ` ${rest}` : null}
                        </h3>
                      )}
                      {card?.description && (
                        <p className={styles.cardDescription}>
                          {card.description}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {(footerText || footerOrangeText || footerNote) && (
            <div className={styles.footerBlock}>
              {(footerText || footerOrangeText) && (
                <p className={styles.footerHeading}>
                  {footerText && <span>{footerText} </span>}
                  {footerOrangeText && (
                    <span className={styles.orangeText}>{footerOrangeText}</span>
                  )}
                </p>
              )}
              {footerNote && <p className={styles.footerNote}>{footerNote}</p>}
            </div>
          )}
        </div>

        {imageUrl && (
          <div className={styles.right}>
            <div className={styles.imageGlow} aria-hidden="true" />
            <div className={styles.imageFrame}>
              <img
                src={imageUrl}
                alt={data?.imageAlt || title || "Team"}
                loading="lazy"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
