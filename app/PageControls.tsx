import Link from "next/link";
import type { ReactNode } from "react";
import "./catalogue.css";
import "./page-controls.css";

// Föregående, Sida X av Y and Nästa, shared by every page with pages. It reads
// no data and trusts page: each page checks its own page first, and shows
// Den sidan finns inte. instead of the controls when it is wrong.
export default function PageControls({
  page,
  pageCount,
  pageHref,
}: {
  page: number;
  pageCount: number;
  pageHref: (page: number) => string;
}) {
  return (
    <nav className="page-controls" aria-label="Sidor">
      <PageLink href={pageHref(page - 1)} disabled={page === 1}>
        Föregående
      </PageLink>
      <p>{`Sida ${page} av ${pageCount}`}</p>
      <PageLink href={pageHref(page + 1)} disabled={page === pageCount}>
        Nästa
      </PageLink>
    </nav>
  );
}

// Föregående or Nästa. A link can't be disabled, so on the first or last
// page it is plain text that looks disabled.
function PageLink({
  href,
  disabled,
  children,
}: {
  href: string;
  disabled: boolean;
  children: ReactNode;
}) {
  if (disabled) {
    return (
      <span className="filter-pill page-controls__disabled">{children}</span>
    );
  }
  return (
    <Link href={href} className="filter-pill">
      {children}
    </Link>
  );
}
