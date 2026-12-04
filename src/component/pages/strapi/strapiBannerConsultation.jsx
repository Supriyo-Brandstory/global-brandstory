"use client";

import { BlocksRenderer } from "@strapi/blocks-react-renderer";
import Link from "next/link";

function renderBlocksOrText(value) {
  if (!value) return null;
  if (typeof value === "string") {
    return <p>{value}</p>;
  }
  return (
    <BlocksRenderer
      content={value}
      blocks={{
        paragraph: ({ children }) => <p>{children}</p>,
      }}
    />
  );
}

/**
 * New Location Page hero (section.banner-consultation).
 * Does not replace the old section.banner / StrapiBannerLocation.
 */
export default function StrapiBannerConsultation({ data }) {
  const buttons = Array.isArray(data?.buttons) ? data.buttons : [];
  const cardItems = Array.isArray(data?.cardItems) ? data.cardItems : [];
  const cardButton = data?.cardButton;

  return (
    <section className="bg-[#0b0b0b] text-white">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-16 md:grid-cols-[1.4fr_0.9fr] md:items-center md:py-20">
        <div>
          <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
            {data?.sectionHeading}{" "}
            {data?.orangeText ? (
              <span className="text-[#ff5c39]">{data.orangeText}</span>
            ) : null}
          </h1>

          <div className="mb-8 max-w-[58ch] text-lg text-[#ccc]">
            {renderBlocksOrText(data?.bannerPara)}
          </div>

          {buttons.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-3">
              {buttons.map((btn, index) => {
                const href = btn?.buttonUrl || "#";
                const label = btn?.buttonLabel || "Learn more";
                const isOutline = index > 0;
                return (
                  <Link
                    key={`${label}-${index}`}
                    href={href}
                    className={
                      isOutline
                        ? "rounded-full border-2 border-white px-7 py-3.5 font-bold text-white"
                        : "rounded-full bg-[#ce3500] px-7 py-3.5 font-bold text-white shadow-[0_9px_28px_#ff4d1920]"
                    }
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          )}

          {data?.caseStudyLabel && (
            <p className="text-sm text-[#ccc]">
              {data?.caseStudyUrl ? (
                <Link href={data.caseStudyUrl} className="underline underline-offset-4">
                  {data.caseStudyLabel}
                </Link>
              ) : (
                data.caseStudyLabel
              )}
            </p>
          )}
        </div>

        <aside className="rounded-[18px] bg-[#1a1a1a] p-6 text-white shadow-[0_25px_65px_#0005] md:p-8">
          {data?.cardEyebrow && (
            <div className="mb-2 text-xs font-bold tracking-[2px] text-[#ff5c39] uppercase">
              {data.cardEyebrow}
            </div>
          )}
          {data?.cardHeading && (
            <h2 className="mb-3 text-2xl font-bold tracking-tight md:text-[31px]">
              {data.cardHeading}
            </h2>
          )}
          {data?.cardDescription && (
            <p className="mb-4 text-sm text-[#d6d6d6]">{data.cardDescription}</p>
          )}

          {cardItems.length > 0 && (
            <ul className="mb-6 grid list-none gap-2.5 p-0 text-sm text-[#e5e5e5]">
              {cardItems.map((item, index) => (
                <li key={`${item?.text || item}-${index}`} className="flex items-baseline gap-2">
                  <span className="font-extrabold text-[#ff5c39]">✓</span>
                  <span>{item?.text || item}</span>
                </li>
              ))}
            </ul>
          )}

          {cardButton?.buttonLabel && (
            <Link
              href={cardButton.buttonUrl || "/contact-us"}
              className="mb-3 block rounded-full bg-[#ce3500] px-7 py-3.5 text-center font-bold text-white"
            >
              {cardButton.buttonLabel}
            </Link>
          )}

          {data?.phoneText && (
            <p className="text-center text-sm text-[#c5c5c5]">
              Or call{" "}
              <a href={`tel:${String(data.phoneText).replace(/\s+/g, "")}`} className="text-[#ff9b75]">
                {data.phoneText}
              </a>
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
