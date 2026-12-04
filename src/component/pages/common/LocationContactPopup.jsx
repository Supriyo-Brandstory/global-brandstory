"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "@/style/common/locationContactPopup.module.css";

const SESSION_KEY = "bsg_location_contact_popup_seen";
const OPEN_DELAY_MS = 12000;
const CONTACT_EMAIL = "contact@brandstoryglobal.com";
const CONTACT_PHONE = "+1 714 599 0207";
const CONTACT_TEL = "+17145990207";

const GOAL_OPTIONS = [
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

export default function LocationContactPopup() {
  const titleId = useId();
  const introId = useId();
  const closeBtnRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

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
    }, OPEN_DELAY_MS);

    return () => {
      clearTimeout(timer);
      if (onVisible) {
        document.removeEventListener("visibilitychange", onVisible);
      }
    };
  }, []);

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
      CONTACT_EMAIL +
      "?subject=" +
      encodeURIComponent("SEO enquiry") +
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
          <div className={styles.eyebrow}>BRANDSTORY GLOBAL</div>
          <h2 id={titleId} className={styles.title}>
            Tell us what you want SEO to achieve
          </h2>
          <p id={introId} className={styles.subtitle}>
            Share your website and top priority so our New York SEO team can
            focus on what matters to your business.
          </p>
        </div>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
          data-clarity-mask="true"
        >
          <div className={styles.contactFields}>
            <label className={styles.field}>
              Work email
              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                placeholder="you@company.com"
                required
                autoComplete="email"
                data-clarity-mask="true"
              />
            </label>
            <label className={styles.field}>
              <span>
                Phone number <small>(optional)</small>
              </span>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                type="tel"
                placeholder="+1 (555) 000-0000"
                autoComplete="tel"
                data-clarity-mask="true"
              />
            </label>
          </div>

          <label className={styles.field}>
            Website
            <input
              name="website"
              value={formData.website}
              onChange={handleChange}
              type="text"
              placeholder="example.com"
              required
              autoComplete="url"
              inputMode="url"
              data-clarity-mask="true"
            />
          </label>

          <label className={styles.field}>
            What do you want to improve?
            <select
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              required
            >
              <option value="">Select your priority</option>
              {GOAL_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <button type="submit" className={styles.submitBtn}>
            Open email draft <span aria-hidden="true">→</span>
          </button>
          <p className={styles.note}>
            Review and send the draft from your email app.
          </p>
        </form>

        <p className={styles.phone}>
          You can also call{" "}
          <a href={`tel:${CONTACT_TEL}`}>{CONTACT_PHONE}</a>.
        </p>
      </div>
    </div>
  );
}
