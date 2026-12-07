"use client";

import { normalizeMediaList, resolveMediaUrl } from "./shared";
import styles from "@/style/common/hashPartners.module.css";

function buildLoopSet(logos) {
  const minItems = 8;
  const set = [...logos];
  while (set.length > 0 && set.length < minItems) {
    set.push(...logos);
  }
  return set;
}

export default function HashPartners({ data }) {
  const logos = normalizeMediaList(data?.logos)
    .map((item) => {
      const src = resolveMediaUrl(item);
      const media = item?.attributes || item;
      if (!src) return null;
      return {
        src,
        alt: media?.alternativeText || media?.name || "",
      };
    })
    .filter(Boolean);

  const label = data?.label?.trim?.() || data?.label || "";

  if (!logos.length) return null;

  const loopSet = buildLoopSet(logos);
  const track = [...loopSet, ...loopSet];

  return (
    <section className={styles.section} aria-label={label || "Partners"}>
      {label ? <small className={styles.label}>{label}</small> : null}

      <div className={styles.marquee}>
        <div className={styles.track}>
          {track.map((logo, index) => {
            const isClone = index >= loopSet.length;
            return (
              <div
                className={styles.card}
                key={`${logo.src}-${index}`}
                aria-hidden={isClone ? true : undefined}
              >
                <img
                  src={logo.src}
                  alt={isClone ? "" : logo.alt}
                  className={styles.logo}
                  loading={index < 6 ? "eager" : "lazy"}
                  decoding="async"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
