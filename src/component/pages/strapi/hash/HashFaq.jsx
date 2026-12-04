"use client";

import styles from "@/style/common/hashFaq.module.css";
import HashRichText from "./HashRichText";

const REFERENCE_ITEMS = [
  {
    question: "What does BrandStory Global include in its New York SEO services?",
    answer:
      "BrandStory Global offers technical SEO, local SEO, Google Business Profile optimization, service and location page content, ecommerce SEO, link building, and conversion reporting.",
  },
  {
    question: "How much do SEO services in New York cost?",
    answer:
      "Pricing depends on website size, the number of locations, and the technical or content work involved. We discuss your priorities and share a proposal for the recommended scope.",
  },
  {
    question: "How long does SEO take to show results?",
    answer:
      "Many businesses start seeing improvements in three to six months. Timing depends on your starting point, how quickly changes go live, and how competitive the target searches are.",
  },
  {
    question: "Can you help a business with several New York locations?",
    answer:
      "Yes. We can plan distinct location pages and optimize eligible Google Business Profiles. Each page answers branch-specific questions about services, hours, booking, and pickup.",
  },
  {
    question:
      "How do you prepare content for Google AI Overviews and ChatGPT Search?",
    answer:
      "We provide direct answers and put service details, coverage, and documented results where readers can find them. Placement and recommendations vary by query.",
  },
  {
    question: "How do you measure SEO success?",
    answer:
      "We use Google Search Console and GA4 to track relevant clicks and supported conversions such as forms, bookings, and purchases. Where CRM records are available, we also assess lead quality.",
  },
];

function hasRichContent(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return Array.isArray(value) && value.length > 0;
}

export default function HashFaq({ data }) {
  const cmsItems = Array.isArray(data?.items) ? data.items : [];
  const items =
    cmsItems.filter((item) => item?.question || hasRichContent(item?.answer))
      .length > 0
      ? cmsItems.filter(
          (item) => item?.question || hasRichContent(item?.answer)
        )
      : REFERENCE_ITEMS;

  const eyebrow = data?.eyebrow || "FAQ";
  const heading =
    [data?.title, data?.orangeText].filter(Boolean).join(" ").trim() ||
    "Common questions about SEO in New York";

  return (
    <section className={styles.section} id="faq" aria-label="FAQ">
      <div className={styles.layout}>
        <div className={styles.lead}>
          <div className={styles.eyebrow}>{eyebrow}</div>
          <h2 className={styles.title}>{heading}</h2>
          <HashRichText
            content={data?.intro}
            className={styles.intro}
            linkClassName={styles.richLink}
          />
        </div>

        <div className={styles.list}>
          {items.map((item, index) => (
            <details
              key={item?.id || index}
              className={styles.item}
              open={index === 0 || undefined}
            >
              {item?.question ? (
                <summary className={styles.question}>{item.question}</summary>
              ) : null}
              <HashRichText
                content={item?.answer}
                className={styles.answer}
                linkClassName={styles.richLink}
              />
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
