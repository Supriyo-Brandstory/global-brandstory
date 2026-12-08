"use client";

import { useMemo, useState } from "react";
import styles from "@/style/common/hashCity.module.css";
import HashRichText from "./HashRichText";
import { linkifyBlocks } from "./linkifyBlocks";

const STRAPI_IMG_BASE = process.env.NEXT_PUBLIC_STRAPI_URL_IMAGE || "";

function mediaUrl(media) {
  const raw =
    media?.url ||
    media?.data?.attributes?.url ||
    media?.formats?.large?.url ||
    media?.formats?.medium?.url ||
    null;
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${STRAPI_IMG_BASE.replace(/\/$/, "")}${raw.startsWith("/") ? "" : "/"}${raw}`;
}

function formatSource(source) {
  if (!source) return null;
  return String(source).trim() || null;
}

function boroughKey(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .replace(/^the/, "");
}

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

function neighborhoodList(borough) {
  return Array.isArray(borough?.neighborhoods)
    ? borough.neighborhoods.filter((item) => item?.title)
    : [];
}

function NeighborhoodCard({ item }) {
  const richDescription = linkifyBlocks(item?.description);
  const descriptionHasLink = JSON.stringify(richDescription || "").includes(
    '"type":"link"'
  );

  return (
    <article className={styles.boroughCard}>
      {item?.title ? (
        <h3
          className={`${styles.boroughCardTitle} ${styles.neighborhoodTitle}`}
        >
          {item.title}
        </h3>
      ) : null}
      <HashRichText
        content={richDescription}
        className={`${styles.boroughCardDesc} ${styles.neighborhoodDesc}`}
        linkClassName={styles.boroughCardLink}
      />
      {!descriptionHasLink && item?.linkLabel && item?.linkUrl ? (
        <a className={styles.boroughCardLink} href={item.linkUrl}>
          {item.linkLabel}
        </a>
      ) : null}
    </article>
  );
}

export default function HashCity({ data }) {
  const insights = Array.isArray(data?.insights) ? data.insights : [];
  const boroughs = Array.isArray(data?.boroughs) ? data.boroughs : [];
  const heading = [data?.title, data?.orangeText].filter(Boolean).join(" ").trim();
  const imageUrl = mediaUrl(data?.image) || "/hash-city-new-york.webp";
  const allLabel = data?.boroughsAllLabel || "";
  const browseLabel = data?.browseLocalLabel || "";
  const browseUrl = data?.browseLocalUrl || "";

  const [filter, setFilter] = useState("all");

  const filters = useMemo(() => {
    const keys = boroughs
      .map((item) => ({
        key: boroughKey(item?.title),
        label: item?.title || "",
      }))
      .filter((item) => item.key && item.label);
    return allLabel ? [{ key: "all", label: allLabel }, ...keys] : keys;
  }, [boroughs, allLabel]);

  const visibleBoroughs = useMemo(() => {
    if (filter === "all") return boroughs;
    return boroughs.filter((item) => boroughKey(item?.title) === filter);
  }, [boroughs, filter]);

  const activeNeighborhoods = useMemo(() => {
    if (filter === "all") return [];
    const borough = boroughs.find((item) => boroughKey(item?.title) === filter);
    return neighborhoodList(borough);
  }, [boroughs, filter]);

  const showNeighborhoods = activeNeighborhoods.length > 0;

  const hasBoroughs =
    data?.boroughsEyebrow ||
    data?.boroughsTitle ||
    hasRichContent(data?.boroughsIntro) ||
    boroughs.length > 0;

  if (
    !data?.eyebrow &&
    !heading &&
    !hasRichContent(data?.intro) &&
    !insights.length &&
    !hasBoroughs
  ) {
    return null;
  }

  return (
    <section className={styles.section} id="new-york">
      <div className={styles.wrap}>
        <div className={styles.layout}>
          <div className={styles.copy}>
            {data?.eyebrow ? (
              <div className={styles.eyebrow}>{data.eyebrow}</div>
            ) : null}
            {heading ? <h2 className={styles.title}>{heading}</h2> : null}
            <HashRichText
              content={data?.intro}
              className={styles.intro}
              linkClassName={styles.richLink}
            />

            {insights.length > 0 ? (
              <div className={styles.index}>
                {insights.map((item, index) => (
                  <article key={item?.id || index} className={styles.line}>
                    {item?.title ? (
                      <h3 className={styles.lineTitle}>{item.title}</h3>
                    ) : (
                      <h3 className={styles.lineTitle}>&nbsp;</h3>
                    )}
                    <div className={styles.lineDesc}>
                      <HashRichText
                        content={item?.description}
                        className={styles.lineDescBody}
                        linkClassName={styles.richLink}
                      />
                      {formatSource(item?.source) ? (
                        <small className={styles.source}>
                          {formatSource(item.source)}
                        </small>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </div>

          {imageUrl ? (
            <div className={styles.visual}>
              <img src={imageUrl} alt="" className={styles.visualImg} />
            </div>
          ) : null}
        </div>

        {hasBoroughs ? (
          <div
            className={styles.boroughs}
            id="boroughs"
            aria-labelledby={
              data?.boroughsTitle ? "borough-heading" : undefined
            }
          >
            {data?.boroughsEyebrow ? (
              <div className={styles.eyebrow}>{data.boroughsEyebrow}</div>
            ) : null}
            {data?.boroughsTitle ? (
              <h2 className={styles.boroughsTitle} id="borough-heading">
                {data.boroughsTitle}
              </h2>
            ) : null}
            <HashRichText
              content={data?.boroughsIntro}
              className={styles.boroughsIntro}
              linkClassName={styles.richLink}
            />

            {filters.length > 1 ? (
              <div
                className={styles.boroughFilters}
                role="group"
                aria-label="Filter by borough"
              >
                {filters.map((item) => {
                  const active = filter === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`${styles.boroughFilter} ${active ? styles.boroughFilterActive : ""}`}
                      aria-pressed={active}
                      onClick={() =>
                        setFilter((prev) =>
                          prev === item.key && item.key !== "all" ? "all" : item.key
                        )
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {visibleBoroughs.length > 0 || showNeighborhoods ? (
              <div
                className={`${styles.boroughGrid} ${showNeighborhoods ? styles.boroughGridManhattan : ""}`}
                data-view={filter}
              >
                {visibleBoroughs.map((borough, index) => (
                  <article
                    key={borough?.id || index}
                    className={`${styles.boroughCard} ${styles.boroughCardMain}`}
                    data-borough={boroughKey(borough?.title)}
                  >
                    {borough?.title ? (
                      <h3 className={styles.boroughCardTitle}>
                        {borough.title}
                      </h3>
                    ) : null}
                    <HashRichText
                      content={linkifyBlocks(borough?.description)}
                      className={styles.boroughCardDesc}
                      linkClassName={styles.richLink}
                    />
                    {borough?.buttonLabel && borough?.buttonUrl ? (
                      <a
                        className={styles.boroughCardLink}
                        href={borough.buttonUrl}
                      >
                        {borough.buttonLabel}
                      </a>
                    ) : null}
                  </article>
                ))}

                {showNeighborhoods
                  ? activeNeighborhoods.map((item, index) => (
                      <NeighborhoodCard
                        key={item?.id || item?.title || index}
                        item={item}
                      />
                    ))
                  : null}
              </div>
            ) : null}

            {browseLabel && browseUrl ? (
              <p className={styles.boroughsIntro}>
                <a href={browseUrl}>{browseLabel}</a>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
