'use client';

import { useState } from 'react';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="vhdr-main-wrapper">
      <a className="vhdr-brand-link" href="#home" onClick={closeMenu}>
        <img
          alt="Vedayur Healthcare — Sole Source of Hope"
          className="vhdr-brand-img"
          src="/assets/Images/879ba129-e567-4940-92be-0639d165bed9 (1).png"
        />
      </a>

      {/* Hamburger Button */}
      <button
        className={`vhdr-toggle-btn ${isOpen ? 'vhdr-btn-is-active' : ''}`}
        id="vhdrMenuBtn"
        aria-label="Toggle navigation menu"
        onClick={toggleMenu}
      >
        <span className="vhdr-bar"></span>
        <span className="vhdr-bar"></span>
        <span className="vhdr-bar"></span>
      </button>

      {/* Navigation Menu */}
      <nav className={`vhdr-nav-list ${isOpen ? 'vhdr-menu-is-open' : ''}`} id="vhdrNavMenu">
        <a className="vhdr-nav-item vhdr-item-active" href="#home" onClick={closeMenu}>
          Home
        </a>
        <a className="vhdr-nav-item" href="#about" onClick={closeMenu}>
          About Us
        </a>
        <a className="vhdr-nav-item" href="#treatments" onClick={closeMenu}>
          Our Products
        </a>
        <a className="vhdr-nav-item" href="#treatments" onClick={closeMenu}>
          Treatments
        </a>
        <a className="vhdr-nav-item" href="#faq" onClick={closeMenu}>
          FAQs
        </a>
        <a className="vhdr-nav-item" href="#contact" onClick={closeMenu}>
          Contact
        </a>
      </nav>
    </header>
  );
}
