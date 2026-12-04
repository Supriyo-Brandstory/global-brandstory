"use client";

import { useId, useState } from "react";
import styles from "@/style/common/hashTeam.module.css";
import HashRichText from "./HashRichText";

/**
 * Exact interactive relay data from public/brandstory-new-york.html
 * (relayWorkflows + relayOutcomes + pill labels).
 */
const REFERENCE_SCENARIOS = [
  {
    label: "Traffic, but no leads",
    outcomeTitle: "How we judge progress",
    outcomeText:
      "Compare the share of organic visitors who enquire before and after the changes. If it stays flat, review where visitors still drop off.",
    steps: [
      {
        number: "1",
        title: "Analytics",
        description:
          "Find the organic landing pages that bring traffic but few enquiries.",
      },
      {
        number: "2",
        title: "Design and UX",
        description: "Simplify the path from landing page to enquiry.",
      },
      {
        number: "3",
        title: "Content",
        description:
          "Rewrite the page around buyer intent and common questions.",
      },
      {
        number: "4",
        title: "Analytics",
        description: "Compare enquiry rates with the baseline.",
      },
    ],
  },
  {
    label: "Pages not ranking or indexed",
    outcomeTitle: "How we judge progress",
    outcomeText:
      "Check which priority pages are indexed and earning impressions. Investigate pages that remain excluded before investing in more content.",
    steps: [
      {
        number: "1",
        title: "Technical SEO",
        description:
          "Check whether Google can find, crawl and index the affected URLs.",
      },
      {
        number: "2",
        title: "Development",
        description:
          "Fix confirmed blocks, canonical conflicts or weak internal links.",
      },
      {
        number: "3",
        title: "Content",
        description:
          "Align priority pages with the searches each page should serve.",
      },
      {
        number: "4",
        title: "Analytics",
        description:
          "Check indexing and impressions for the affected pages.",
      },
    ],
  },
  {
    label: "Missing from AI answers",
    outcomeTitle: "How we judge progress",
    outcomeText:
      "Recheck the same buyer questions over time to see whether your pages are cited. Use recurring gaps to decide which answers need clearer evidence.",
    steps: [
      {
        number: "1",
        title: "Strategy",
        description:
          "Identify buyer questions relevant to the brand’s expertise.",
      },
      {
        number: "2",
        title: "Content",
        description:
          "Add direct answers and link to the evidence behind each claim.",
      },
      {
        number: "3",
        title: "Technical SEO",
        description:
          "Check that priority content is accessible and structured clearly.",
      },
      {
        number: "4",
        title: "Analytics",
        description:
          "Track visibility for a defined set of queries over time.",
      },
    ],
  },
  {
    label: "Nearby customers can’t find us",
    outcomeTitle: "How we judge progress",
    outcomeText:
      "Compare calls and enquiries across service areas. Use the results to decide which local pages or profiles to improve next.",
    steps: [
      {
        number: "1",
        title: "Local SEO",
        description:
          "Review service areas and eligible Google Business Profiles.",
      },
      {
        number: "2",
        title: "Content",
        description:
          "Clarify which services are available in each confirmed area.",
      },
      {
        number: "3",
        title: "Development",
        description:
          "Improve the path from local pages to calls and enquiries.",
      },
      {
        number: "4",
        title: "Analytics",
        description:
          "Track calls and enquiries from relevant local pages and profiles.",
      },
    ],
  },
];

const REFERENCE_PROMISES = [
  {
    title: "No",
    orangeText: "handoffs.",
    description:
      "From strategy to code, it happens in one team. One accountable outcome, no finger-pointing.",
  },
  {
    title: "No chasing",
    orangeText: "for updates.",
    description:
      "A hands-on, easy-to-reach team that keeps you informed throughout.",
  },
  {
    title: "Data at",
    orangeText: "every layer.",
    description:
      "Every move is led by real-time analytics and tested insight, not gut feel alone.",
  },
];

const DEFAULT_INTRO =
  "Most SEO work stalls between the report and the build. At BrandStory, strategy, development, design, content, video and analytics sit in the same team, so the fix found in your audit is the fix that goes live.";

const DEFAULT_RELAY_INTRO =
  "The audit-to-fix relay. Pick a problem and see which disciplines pick it up, in order.";

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

function useScenarios(data) {
  const fromCms = Array.isArray(data?.scenarios) ? data.scenarios : [];
  const cmsReady =
    fromCms.length > 0 &&
    fromCms.some((s) => Array.isArray(s?.steps) && s.steps.some((st) => st?.title));

  if (!cmsReady) return REFERENCE_SCENARIOS;

  return fromCms.map((scenario, index) => {
    const ref = REFERENCE_SCENARIOS[index];
    const steps = Array.isArray(scenario?.steps) ? scenario.steps : [];
    const looksLikeStaticHtml = steps.some((st) =>
      /^[A-Z0-9][A-Z0-9\s]+$/.test(String(st?.title || "").trim())
    );

    if (looksLikeStaticHtml && ref) {
      return {
        ...ref,
        label: scenario?.label || ref.label,
        id: scenario?.id,
      };
    }

    return {
      id: scenario?.id,
      label: scenario?.label || ref?.label || `Scenario ${index + 1}`,
      outcomeTitle:
        scenario?.outcomeTitle || ref?.outcomeTitle || "How we judge progress",
      outcomeText: hasRichContent(scenario?.outcomeText)
        ? scenario.outcomeText
        : ref?.outcomeText || "",
      steps: steps.map((step, stepIndex) => ({
        id: step?.id,
        number: step?.number || String(stepIndex + 1),
        title: step?.title || ref?.steps?.[stepIndex]?.title || "",
        description: hasRichContent(step?.description)
          ? step.description
          : ref?.steps?.[stepIndex]?.description || "",
      })),
    };
  });
}

function usePromises(data) {
  const fromCms = Array.isArray(data?.promises) ? data.promises : [];
  if (fromCms.length === 0) return REFERENCE_PROMISES;
  return fromCms;
}

export default function HashTeam({ data }) {
  const scenarios = useScenarios(data);
  const promises = usePromises(data);
  const [activeIndex, setActiveIndex] = useState(0);
  const uid = useId();
  const relayId = `${uid}-relay`;
  const outcomeId = `${uid}-outcome`;
  const statusId = `${uid}-status`;

  const safeIndex = Math.min(activeIndex, Math.max(scenarios.length - 1, 0));
  const activeScenario = scenarios[safeIndex] || null;
  const steps = Array.isArray(activeScenario?.steps) ? activeScenario.steps : [];
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() ||
    "One team from audit to shipped fix.";
  const eyebrow = data?.eyebrow || "YOUR SEO TEAM";
  const intro = hasRichContent(data?.intro) ? data.intro : DEFAULT_INTRO;
  const relayIntro = hasRichContent(data?.relayIntro)
    ? data.relayIntro
    : DEFAULT_RELAY_INTRO;
  const promisesHeading =
    data?.promisesHeading || "What you can expect from our team";

  return (
    <section className={styles.section} id="team">
      <div className={styles.wrap}>
        <div className={styles.eyebrow}>{eyebrow}</div>
        <h2 className={styles.title}>{heading}</h2>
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
                <h3 className={styles.stepTitle}>{step.title}</h3>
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

        <h3 className={styles.promisesHeading}>{promisesHeading}</h3>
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
      </div>
    </section>
  );
}
