"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/style/common/hashStats.module.css";

function parseStatValue(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return null;

  const match = text.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) {
    return { prefix: "", target: null, suffix: text, decimals: 0 };
  }

  const [, prefix, numberPart, suffix] = match;
  const decimals = numberPart.includes(".")
    ? numberPart.split(".")[1].length
    : 0;
  const target = Number(numberPart.replace(/,/g, ""));
  if (!Number.isFinite(target)) {
    return { prefix: "", target: null, suffix: text, decimals: 0 };
  }

  return { prefix, target, suffix, decimals };
}

function formatCounted(value, decimals, useCommas) {
  const fixed =
    decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  if (!useCommas) return fixed;
  const [whole, fraction] = fixed.split(".");
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction != null ? `${withCommas}.${fraction}` : withCommas;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onChange = (event) => setReduced(event.matches);
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);

  return reduced;
}

function AnimatedStatValue({ value, active, reducedMotion }) {
  const useCommas = String(value ?? "").includes(",");
  const [display, setDisplay] = useState(String(value ?? ""));

  useEffect(() => {
    const parsed = parseStatValue(value);

    if (!parsed || parsed.target == null) {
      setDisplay(String(value ?? ""));
      return undefined;
    }

    if (reducedMotion) {
      setDisplay(String(value ?? ""));
      return undefined;
    }

    if (!active) {
      setDisplay(
        `${parsed.prefix}${formatCounted(0, parsed.decimals, useCommas)}${parsed.suffix}`
      );
      return undefined;
    }

    const durationMs = 1100;
    const start = performance.now();
    let frame = 0;

    const tick = (now) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = parsed.target * eased;
      setDisplay(
        `${parsed.prefix}${formatCounted(current, parsed.decimals, useCommas)}${parsed.suffix}`
      );
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(String(value ?? ""));
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, reducedMotion, useCommas, value]);

  return <strong className={styles.value}>{display}</strong>;
}

export default function HashStats({ data }) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || inView) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView, items.length]);

  if (!items.length) return null;

  return (
    <section
      ref={sectionRef}
      className={`${styles.stats} ${inView || reducedMotion ? styles.inView : ""}`}
    >
      <div className={styles.wrap}>
        {items.map((item, index) => (
          <div
            key={item?.id || index}
            className={styles.stat}
            style={{ "--stat-index": index }}
          >
            {item?.value ? (
              <AnimatedStatValue
                value={item.value}
                active={inView}
                reducedMotion={reducedMotion}
              />
            ) : null}
            {item?.label ? (
              <span className={styles.label}>{item.label}</span>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
