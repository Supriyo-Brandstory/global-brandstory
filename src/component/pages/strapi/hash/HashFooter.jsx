import styles from "@/style/common/hashFooter.module.css";

export default function HashFooter() {
  return (
    <footer className={styles.footer}>
      © 2026 BrandStory Global · 39109 Guardino Dr, Fremont, CA 94538 ·{" "}
      <a href="tel:+17145990207">+1 714 599 0207</a>
      {" · "}
      <a href="mailto:contact@brandstoryglobal.com">
        contact@brandstoryglobal.com
      </a>
      {" · "}
      <a href="https://brandstoryglobal.com/privacy-policy">Privacy</a>
      {" · "}
      <span>Terms</span>
    </footer>
  );
}
