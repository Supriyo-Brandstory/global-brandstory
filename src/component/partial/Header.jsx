"use client";
import React, { useState } from "react";
import { Menu } from "lucide-react";
import HeaderMenu from "./HeaderMenu";
import Link from "next/link";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="header">
      <nav className="headerNav" aria-label="Main navigation">
        <Link href="/" className="brand">
          <img
            src="/images/logo.png"
            alt="BrandStory Global"
            width={132}
            height={34}
            className="headerLogo"
          />
        </Link>

        <button
          className="mobileMenuButton"
          onClick={toggleMobileMenu}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {mobileMenuOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <Menu />
          )}
        </button>

        <HeaderMenu
          mobileMenuOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <Link href="/contact-us" className="contactButton mobile-hidden">
          Contact Us
        </Link>
      </nav>
    </header>
  );
};

export default Header;
