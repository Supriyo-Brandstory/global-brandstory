"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import styles from "@/style/common/hashHeader.module.css";

const MENU = [
  {
    label: "I Want To...",
    links: [
      { href: "#consultation-details", label: "Book a Consultation" },
      { href: "#pricing", label: "Explore Pricing" },
      { href: "#faq", label: "Read FAQs" },
    ],
  },
  {
    label: "Company",
    links: [
      { href: "#why", label: "Why BrandStory" },
      { href: "#team", label: "Meet the Team" },
    ],
  },
  {
    label: "What We Do",
    links: [
      { href: "#services", label: "SEO Services" },
      { href: "#process", label: "Our SEO Process" },
    ],
  },
  {
    label: "Who We Help",
    links: [
      { href: "#new-york", label: "New York Businesses" },
      { href: "#boroughs", label: "New York Boroughs" },
    ],
  },
  {
    label: "Industries",
    links: [{ href: "#industries", label: "Industries We Serve" }],
  },
];

export default function HashHeader() {
  const menuRef = useRef(null);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return undefined;

    const onClick = (event) => {
      const openMenu = menu.querySelector("details[open]");
      if (
        openMenu &&
        (!openMenu.contains(event.target) || event.target.closest("a"))
      ) {
        openMenu.open = false;
      }
    };

    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      const openMenu = menu.querySelector("details[open]");
      if (!openMenu) return;
      openMenu.open = false;
      openMenu.querySelector("summary")?.focus();
    };

    document.addEventListener("click", onClick);
    menu.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick);
      menu.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link href="#home" className={styles.brand}>
          <img
            className={styles.logo}
            src="/images/logo.png"
            alt="BrandStory Global"
            width={132}
            height={34}
          />
        </Link>

        <div className={styles.menu} ref={menuRef}>
          {MENU.map((item) => (
            <details key={item.label} name="main-menu">
              <summary className={styles.summary}>{item.label}</summary>
              <div className={styles.dropdown}>
                {item.links.map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                ))}
              </div>
            </details>
          ))}
          <a className={styles.menuLink} href="#results">
            Case Studies
          </a>
        </div>

        <a
          className={styles.contact}
          href="https://brandstoryglobal.com/contact-us"
          target="_blank"
          rel="noopener noreferrer"
        >
          Contact Us
        </a>
      </nav>
    </header>
  );
}
