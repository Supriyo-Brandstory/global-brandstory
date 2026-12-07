import { HashLink } from "./shared";
import styles from "@/style/common/hashClosingCta.module.css";

export default function HashClosingCta({ data }) {
  const title = data?.title?.trim?.() || "";
  const description = data?.description?.trim?.() || "";
  const buttonLabel = String(data?.buttonLabel || "")
    .replace(/\s*[→➔➜➝➞]\s*$/u, "")
    .trim();
  const buttonUrl = data?.buttonUrl || "";

  if (!title && !description && !buttonLabel) return null;

  return (
    <section className={styles.section} aria-label="Closing call to action">
      <div className={styles.wrap}>
        {title ? <h2 className={styles.title}>{title}</h2> : null}
        {description ? <p className={styles.desc}>{description}</p> : null}
        {buttonLabel && buttonUrl ? (
          <HashLink href={buttonUrl} className={styles.btn}>
            {buttonLabel}
          </HashLink>
        ) : null}
      </div>
    </section>
  );
}
