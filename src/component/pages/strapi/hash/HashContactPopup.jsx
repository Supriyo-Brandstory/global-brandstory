"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import styles from "@/style/common/hashContactPopup.module.css";

const SESSION_KEY = "bsg_hash_contact_popup_seen";
const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  company: "",
  services: [],
  help: "",
  marketingConsent: false,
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

function renderPrivacyNotice(notice, policyLabel, policyUrl) {
  const text = String(notice || "").trim();
  if (!text) return null;

  const label = String(policyLabel || "").trim();
  const href = String(policyUrl || "").trim() || "/privacy-policy";

  if (label && text.includes(label)) {
    const [before, after] = text.split(label);
    return (
      <p className={styles.privacy}>
        {before}
        <Link href={href} className={styles.privacyLink}>
          {label}
        </Link>
        {after}
      </p>
    );
  }

  return (
    <p className={styles.privacy}>
      {text}
      {label ? (
        <>
          {" "}
          <Link href={href} className={styles.privacyLink}>
            {label}
          </Link>
        </>
      ) : null}
    </p>
  );
}

export default function HashContactPopup({ data }) {
  const titleId = useId();
  const introId = useId();
  const servicesId = useId();
  const closeBtnRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const eyebrow = data?.eyebrow || "";
  const title = data?.title || "";
  const description = data?.description || "";
  const nameLabel = data?.nameLabel || "";
  const namePlaceholder = data?.namePlaceholder || "";
  const emailLabel = data?.emailLabel || "";
  const emailPlaceholder = data?.emailPlaceholder || "";
  const phoneLabel = data?.phoneLabel || "";
  const phonePlaceholder = data?.phonePlaceholder || "";
  const companyLabel = data?.companyLabel || "";
  const companyPlaceholder = data?.companyPlaceholder || "";
  const servicesLabel = data?.servicesLabel || "";
  const helpLabel = data?.helpLabel || "";
  const helpPlaceholder = data?.helpPlaceholder || "";
  const privacyNotice = data?.privacyNotice || "";
  const privacyPolicyLabel = data?.privacyPolicyLabel || "";
  const privacyPolicyUrl = data?.privacyPolicyUrl || "";
  const marketingConsentLabel = data?.marketingConsentLabel || "";
  const buttonLabel = data?.buttonLabel || "";
  const note = data?.note || "";
  const contactEmail = data?.contactEmail || "";
  const contactPhone = data?.contactPhone || "";
  const phoneNote = data?.phoneNote || "";
  const emailSubject = data?.emailSubject || "";
  const openDelayMs =
    Number.isFinite(Number(data?.openDelayMs)) && Number(data.openDelayMs) >= 0
      ? Number(data.openDelayMs)
      : null;

  const serviceOptions = useMemo(() => {
    const list = Array.isArray(data?.services)
      ? data.services
      : Array.isArray(data?.priorities)
        ? data.priorities
        : [];
    return list.map((item) => item?.title).filter(Boolean);
  }, [data?.services, data?.priorities]);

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
    if (openDelayMs == null || !contactEmail || !title) return undefined;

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
  }, [openDelayMs, contactEmail, title]);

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
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleService = (service) => {
    setFormData((prev) => {
      const selected = prev.services.includes(service)
        ? prev.services.filter((item) => item !== service)
        : [...prev.services, service];
      return { ...prev, services: selected };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!contactEmail) return;
    if (serviceOptions.length > 0 && formData.services.length === 0) return;

    const phone = formData.phone.trim();
    const company = formData.company.trim();
    const help = formData.help.trim();
    const body = [
      "Hi BrandStory, I'd like a free consultation.",
      "",
      "Name: " + formData.name.trim(),
      "Email: " + formData.email.trim(),
      ...(phone ? ["Phone: " + phone] : []),
      ...(company ? ["Company: " + company] : []),
      ...(formData.services.length
        ? ["Services: " + formData.services.join(", ")]
        : []),
      ...(help ? ["How we can help: " + help] : []),
      "Marketing updates: " + (formData.marketingConsent ? "Yes" : "No"),
    ].join("\n");

    window.location.href =
      "mailto:" +
      contactEmail +
      "?subject=" +
      encodeURIComponent(emailSubject || "Free consultation request") +
      "&body=" +
      encodeURIComponent(body);

    closePopup();
  };

  if (!open || !title || !contactEmail) return null;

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
        aria-describedby={description ? introId : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          onClick={closePopup}
          aria-label="Close consultation form"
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
              {nameLabel}
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                type="text"
                placeholder={namePlaceholder}
                required
                autoComplete="name"
                data-clarity-mask="true"
              />
            </label>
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
              {phoneLabel}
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
            <label className={styles.field}>
              {companyLabel}
              <input
                name="company"
                value={formData.company}
                onChange={handleChange}
                type="text"
                placeholder={companyPlaceholder}
                autoComplete="organization"
                data-clarity-mask="true"
              />
            </label>
          </div>

          {serviceOptions.length > 0 ? (
            <fieldset className={styles.services}>
              {servicesLabel ? (
                <legend id={servicesId} className={styles.servicesLabel}>
                  {servicesLabel}
                </legend>
              ) : null}
              <div
                className={styles.servicePills}
                role="group"
                aria-labelledby={servicesLabel ? servicesId : undefined}
              >
                {serviceOptions.map((service) => {
                  const selected = formData.services.includes(service);
                  return (
                    <button
                      key={service}
                      type="button"
                      className={
                        selected
                          ? `${styles.servicePill} ${styles.servicePillActive}`
                          : styles.servicePill
                      }
                      aria-pressed={selected}
                      onClick={() => toggleService(service)}
                    >
                      {selected ? (
                        <span className={styles.check} aria-hidden="true">
                          ✓
                        </span>
                      ) : null}
                      {service}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          <label className={styles.field}>
            {helpLabel}
            <textarea
              name="help"
              value={formData.help}
              onChange={handleChange}
              placeholder={helpPlaceholder}
              rows={4}
              data-clarity-mask="true"
            />
          </label>

          {renderPrivacyNotice(
            privacyNotice,
            privacyPolicyLabel,
            privacyPolicyUrl
          )}

          {marketingConsentLabel ? (
            <label className={styles.consent}>
              <input
                name="marketingConsent"
                type="checkbox"
                checked={formData.marketingConsent}
                onChange={handleChange}
              />
              <span>{marketingConsentLabel}</span>
            </label>
          ) : null}

          <button type="submit" className={styles.submitBtn}>
            {buttonLabel}
          </button>
          {note ? <p className={styles.note}>{note}</p> : null}
        </form>

        {renderPhoneNote(phoneNote, contactPhone)}
      </div>
    </div>
  );
}
