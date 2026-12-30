import Link from "next/link";
import type { ReactNode } from "react";
import "./admin.css";

const pages = {
  "/admin": "Översikt",
  "/admin/ordrar": "Orderingång",
  "/admin/lager": "Lager",
};

export function AdminPage({
  currentPage,
  children,
}: {
  currentPage: keyof typeof pages;
  children?: ReactNode;
}) {
  return (
    <main className="admin-page">
      <nav className="admin-menu" aria-label="Adminmeny">
        {Object.entries(pages).map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={href === currentPage ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <h1>{pages[currentPage]}</h1>
      {children}
    </main>
  );
}

export function AdminAccessDenied() {
  return (
    <main className="admin-page">
      <h1>Ingen åtkomst</h1>
    </main>
  );
}
