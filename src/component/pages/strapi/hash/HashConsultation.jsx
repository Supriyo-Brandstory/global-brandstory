"use client";

import { HashLink } from "./shared";
import styles from "@/style/common/hashConsultation.module.css";
import HashRichText from "./HashRichText";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashConsultation({ data }) {
  const items = (Array.isArray(data?.items) ? data.items : []).filter(
    (item) => item?.title || hasRichContent(item?.description)
  );

  const tableRows = Array.isArray(data?.tableRows)
    ? data.tableRows.filter((row) => row?.col1 || row?.col2 || row?.col3)
    : [];
  const headers = data?.tableHeaders;
  const hasHeaderCols = Boolean(
    headers?.col1 || headers?.col2 || headers?.col3
  );
  const showTable = tableRows.length > 0 || hasHeaderCols;

  const eyebrow = data?.eyebrow || "";
  const heading = [data?.title, data?.orangeText].filter(Boolean).join(" ").trim();
  const intro = hasRichContent(data?.intro) ? data.intro : null;
  const buttonLabel = String(data?.buttonLabel || "")
    .replace(/\s*[→➔➜➝➞]\s*$/u, "")
    .trim();
  const buttonUrl = data?.buttonUrl || "";

  if (!eyebrow && !heading && !intro && !items.length && !showTable) return null;

  return (
    <section
      className={styles.section}
      id="consultation-details"
      aria-label="Free consultation"
    >
      <div className={styles.layout}>
        <div className={styles.introCard}>
          {eyebrow ? <div className={styles.eyebrow}>{eyebrow}</div> : null}
          {heading ? <h2 className={styles.title}>{heading}</h2> : null}
          <HashRichText
            content={intro}
            className={styles.intro}
            linkClassName={styles.richLink}
          />
          {buttonLabel && buttonUrl ? (
            <HashLink href={buttonUrl} className={styles.btn}>
              {buttonLabel}
              <span aria-hidden="true">→</span>
            </HashLink>
          ) : null}
        </div>

        {items.length > 0 ? (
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
        ) : null}
      </div>

      {showTable ? (
        <div className={styles.tableWrap}>
          <div className={styles.tablebox}>
            <table className={styles.table}>
              {hasHeaderCols ? (
                <thead>
                  <tr>
                    {headers?.col1 ? <th>{headers.col1}</th> : <th />}
                    {headers?.col2 ? <th>{headers.col2}</th> : null}
                    {headers?.col3 ? <th>{headers.col3}</th> : null}
                  </tr>
                </thead>
              ) : null}
              <tbody>
                {tableRows.map((row, index) => (
                  <tr key={row?.id || index}>
                    <th scope="row">{row?.col1 || ""}</th>
                    {row?.col2 != null ? <td>{row.col2}</td> : null}
                    {row?.col3 != null ? <td>{row.col3}</td> : null}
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
