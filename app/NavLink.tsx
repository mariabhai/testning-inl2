"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function NavLink({
  href,
  children,
  onNavigate,
}: {
  href: string;
  children: ReactNode;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isWithinSection = pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={
        pathname === href ? "page" : isWithinSection ? "location" : undefined
      }
      onNavigate={onNavigate}
    >
      {children}
    </Link>
  );
}
