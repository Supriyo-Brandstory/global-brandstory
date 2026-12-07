"use client";

import { useId, useState } from "react";
import styles from "@/style/common/hashTeam.module.css";
import HashRichText from "./HashRichText";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashTeam({ data }) {
  const scenarios = (Array.isArray(data?.scenarios) ? data.scenarios : []).map(
    (scenario, index) => {
      const steps = Array.isArray(scenario?.steps) ? scenario.steps : [];
      return {
        id: scenario?.id,
        label: scenario?.label || "",
        outcomeTitle: scenario?.outcomeTitle || "",
        outcomeText: scenario?.outcomeText || "",
        steps: steps.map((step, stepIndex) => ({
          id: step?.id,
          number: step?.number || String(stepIndex + 1),
          title: step?.title || "",
          description: step?.description || "",
        })),
      };
    }
  ).filter((s) => s.label || s.steps.some((st) => st.title || hasRichContent(st.description)));

  const promises = Array.isArray(data?.promises) ? data.promises : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const uid = useId();
  const relayId = `${uid}-relay`;
  const outcomeId = `${uid}-outcome`;
  const statusId = `${uid}-status`;

  const safeIndex = Math.min(activeIndex, Math.max(scenarios.length - 1, 0));
  const activeScenario = scenarios[safeIndex] || null;
  const steps = Array.isArray(activeScenario?.steps) ? activeScenario.steps : [];
  const heading = [data?.title, data?.orangeText].filter(Boolean).join(" ").trim();
  const eyebrow = data?.eyebrow || "";
  const intro = hasRichContent(data?.intro) ? data.intro : null;
  const relayIntro = hasRichContent(data?.relayIntro) ? data.relayIntro : null;
  const promisesHeading = data?.promisesHeading || "";

  if (
    !eyebrow &&
    !heading &&
    !intro &&
    !relayIntro &&
    !scenarios.length &&
    !promises.length
  ) {
    return null;
  }

  return (
    <section className={styles.section} id="team">
      <div className={styles.wrap}>
        {eyebrow ? <div className={styles.eyebrow}>{eyebrow}</div> : null}
        {heading ? <h2 className={styles.title}>{heading}</h2> : null}
        <HashRichText
          content={intro}
          className={styles.intro}
          linkClassName={styles.richLink}
        />
        <HashRichText
          content={relayIntro}
          className={styles.relayIntro}
          linkClassName={styles.richLink}
        />

        {scenarios.length > 0 ? (
          <>
            <div className={styles.pills} role="group" aria-label="Audit problem">
              {scenarios.map((scenario, index) => {
                const active = index === safeIndex;
                return (
                  <button
                    key={scenario?.id ?? scenario?.label ?? index}
                    type="button"
                    className={`${styles.pill} ${active ? styles.pillActive : ""}`}
                    aria-pressed={active}
                    aria-controls={`${relayId} ${outcomeId}`}
                    onClick={() => setActiveIndex(index)}
                  >
                    {scenario.label}
                  </button>
                );
              })}
            </div>

            <p className={styles.visuallyHidden} id={statusId} role="status">
              {activeScenario?.label
                ? `Showing the workflow for ${activeScenario.label}.`
                : ""}
            </p>

            <div className={styles.workflow}>
              <div
                key={safeIndex}
                className={`${styles.track} ${styles.trackAnimating}`}
                id={relayId}
              >
                {steps.map((step, index) => (
                  <article
                    key={`${safeIndex}-${step?.id ?? index}`}
                    className={styles.step}
                  >
                    <div className={styles.num}>{step.number || index + 1}</div>
                    {step.title ? (
                      <h3 className={styles.stepTitle}>{step.title}</h3>
                    ) : null}
                    <HashRichText
                      content={step.description}
                      className={styles.stepDesc}
                      linkClassName={styles.richLink}
                    />
                  </article>
                ))}
              </div>

              <div className={styles.outcome} id={outcomeId}>
                {activeScenario?.outcomeTitle ? (
                  <strong className={styles.outcomeTitle}>
                    {activeScenario.outcomeTitle}
                  </strong>
                ) : null}
                <HashRichText
                  content={activeScenario?.outcomeText}
                  className={styles.outcomeText}
                  linkClassName={styles.richLink}
                />
              </div>
            </div>
          </>
        ) : null}

        {promisesHeading ? (
          <h3 className={styles.promisesHeading}>{promisesHeading}</h3>
        ) : null}
        {promises.length > 0 ? (
          <div className={styles.promises}>
            {promises.map((promise, index) => (
              <div
                key={promise?.id ?? `promise-${index}`}
                className={styles.promise}
              >
                <h3 className={styles.promiseTitle}>
                  {promise?.title ? `${promise.title} ` : null}
                  {promise?.orangeText ? (
                    <span className={styles.orange}>{promise.orangeText}</span>
                  ) : null}
                </h3>
                <HashRichText
                  content={promise?.description}
                  className={styles.promiseDesc}
                  linkClassName={styles.richLink}
                />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
