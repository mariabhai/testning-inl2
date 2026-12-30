"use client";

import { useEffect, useRef, useState } from "react";
import NavLink from "./NavLink";
import SearchForm from "./SearchForm";

export default function NavigationMenu({
  accountLabel,
}: {
  accountLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }

    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [open]);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <>
      <button
        ref={button}
        className="menu-toggle"
        type="button"
        aria-label="Meny"
        aria-expanded={open}
        aria-controls="navigation-links"
        onClick={() => setOpen(!open)}
      >
        <span className="menu-icon" aria-hidden="true" />
      </button>
      <div id="navigation-links" className="navigation-links">
        <div className="storefront-links">
          <NavLink href="/produkter" onNavigate={closeMenu}>
            Alla smaker
          </NavLink>
          <NavLink href="/var-historia" onNavigate={closeMenu}>
            Vår historia
          </NavLink>
          <NavLink href="/smakguiden" onNavigate={closeMenu}>
            Smakguiden
          </NavLink>
        </div>
        <SearchForm />
        <NavLink href="/konto" onNavigate={closeMenu}>
          {accountLabel}
        </NavLink>
      </div>
    </>
  );
}
