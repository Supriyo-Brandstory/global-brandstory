"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { HashLink, resolveMediaUrl } from "./shared";
import HashRichText from "./HashRichText";
import styles from "@/style/common/hashResults.module.css";

const DEFAULT_CHART = [
  { title: "Organic traffic", multiplier: "3.5×", height: "87.5%" },
  { title: "Course enquiries", multiplier: "2.8×", height: "70%" },
];

export default function HashResults({ data }) {
  const cards = Array.isArray(data?.cards) ? data.cards : [];
  const featuredSrc = resolveMediaUrl(data?.featuredImage);
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() || null;
  const hasFeatured =
    data?.featuredTitle ||
    data?.featuredDescription ||
    data?.featuredEyebrow ||
    featuredSrc;
  const chartRef = useRef(null);
  const [chartInView, setChartInView] = useState(false);

  useEffect(() => {
    const el = chartRef.current;
    if (!el || chartInView) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setChartInView(true);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [chartInView, featuredSrc, hasFeatured]);

  if (!data?.eyebrow && !heading && !data?.intro && !hasFeatured && !cards.length) {
    return null;
  }

  return (
    <section className={styles.section} id="results">
      <div className={styles.wrap}>
        {data?.eyebrow ? <p className={styles.eyebrow}>{data.eyebrow}</p> : null}
        {heading ? <h2 className={styles.title}>{heading}</h2> : null}
        <HashRichText
          content={data?.intro}
          className={styles.intro}
          linkClassName={styles.richLink}
        />

        {hasFeatured ? (
          <article className={styles.featured}>
            <div className={styles.featuredCopy}>
              {data?.featuredEyebrow ? (
                <p className={styles.featuredEyebrow}>{data.featuredEyebrow}</p>
              ) : null}
              {data?.featuredTitle ? (
                <h3 className={styles.featuredTitle}>{data.featuredTitle}</h3>
              ) : null}
              <HashRichText
                content={data?.featuredDescription}
                className={styles.featuredDesc}
                linkClassName={styles.richLink}
              />
              {data?.featuredButtonLabel ? (
                <HashLink
                  href={data.featuredButtonUrl || "#"}
                  className={styles.featuredLink}
                >
                  {data.featuredButtonLabel}{" "}
                  <span aria-hidden="true">→</span>
                </HashLink>
              ) : null}
            </div>

            <div className={styles.featuredMedia}>
              {featuredSrc ? (
                <div className={styles.featuredImage}>
                  <Image
                    src={featuredSrc}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width:768px) 100vw, 40vw"
                  />
                </div>
              ) : (
                <div
                  ref={chartRef}
                  className={`${styles.chart}${chartInView ? ` ${styles.chartInView}` : ""}`}
                  aria-hidden="true"
                >
                  {DEFAULT_CHART.map((item) => (
                    <div key={item.title} className={styles.comparison}>
                      <h4 className={styles.comparisonTitle}>{item.title}</h4>
                      <p className={styles.multiplier}>{item.multiplier}</p>
                      <div className={styles.columns}>
                        <span
                          className={`${styles.column} ${styles.baseline}`}
                        />
                        <span
                          className={`${styles.column} ${styles.resultCol}`}
                          style={{ "--column-height": item.height }}
                        />
                      </div>
                      <div className={styles.columnLabels}>
                        <span>1× baseline</span>
                        <span>Result</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </article>
        ) : null}

        {cards.length > 0 ? (
          <div className={styles.proofIndex}>
            {cards.map((card, index) => (
              <article key={card?.id || index} className={styles.proofLine}>
                <div>
                  {card?.metric ? (
                    <div className={styles.metric}>{card.metric}</div>
                  ) : null}
                </div>
                <div>
                  {card?.industry ? (
                    <small className={styles.industry}>{card.industry}</small>
                  ) : null}
                  {card?.title || card?.metricLabel ? (
                    <h3 className={styles.proofTitle}>
                      {card.title || card.metricLabel}
                    </h3>
                  ) : null}
                  {card?.description ? (
                    <p className={styles.proofDesc}>{card.description}</p>
                  ) : null}
                </div>
                {card?.buttonLabel ? (
                  <HashLink
                    href={card.buttonUrl || "#"}
                    className={styles.proofLink}
                  >
                    {card.buttonLabel} <span aria-hidden="true">↗</span>
                  </HashLink>
                ) : (
                  <span />
                )}
              </article>
            ))}
          </div>
        ) : null}

        {data?.note ? <p className={styles.footerNote}>{data.note}</p> : null}
      </div>
    </section>
  );
}
