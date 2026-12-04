"use client";

import { normalizeMediaList, resolveMediaUrl } from "./shared";
import styles from "@/style/common/hashPartners.module.css";

/** Fallback logos matching homepage carousel + NY partners list */
const FALLBACK_LOGOS = [
  { src: "/images/clientlogo/white-gold.svg", alt: "White Gold" },
  { src: "/images/clientlogo/secure-ends.svg", alt: "Secur-Ends" },
  { src: "/images/clientlogo/sobha.svg", alt: "Sobha" },
  { src: "/images/clientlogo/flipkart.svg", alt: "Flipkart" },
  { src: "/images/clientlogo/amazon-flex.svg", alt: "Amazon Flex" },
  { src: "/images/clientlogo/deloiite.svg", alt: "Deloitte" },
  { src: "/images/clientlogo/siemans.svg", alt: "Siemens" },
  { src: "/images/clientlogo/merceddes-benz.svg", alt: "Mercedes-Benz" },
  { src: "/images/clientlogo/warner.svg", alt: "Warner Bros. Discovery" },
  { src: "/images/clientlogo/crowdstrike.svg", alt: "CrowdStrike" },
  { src: "/images/clientlogo/decatholn.svg", alt: "Decathlon" },
  { src: "/images/clientlogo/applo.svg", alt: "Apollo Hospitals" },
];

function buildLoopSet(logos) {
  const minItems = 8;
  const set = [...logos];
  while (set.length > 0 && set.length < minItems) {
    set.push(...logos);
  }
  return set;
}

export default function HashPartners({ data }) {
  const strapiLogos = normalizeMediaList(data?.logos)
    .map((item) => {
      const src = resolveMediaUrl(item);
      const media = item?.attributes || item;
      if (!src) return null;
      return {
        src,
        alt: media?.alternativeText || media?.name || "Partner logo",
      };
    })
    .filter(Boolean);

  const logos = strapiLogos.length > 0 ? strapiLogos : FALLBACK_LOGOS;
  const label = data?.label || "Brands BrandStory has partnered with";

  if (!logos.length) return null;

  const loopSet = buildLoopSet(logos);
  const track = [...loopSet, ...loopSet];

  return (
    <section className={styles.section} aria-label={label}>
      <small className={styles.label}>{label}</small>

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
