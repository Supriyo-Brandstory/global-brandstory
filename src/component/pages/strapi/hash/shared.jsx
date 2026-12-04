import Link from "next/link";

const STRAPI_IMG_BASE = process.env.NEXT_PUBLIC_STRAPI_URL_IMAGE || "";

export function resolveMediaUrl(media) {
  const item = media?.attributes || media;
  const url =
    item?.url ||
    item?.formats?.large?.url ||
    item?.formats?.medium?.url ||
    item?.formats?.small?.url ||
    item?.formats?.thumbnail?.url;

  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const base = STRAPI_IMG_BASE.replace(/\/$/, "");
  return `${base}${url.startsWith("/") ? url : `/${url}`}`;
}

export function normalizeMediaList(logos) {
  if (!logos) return [];
  if (Array.isArray(logos)) return logos;
  if (Array.isArray(logos?.data)) return logos.data;
  return [];
}

export function HashLink({ href, className, children }) {
  const target = href || "#";
  if (/^https?:\/\//i.test(target)) {
    return (
      <a href={target} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={target} className={className}>
      {children}
    </Link>
  );
}

export function SectionShell({ className = "", children, ...rest }) {
  return (
    <section className={className} {...rest}>
      {children}
    </section>
  );
}

export function SectionInner({ children, className = "" }) {
  return (
    <div className={`mx-auto max-w-[1200px] px-6 py-16 md:py-20 ${className}`}>{children}</div>
  );
}

export function SectionHeading({ eyebrow, title, orangeText, intro, className = "" }) {
  const hasHeading = eyebrow || title || orangeText;
  if (!hasHeading && !intro) return null;

  return (
    <header className={`mb-10 max-w-[760px] ${className}`}>
      {eyebrow ? (
        <p className="mb-3 text-xs font-bold tracking-[2px] text-[#ff5c39] uppercase">{eyebrow}</p>
      ) : null}
      {title || orangeText ? (
        <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-white md:text-[43px] md:leading-tight">
          {title}{" "}
          {orangeText ? <span className="text-[#ff5c39]">{orangeText}</span> : null}
        </h2>
      ) : null}
      {intro ? <p className="text-base text-[#ccc] md:text-lg">{intro}</p> : null}
    </header>
  );
}

export function HashButton({ buttonLabel, buttonUrl, variant = "primary", className = "" }) {
  if (!buttonLabel) return null;
  const base =
    variant === "outline"
      ? "rounded-full border-2 border-white px-7 py-3.5 font-bold text-white"
      : "rounded-full bg-[#ce3500] px-7 py-3.5 font-bold text-white shadow-[0_9px_28px_#ff4d1920]";
  return (
    <HashLink href={buttonUrl || "#"} className={`inline-block text-center ${base} ${className}`}>
      {buttonLabel}
    </HashLink>
  );
}

export function Checklist({ items, className = "" }) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return null;

  return (
    <ul className={`grid list-none gap-2.5 p-0 ${className}`}>
      {list.map((item, index) => (
        <li key={item?.id || index} className="flex items-baseline gap-2 text-sm text-[#e5e5e5]">
          <span className="font-extrabold text-[#ff5c39]">✓</span>
          <span>
            {item?.title ? <strong className="font-semibold text-white">{item.title}</strong> : null}
            {item?.title && item?.description ? " — " : null}
            {item?.description || null}
            {!item?.title && !item?.description && item?.text ? item.text : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function CardGrid({ children, columns = 3, className = "" }) {
  const colClass =
    columns === 4
      ? "md:grid-cols-2 lg:grid-cols-4"
      : columns === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-2 lg:grid-cols-3";
  return <div className={`grid gap-4 ${colClass} ${className}`}>{children}</div>;
}

export function HashCard({ children, className = "" }) {
  return (
    <article
      className={`rounded-[14px] border border-[#ffffff10] bg-[#151515] p-6 transition hover:border-[#f15d2280] hover:shadow-[0_15px_32px_#0002] ${className}`}
    >
      {children}
    </article>
  );
}