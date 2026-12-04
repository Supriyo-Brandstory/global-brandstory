"use client";

import { HashLink } from "./shared";
import styles from "@/style/common/hashConsultation.module.css";
import HashRichText from "./HashRichText";

const REFERENCE_ITEMS = [
  {
    title: "What to bring",
    description:
      "Your website URL, the services you want to grow, and the locations you serve are enough to start. Recent reports are helpful if you have them.",
  },
  {
    title: "Which market to start with",
    description:
      "Discuss whether it makes sense to focus on one borough, several service areas, or a wider New York audience.",
  },
  {
    title: "What your team can handle",
    description:
      "Clarify who can approve copy, update the site, and implement technical fixes so the proposed scope fits your resources.",
  },
  {
    title: "What to tackle first",
    description:
      "Discuss which work belongs in the first phase and what can wait if budget or development time is limited.",
  },
  {
    title: "What the proposal will cover",
    description:
      "Get a clear view of the recommended scope, responsibilities, timeline, and how progress would be measured.",
  },
];

const DEFAULT_INTRO =
  "Bring your website, the New York markets you want to reach, and one business goal. We’ll discuss where SEO fits, what your team can handle internally, and what a realistic first phase could look like.";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashConsultation({ data }) {
  const cmsItems = Array.isArray(data?.items) ? data.items : [];
  const items =
    cmsItems.filter((item) => item?.title || hasRichContent(item?.description))
      .length > 0
      ? cmsItems.filter(
          (item) => item?.title || hasRichContent(item?.description)
        )
      : REFERENCE_ITEMS;

  const tableRows = Array.isArray(data?.tableRows)
    ? data.tableRows.filter((row) => row?.col1 || row?.col2 || row?.col3)
    : [];
  const headers = data?.tableHeaders;
  const hasHeaderCols = Boolean(
    headers?.col1 || headers?.col2 || headers?.col3
  );
  const showTable = tableRows.length > 0 || hasHeaderCols;

  const eyebrow = data?.eyebrow || "FREE CONSULTATION";
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() ||
    "Know what to prioritize before you commit to SEO";
  const intro = hasRichContent(data?.intro) ? data.intro : DEFAULT_INTRO;
  const buttonLabel = String(
    data?.buttonLabel || "Request a free consultation"
  )
    .replace(/\s*[→➔➜➝➞]\s*$/u, "")
    .trim();
  const buttonUrl =
    data?.buttonUrl || "https://brandstoryglobal.com/contact-us";

  return (
    <section
      className={styles.section}
      id="consultation-details"
      aria-label="Free consultation"
    >
      <div className={styles.layout}>
        <div className={styles.introCard}>
          <div className={styles.eyebrow}>{eyebrow}</div>
          <h2 className={styles.title}>{heading}</h2>
          <HashRichText
            content={intro}
            className={styles.intro}
            linkClassName={styles.richLink}
          />
          {buttonLabel ? (
            <HashLink href={buttonUrl} className={styles.btn}>
              {buttonLabel}
              <span aria-hidden="true">→</span>
            </HashLink>
          ) : null}
        </div>

        <ul
          className={styles.findings}
          aria-label="What your consultation covers"
        >
          {items.map((item, index) => (
            <li key={item?.id || index} className={styles.finding}>
              <div className={styles.findingBody}>
                {item?.title ? (
                  <h3 className={styles.findingTitle}>{item.title}</h3>
                ) : null}
                <HashRichText
                  content={item?.description}
                  className={styles.findingDesc}
                  linkClassName={styles.richLink}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {showTable ? (
        <div className={styles.tableWrap}>
          <div className={styles.tablebox}>
            <table className={styles.table}>
              {headers ? (
                <thead>
                  <tr>
                    {headers.col1 ? (
                      <th className={styles.th}>{headers.col1}</th>
                    ) : null}
                    {headers.col2 ? (
                      <th className={styles.th}>{headers.col2}</th>
                    ) : null}
                    {headers.col3 ? (
                      <th className={styles.th}>{headers.col3}</th>
                    ) : null}
                  </tr>
                </thead>
              ) : null}
              <tbody>
                {tableRows.map((row, index) => (
                  <tr
                    key={row?.id || index}
                    className={index % 2 === 1 ? styles.trAlt : undefined}
                  >
                    <td className={styles.td}>{row?.col1}</td>
                    <td className={styles.td}>{row?.col2}</td>
                    <td className={styles.td}>{row?.col3}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
