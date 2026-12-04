"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import styles from "@/style/common/hashContactPopup.module.css";

const SESSION_KEY = "bsg_hash_contact_popup_seen";
const DEFAULT_DELAY_MS = 12000;
const DEFAULT_CONTACT_EMAIL = "contact@brandstoryglobal.com";
const DEFAULT_CONTACT_PHONE = "+1 714 599 0207";
const DEFAULT_PRIORITIES = [
  "Generate more qualified enquiries",
  "Improve local visibility and Google Maps rankings",
  "Fix indexing or technical SEO issues",
  "Improve visibility in AI search",
  "Plan a broader SEO campaign",
];

const INITIAL_FORM = {
  email: "",
  phone: "",
  website: "",
  goal: "",
};

function toTelHref(phone) {
  const cleaned = String(phone || "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : undefined;
}

function renderPhoneNote(note, phone) {
  const text = String(note || "").trim();
  const phoneValue = String(phone || "").trim();
  if (!text && !phoneValue) return null;

  if (!phoneValue) {
    return <p className={styles.phone}>{text}</p>;
  }

  const tel = toTelHref(phoneValue);
  if (text.includes(phoneValue)) {
    const [before, after] = text.split(phoneValue);
    return (
      <p className={styles.phone}>
        {before}
        <a href={tel}>{phoneValue}</a>
        {after}
      </p>
    );
  }

  return (
    <p className={styles.phone}>
      {text ? `${text} ` : "You can also call "}
      <a href={tel}>{phoneValue}</a>
      {text.endsWith(".") ? "" : "."}
    </p>
  );
}

export default function HashContactPopup({ data }) {
  const titleId = useId();
  const introId = useId();
  const closeBtnRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const eyebrow = data?.eyebrow || "BRANDSTORY GLOBAL";
  const title = data?.title || "Tell us what you want SEO to achieve";
  const description =
    data?.description ||
    "Share your website and top priority so our New York SEO team can focus on what matters to your business.";
  const emailLabel = data?.emailLabel || "Work email";
  const emailPlaceholder = data?.emailPlaceholder || "you@company.com";
  const phoneLabel = data?.phoneLabel || "Phone number";
  const phonePlaceholder = data?.phonePlaceholder || "+1 (555) 000-0000";
  const websiteLabel = data?.websiteLabel || "Website";
  const websitePlaceholder = data?.websitePlaceholder || "example.com";
  const goalLabel = data?.goalLabel || "What do you want to improve?";
  const goalPlaceholder = data?.goalPlaceholder || "Select your priority";
  const buttonLabel = data?.buttonLabel || "Open email draft";
  const note =
    data?.note || "Review and send the draft from your email app.";
  const contactEmail = data?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const contactPhone = data?.contactPhone || DEFAULT_CONTACT_PHONE;
  const phoneNote = data?.phoneNote || `You can also call ${contactPhone}.`;
  const emailSubject = data?.emailSubject || "SEO enquiry";
  const openDelayMs =
    Number.isFinite(Number(data?.openDelayMs)) && Number(data.openDelayMs) >= 0
      ? Number(data.openDelayMs)
      : DEFAULT_DELAY_MS;

  const priorities = useMemo(() => {
    const fromCms = Array.isArray(data?.priorities)
      ? data.priorities.map((item) => item?.title).filter(Boolean)
      : [];
    return fromCms.length ? fromCms : DEFAULT_PRIORITIES;
  }, [data?.priorities]);

  const markSeen = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  const closePopup = () => {
    markSeen();
    setOpen(false);
  };

  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }
    if (alreadySeen) return undefined;

    let onVisible = null;

    const openWhenVisible = () => {
      if (document.hidden) return;
      setOpen(true);
      markSeen();
    };

    const timer = setTimeout(() => {
      if (!document.hidden) {
        openWhenVisible();
        return;
      }
      onVisible = () => {
        if (document.hidden) return;
        document.removeEventListener("visibilitychange", onVisible);
        onVisible = null;
        openWhenVisible();
      };
      document.addEventListener("visibilitychange", onVisible);
    }, openDelayMs);

    return () => {
      clearTimeout(timer);
      if (onVisible) {
        document.removeEventListener("visibilitychange", onVisible);
      }
    };
  }, [openDelayMs]);

  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const phone = formData.phone.trim();
    const body = [
      "Hi BrandStory, I’d like to discuss SEO for my business.",
      "",
      "Work email: " + formData.email,
      ...(phone ? ["Phone: " + phone] : []),
      "Website: " + formData.website,
      "SEO priority: " + formData.goal,
    ].join("\n");

    window.location.href =
      "mailto:" +
      contactEmail +
      "?subject=" +
      encodeURIComponent(emailSubject) +
      "&body=" +
      encodeURIComponent(body);

    closePopup();
  };

  if (!open) return null;

  return (
    <div
      className={styles.overlay}
      onClick={closePopup}
      role="presentation"
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={introId}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          onClick={closePopup}
          aria-label="Close SEO enquiry form"
        >
          ×
        </button>

        <div className={styles.intro}>
          {eyebrow ? <div className={styles.eyebrow}>{eyebrow}</div> : null}
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {description ? (
            <p id={introId} className={styles.subtitle}>
              {description}
            </p>
          ) : null}
        </div>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
          data-clarity-mask="true"
        >
          <div className={styles.contactFields}>
            <label className={styles.field}>
              {emailLabel}
              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                placeholder={emailPlaceholder}
                required
                autoComplete="email"
                data-clarity-mask="true"
              />
            </label>
            <label className={styles.field}>
              <span>
                {phoneLabel} <small>(optional)</small>
              </span>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                type="tel"
                placeholder={phonePlaceholder}
                autoComplete="tel"
                data-clarity-mask="true"
              />
            </label>
          </div>

          <label className={styles.field}>
            {websiteLabel}
            <input
              name="website"
              value={formData.website}
              onChange={handleChange}
              type="text"
              placeholder={websitePlaceholder}
              required
              autoComplete="url"
              inputMode="url"
              data-clarity-mask="true"
            />
          </label>

          <label className={styles.field}>
            {goalLabel}
            <select
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              required
            >
              <option value="">{goalPlaceholder}</option>
              {priorities.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <button type="submit" className={styles.submitBtn}>
            {buttonLabel} <span aria-hidden="true">→</span>
          </button>
          {note ? <p className={styles.note}>{note}</p> : null}
        </form>

        {renderPhoneNote(phoneNote, contactPhone)}
      </div>
    </div>
  );
}
