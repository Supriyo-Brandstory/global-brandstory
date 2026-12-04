"use client";

import { useEffect, useState } from "react";
import styles from "@/style/common/hashHero.module.css";
import { HashLink } from "./shared";
import HashRichText from "./HashRichText";

function renderConsultationNote(note) {
  if (!note) return null;

  const phoneMatch = String(note).match(/(\+?[\d][\d\s().-]{7,}[\d])/);
  if (!phoneMatch) {
    return <small className={styles.cardNote}>{note}</small>;
  }

  const phone = phoneMatch[1];
  const [before, after] = String(note).split(phone);
  const tel = phone.replace(/[^\d+]/g, "");

  return (
    <small className={styles.cardNote}>
      {before}
      <a href={`tel:${tel}`}>{phone.trim()}</a>
      {after}
    </small>
  );
}

const DEFAULT_CONSULTATION_DESCRIPTION =
  "Share your priority services and target areas so we can identify where to focus first.";

function plainTextFromBlocks(value) {
  if (!value) return "";
  if (typeof value === "string") return value.trim();
  if (!Array.isArray(value)) return "";
  return value
    .map((block) => {
      if (!block || typeof block !== "object") return "";
      if (!Array.isArray(block.children)) return "";
      return block.children
        .map((child) => {
          if (!child || typeof child !== "object") return "";
          if (child.type === "link" && Array.isArray(child.children)) {
            return child.children.map((c) => c?.text || "").join("");
          }
          return child.text || "";
        })
        .join("");
    })
    .filter(Boolean)
    .join(" ")
    .trim();
}

export default function HashHero({ data }) {
  const buttons = Array.isArray(data?.buttons) ? data.buttons : [];
  const consultationItems = Array.isArray(data?.consultationItems)
    ? data.consultationItems
    : [];
  const consultationDescription =
    data?.consultationDescription?.trim?.() ||
    data?.consultationDescription ||
    DEFAULT_CONSULTATION_DESCRIPTION;

  const [motionPaused, setMotionPaused] = useState(false);
  const [showMotionToggle, setShowMotionToggle] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setShowMotionToggle(!reduceMotion.matches);
    if (reduceMotion.matches) setMotionPaused(true);

    const onChange = (event) => {
      setShowMotionToggle(!event.matches);
      if (event.matches) setMotionPaused(true);
    };
    reduceMotion.addEventListener?.("change", onChange);
    return () => reduceMotion.removeEventListener?.("change", onChange);
  }, []);

  return (
    <section
      id="home"
      className={`${styles.hero} ${motionPaused ? styles.paused : ""}`}
    >
      <div className={styles.heroArt} aria-hidden="true">
        <div className={styles.motionField} />
        <div className={styles.motionOrbits}>
          <i className={styles.motionOrbit} />
          <i className={styles.motionOrbit} />
          <i className={styles.motionOrbit} />
          <i className={styles.motionOrbit} />
        </div>
      </div>

      <div className={styles.inner}>
        <div className={styles.copy}>
          {data?.eyebrow ? <p className={styles.eyebrow}>{data.eyebrow}</p> : null}

          <h1 className={styles.title}>
            {data?.title}{" "}
            {data?.orangeText ? (
              <span className={styles.orange}>{data.orangeText}</span>
            ) : null}
          </h1>

          <HashRichText
            content={data?.intro}
            className={styles.intro}
            linkClassName={styles.introLink}
          />

          {data?.heading ? <h2 className={styles.subHeading}>{data.heading}</h2> : null}
          {data?.description ? (
            <p className={styles.subDescription}>{data.description}</p>
          ) : null}

          {buttons.length > 0 ? (
            <div className={styles.actions}>
              {buttons.map((btn, index) => {
                const isOutline =
                  btn?.variant === "outline" || (!btn?.variant && index > 0);
                return (
                  <HashLink
                    key={btn?.id || index}
                    href={btn?.buttonUrl || "#"}
                    className={isOutline ? styles.btnOutline : styles.btnPrimary}
                  >
                    {btn?.buttonLabel || "Learn more"}
                  </HashLink>
                );
              })}
            </div>
          ) : null}

          {showMotionToggle ? (
            <button
              type="button"
              className={styles.motionToggle}
              onClick={() => setMotionPaused((value) => !value)}
            >
              {motionPaused ? "Play background motion" : "Pause background motion"}
            </button>
          ) : null}
        </div>

        <aside className={styles.card} aria-label="SEO audit consultation">
          {data?.consultationEyebrow ? (
            <p className={styles.cardEyebrow}>{data.consultationEyebrow}</p>
          ) : null}

          {data?.consultationTitle ? (
            <h2 className={styles.cardTitle}>{data.consultationTitle}</h2>
          ) : null}

          <p className={styles.cardDescription}>{consultationDescription}</p>

          {consultationItems.length > 0 ? (
            <ul className={styles.checklist}>
              {consultationItems.map((item, index) => {
                const label =
                  (typeof item === "string" ? item : null) ||
                  item?.title ||
                  item?.text ||
                  plainTextFromBlocks(item?.description);
                if (!label) return null;
                return (
                  <li key={item?.id || index}>
                    <span className={styles.check} aria-hidden="true">
                      ✓
                    </span>
                    <span className={styles.checklistText}>{label}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {data?.consultationButtonLabel ? (
            <HashLink
              href={data.consultationButtonUrl || "/contact-us"}
              className={styles.cardButton}
            >
              {data.consultationButtonLabel}
            </HashLink>
          ) : null}

          {renderConsultationNote(data?.consultationNote)}
        </aside>
      </div>
    </section>
  );
}
