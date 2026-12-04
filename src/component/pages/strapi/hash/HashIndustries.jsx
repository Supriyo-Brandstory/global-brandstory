"use client";

import { useState } from "react";
import styles from "@/style/common/hashIndustries.module.css";
import HashRichText from "./HashRichText";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashIndustries({ data }) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() || null;
  const [selected, setSelected] = useState(0);

  if (!data?.eyebrow && !heading && !data?.intro && !items.length) {
    return null;
  }

  const activeIndex =
    items.length > 0 ? Math.min(selected, items.length - 1) : 0;

  return (
    <section
      id="industries"
      className={`${styles.section} ${items.length ? styles.hasExplorer : ""}`}
    >
      <div className={styles.wrap}>
        {(data?.eyebrow || heading || hasRichContent(data?.intro)) && (
          <div className={styles.lead}>
            {data?.eyebrow ? (
              <div className={styles.eyebrow}>{data.eyebrow}</div>
            ) : null}
            {heading ? <h2 className={styles.title}>{heading}</h2> : null}
            <HashRichText
              content={data?.intro}
              className={styles.intro}
              linkClassName={styles.richLink}
            />
          </div>
        )}

        {items.length > 0 ? (
          <>
            <div
              className={styles.explorer}
              style={{
                "--industry-count": items.length,
                "--selected-industry": activeIndex,
              }}
            >
              <div
                className={styles.menu}
                role="group"
                aria-label="Choose an industry"
                style={{
                  "--industry-count": items.length,
                  "--selected-industry": activeIndex,
                }}
              >
                {items.map((item, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={item?.id || index}
                      type="button"
                      className={styles.menuBtn}
                      aria-pressed={isActive}
                      aria-controls={`industry-panel-${index + 1}`}
                      onClick={() => setSelected(index)}
                    >
                      {item?.title || `Industry ${index + 1}`}
                    </button>
                  );
                })}
              </div>

              <div className={styles.panels}>
                {items.map((item, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <article
                      key={item?.id || index}
                      id={`industry-panel-${index + 1}`}
                      className={`${styles.preview} ${isActive ? styles.previewActive : ""}`}
                    >
                      {item?.title ? (
                        <h3 className={styles.previewTitle}>{item.title}</h3>
                      ) : null}
                      <HashRichText
                        content={item?.description}
                        className={styles.previewDetail}
                        linkClassName={styles.richLink}
                      />
                    </article>
                  );
                })}
              </div>
            </div>

            <div className={styles.index}>
              {items.map((item, index) => (
                <details
                  key={item?.id || index}
                  className={styles.line}
                  name="industry-focus"
                  open={index === 0}
                >
                  <summary className={styles.summary}>
                    {item?.title || `Industry ${index + 1}`}
                  </summary>
                  <HashRichText
                    content={item?.description}
                    className={styles.detail}
                    linkClassName={styles.richLink}
                  />
                </details>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
