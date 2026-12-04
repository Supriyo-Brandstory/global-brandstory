import { HashLink } from "./shared";
import styles from "@/style/common/hashClosingCta.module.css";

export default function HashClosingCta({ data }) {
  const title = data?.title || "Show Us Where You Want More Customers";
  const description =
    data?.description ||
    "Share your website, your priority services or products, and the neighborhoods you want to reach. We’ll start with the searches your customers make and the pages they land on.";
  const buttonLabel = String(
    data?.buttonLabel || "Request a New York SEO Audit"
  )
    .replace(/\s*[→➔➜➝➞]\s*$/u, "")
    .trim();
  const buttonUrl =
    data?.buttonUrl || "https://brandstoryglobal.com/contact-us";

  return (
    <section className={styles.section} aria-label="Closing call to action">
      <div className={styles.wrap}>
        {title ? <h2 className={styles.title}>{title}</h2> : null}
        {description ? <p className={styles.desc}>{description}</p> : null}
        {buttonLabel ? (
          <HashLink href={buttonUrl} className={styles.btn}>
            {buttonLabel}
          </HashLink>
        ) : null}
      </div>
    </section>
  );
}
