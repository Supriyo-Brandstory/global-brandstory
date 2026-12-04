"use client";

import { useState } from "react";
import styles from "@/style/common/hashServices.module.css";
import HashRichText from "./HashRichText";

function looksLikeHtml(value) {
  return typeof value === "string" && /<\/?[a-z][\s\S]*>/i.test(value);
}

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

function HtmlOrText({ className, value }) {
  if (!value) return null;
  if (looksLikeHtml(value)) {
    return (
      <p
        className={className}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    );
  }
  return <p className={className}>{value}</p>;
}

export default function HashServices({ data }) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() || null;
  const [selected, setSelected] = useState(0);

  if (!data?.eyebrow && !heading && !data?.intro && !items.length) return null;

  const activeIndex =
    items.length > 0 ? Math.min(selected, items.length - 1) : 0;
  const active = items[activeIndex];

  return (
    <section className={styles.section} id="services">
      <div className={styles.wrap}>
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

        {items.length > 0 ? (
          <div className={styles.index}>
            <div
              className={styles.choices}
              role="group"
              aria-label="Choose an SEO service"
            >
              {items.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item?.id || index}
                    type="button"
                    className={`${styles.choice} ${isActive ? styles.choiceActive : ""}`}
                    aria-pressed={isActive}
                    aria-controls={`seo-service-${index + 1}`}
                    onClick={() => setSelected(index)}
                  >
                    {item?.title || `Service ${index + 1}`}
                  </button>
                );
              })}
            </div>

            {active ? (
              <article
                className={styles.panel}
                id={`seo-service-${activeIndex + 1}`}
              >
                {active?.title ? (
                  <h3 className={styles.panelTitle}>{active.title}</h3>
                ) : null}

                {hasRichContent(active?.description) ? (
                  <HashRichText
                    content={active.description}
                    className={styles.desc}
                    linkClassName={styles.richLink}
                  />
                ) : null}

                {active?.outcome || active?.outcomeDetail ? (
                  <div className={styles.outcomeBox}>
                    <HtmlOrText
                      className={styles.outcome}
                      value={active.outcome}
                    />
                    <HtmlOrText
                      className={styles.outcomeExtra}
                      value={active.outcomeDetail}
                    />
                  </div>
                ) : null}
              </article>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
