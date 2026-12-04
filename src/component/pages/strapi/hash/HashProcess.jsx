"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/style/common/hashProcess.module.css";
import HashRichText from "./HashRichText";

function formatNumber(value, index) {
  if (value != null && String(value).trim() !== "") {
    const raw = String(value).trim();
    if (/^\d+$/.test(raw)) return raw.padStart(2, "0");
    return raw;
  }
  return String(index + 1).padStart(2, "0");
}

function pointContent(point) {
  return point?.description || point?.measure || point?.text || point?.use || null;
}

function hasPointContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

function findPoint(points, pattern) {
  return points.find((point) => pattern.test(String(point?.title || "").trim()));
}

/**
 * Strapi shape (per measurement item):
 *   title → Reporting area
 *   points[title="What we measure"].description → col 2
 *   points[title="How we use it"].description → col 3
 * Matches #why reporting-table in brandstory-new-york.html
 */
function buildReportRows(measurements) {
  if (!Array.isArray(measurements) || !measurements.length) return [];

  return measurements
    .map((block) => {
      const points = Array.isArray(block?.points) ? block.points : [];
      const measurePoint =
        findPoint(points, /what\s+we\s+measure/i) || points[0];
      const usePoint =
        findPoint(points, /how\s+we\s+use/i) ||
        (points[1] && points[1] !== measurePoint ? points[1] : null);

      return {
        area: block?.title || block?.area || "",
        measure: pointContent(measurePoint),
        use: pointContent(usePoint),
      };
    })
    .filter(
      (row) =>
        row.area || hasPointContent(row.measure) || hasPointContent(row.use)
    );
}

export default function HashProcess({ data }) {
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  const weeks = Array.isArray(data?.weeks) ? data.weeks : [];
  const measurements = Array.isArray(data?.measurements) ? data.measurements : [];
  const reportRows = buildReportRows(measurements);
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() || null;

  const weeksRef = useRef(null);
  const [weeksInView, setWeeksInView] = useState(false);

  useEffect(() => {
    const el = weeksRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setWeeksInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [weeks.length]);

  const calendarTitle = data?.timelineTitle || data?.timelineLabel || null;
  const hasCalendar = calendarTitle || weeks.length > 0 || data?.note;
  const hasMeasurement =
    data?.measurementEyebrow ||
    data?.measurementTitle ||
    data?.measurementIntro ||
    reportRows.length > 0 ||
    data?.reportingExample;

  if (
    !data?.eyebrow &&
    !heading &&
    !steps.length &&
    !hasCalendar &&
    !hasMeasurement
  ) {
    return null;
  }

  return (
    <section className={styles.section} id="process">
      <div className={styles.wrap}>
        {(data?.eyebrow || heading) && (
          <div className={styles.lead}>
            {data?.eyebrow ? (
              <div className={styles.eyebrow}>{data.eyebrow}</div>
            ) : null}
            {heading ? <h2 className={styles.title}>{heading}</h2> : null}
          </div>
        )}

        {steps.length > 0 ? (
          <div
            className={styles.track}
            style={
              steps.length !== 5
                ? {
                    gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
                  }
                : undefined
            }
          >
            {steps.map((step, index) => (
              <article key={step?.id || index} className={styles.step}>
                <div className={styles.stepNum}>
                  {formatNumber(step?.number, index)}
                </div>
                {step?.title ? (
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                ) : (
                  <h3 className={styles.stepTitle}>&nbsp;</h3>
                )}
                {step?.description ? (
                  <p className={styles.stepDesc}>{step.description}</p>
                ) : null}
              </article>
            ))}
          </div>
        ) : null}

        {hasCalendar ? (
          <div className={styles.calendar}>
            {calendarTitle ? (
              <h3 className={styles.calendarTitle}>{calendarTitle}</h3>
            ) : null}

            {weeks.length > 0 ? (
              <div
                ref={weeksRef}
                className={`${styles.weeks} ${weeksInView ? styles.weeksInView : ""}`}
              >
                {weeks.map((week, index) => (
                  <div
                    key={week?.id || index}
                    className={styles.week}
                    style={{ "--week-index": index }}
                  >
                    {week?.label ? (
                      <small className={styles.weekLabel}>{week.label}</small>
                    ) : null}
                    {week?.title ? (
                      <h4 className={styles.weekTitle}>{week.title}</h4>
                    ) : null}
                    {week?.description ? (
                      <p className={styles.weekDesc}>{week.description}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {data?.note ? <p className={styles.note}>{data.note}</p> : null}
          </div>
        ) : null}
      </div>

      {hasMeasurement ? (
        <div className={styles.measurement} id="why">
          <div className={styles.measurementWrap}>
            {(data?.measurementEyebrow ||
              data?.measurementTitle ||
              data?.measurementIntro ||
              reportRows.length > 0) && (
              <div className={styles.measurementLead}>
                <div className={styles.measurementEyebrow}>
                  {data?.measurementEyebrow || "MEASUREMENT"}
                </div>
                {data?.measurementTitle ? (
                  <h3 className={styles.measurementTitle} id="reporting-heading">
                    {data.measurementTitle}
                  </h3>
                ) : null}
                <HashRichText
                  content={data?.measurementIntro}
                  className={styles.measurementIntro}
                  linkClassName={styles.richLink}
                />
              </div>
            )}

            {reportRows.length > 0 ? (
              <div
                className={styles.tablebox}
                role="region"
                aria-labelledby={
                  data?.measurementTitle ? "reporting-heading" : undefined
                }
                tabIndex={0}
              >
                <table className={styles.table}>
                  <caption className={styles.caption}>
                    {data?.measurementCaption ||
                      "What we track and how it informs your next SEO decision"}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">
                        {data?.measurementCol1 || "Reporting area"}
                      </th>
                      <th scope="col">
                        {data?.measurementCol2 || "What we measure"}
                      </th>
                      <th scope="col">
                        {data?.measurementCol3 || "How we use it"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportRows.map((row, index) => (
                      <tr key={row.area || index}>
                        <th scope="row">{row.area}</th>
                        <td>
                          <HashRichText
                            content={row.measure}
                            className={styles.tableRich}
                            linkClassName={styles.richLink}
                          />
                        </td>
                        <td>
                          <HashRichText
                            content={row.use}
                            className={styles.tableRich}
                            linkClassName={styles.richLink}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <HashRichText
              content={data?.reportingExample}
              className={styles.example}
              linkClassName={styles.richLink}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
