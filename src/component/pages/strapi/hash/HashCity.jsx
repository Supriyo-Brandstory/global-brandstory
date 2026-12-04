"use client";

import { useMemo, useState } from "react";
import styles from "@/style/common/hashCity.module.css";
import HashRichText from "./HashRichText";
import {
  linkifyBlocks,
  MANHATTAN_SERVICES_URL,
} from "./linkifyBlocks";

const STRAPI_IMG_BASE = process.env.NEXT_PUBLIC_STRAPI_URL_IMAGE || "";
const FALLBACK_VISUAL = "/hash-city-new-york.webp";

const MANHATTAN_NEIGHBORHOODS = [
  {
    title: "Financial District",
    description: [
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "Help businesses find your legal, financial, or advisory services when they’re ready to contact a firm.",
          },
        ],
      },
      {
        type: "paragraph",
        children: [
          {
            type: "link",
            url: `${MANHATTAN_SERVICES_URL}#financial-district`,
            children: [
              { type: "text", text: "Explore SEO in Financial District" },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "SoHo",
    description: [
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "Help shoppers find your storefront, check opening hours, and see whether you offer in-store pickup.",
          },
        ],
      },
      {
        type: "paragraph",
        children: [
          {
            type: "link",
            url: `${MANHATTAN_SERVICES_URL}#soho`,
            children: [{ type: "text", text: "Explore SEO in SoHo" }],
          },
        ],
      },
    ],
  },
  {
    title: "Midtown Manhattan",
    description: [
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "Show office managers which buildings you serve and how to request a quote for on-site work.",
          },
        ],
      },
      {
        type: "paragraph",
        children: [
          {
            type: "link",
            url: `${MANHATTAN_SERVICES_URL}#midtown`,
            children: [
              { type: "text", text: "Explore SEO in Midtown Manhattan" },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Hudson Yards",
    description: [
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "Give commercial buyers relevant project examples and a clear way to arrange a site visit.",
          },
        ],
      },
      {
        type: "paragraph",
        children: [
          {
            type: "link",
            url: `${MANHATTAN_SERVICES_URL}#hudson-yards`,
            children: [{ type: "text", text: "Explore SEO in Hudson Yards" }],
          },
        ],
      },
    ],
  },
];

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
  const text = String(source).trim();
  if (!text) return null;
  return /^source:/i.test(text) ? text : `Source: ${text}`;
}

function boroughKey(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .replace(/^the/, "");
}

function talkCta(title) {
  const name = String(title || "").trim();
  if (/^bronx$/i.test(name)) return "Talk to us about SEO in the Bronx";
  return `Talk to us about SEO in ${name || "this area"}`;
}

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

function neighborhoodList(borough) {
  const items = Array.isArray(borough?.neighborhoods)
    ? borough.neighborhoods.filter((item) => item?.title)
    : [];
  if (items.length) return items;
  if (boroughKey(borough?.title) === "manhattan") return MANHATTAN_NEIGHBORHOODS;
  return [];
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
      {!descriptionHasLink && item?.linkLabel ? (
        <a
          className={styles.boroughCardLink}
          href={item.linkUrl || MANHATTAN_SERVICES_URL}
        >
          {item.linkLabel}
        </a>
      ) : null}
    </article>
  );
}

export default function HashCity({ data }) {
  const insights = Array.isArray(data?.insights) ? data.insights : [];
  const boroughs = Array.isArray(data?.boroughs) ? data.boroughs : [];
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() || null;
  const imageUrl = mediaUrl(data?.image) || FALLBACK_VISUAL;

  const [filter, setFilter] = useState("all");

  const filters = useMemo(() => {
    const keys = boroughs
      .map((item) => ({
        key: boroughKey(item?.title),
        label: item?.title || "",
      }))
      .filter((item) => item.key && item.label);
    return [{ key: "all", label: "All boroughs" }, ...keys];
  }, [boroughs]);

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
                {insights.map((insight, index) => {
                  const source = formatSource(insight?.source);
                  return (
                    <article key={insight?.id || index} className={styles.line}>
                      {insight?.title ? (
                        <h3 className={styles.lineTitle}>{insight.title}</h3>
                      ) : (
                        <h3 className={styles.lineTitle}>&nbsp;</h3>
                      )}
                      <div className={styles.lineDesc}>
                        <HashRichText
                          content={insight?.description}
                          className={styles.lineDescBody}
                          linkClassName={styles.richLink}
                        />
                        {source ? (
                          <span className={styles.source}>{source}</span>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className={styles.visual} aria-hidden="true">
            <img
              src={imageUrl}
              alt=""
              width={1440}
              height={954}
              loading="lazy"
              decoding="async"
            />
          </div>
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
                      onClick={() => setFilter(item.key)}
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
                    <a className={styles.boroughCardLink} href="#consultation">
                      {talkCta(borough?.title)}
                    </a>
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

            <p className={styles.boroughsIntro}>
              <a href={MANHATTAN_SERVICES_URL}>Browse local SEO by location</a>
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
