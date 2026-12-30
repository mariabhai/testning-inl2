"use client";

import { usePathname, useSearchParams } from "next/navigation";

// The search field in the header and the mobile menu. The form itself needs
// no JavaScript: it opens /sok?q=…. The hooks only read the URL, because the
// layout around it can't: the field shows the current term on /sok, and is
// left out in the checkout.
export default function SearchForm() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (pathname === "/kassa" || pathname.startsWith("/kassa/")) {
    return null;
  }

  const term = pathname === "/sok" ? (searchParams.get("q") ?? "") : "";

  // On desktop only the magnifying glass shows until the field has focus.
  // The label is that closed icon: clicking it puts the cursor in the field,
  // and the CSS in globals.css then opens the bar.
  // required stops an empty search, and the pattern one with only spaces.
  // The key makes a new field when the term changes, so it never shows an
  // old term.
  return (
    <search className="search-form">
      <form action="/sok">
        <label htmlFor="search-field">
          <span className="search-icon" aria-hidden="true" />
          <span className="sr-only">Sök smaker</span>
        </label>
        <input
          key={term}
          id="search-field"
          type="search"
          name="q"
          defaultValue={term}
          aria-label="Sök smaker"
          placeholder="Sök smaker"
          required
          maxLength={50}
          pattern=".*\S.*"
          title="Skriv vad du vill söka efter."
        />
        {/* Pressing the button would take focus from the field and close the
            bar before the click counts, so the field keeps its focus. */}
        <button
          type="submit"
          aria-label="Sök"
          onMouseDown={(event) => event.preventDefault()}
        >
          <span className="search-icon" aria-hidden="true" />
        </button>
      </form>
    </search>
  );
}
