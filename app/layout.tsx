import type { Metadata } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/supabase/server";
import CartBadge from "./cart/CartBadge";
import { CartProvider } from "./cart/CartProvider";
import Footer from "./Footer";
import NavigationMenu from "./NavigationMenu";
import NavLink from "./NavLink";
import "./globals.css";

const archivoBlack = localFont({
  src: "./fonts/archivo-black.woff2",
  variable: "--font-archivo-black",
  weight: "400",
  display: "swap",
});

const dmSans = localFont({
  src: "./fonts/dm-sans.woff2",
  variable: "--font-dm-sans",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Knas & Krisp",
  description: "Oväntad smak. Oblygt krisp.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const accountLabel = (await getCurrentUser()) ? "Konto" : "Logga in";

  return (
    <html lang="sv" className={`${archivoBlack.variable} ${dmSans.variable}`}>
      <body>
        <CartProvider>
          <header>
            <nav className="site-navigation" aria-label="Huvudnavigation">
              <Link href="/" className="wordmark">
                <Image
                  src="/brand/wordmark-light.svg"
                  alt="Knas & Krisp"
                  width={94}
                  height={42}
                />
              </Link>
              <NavigationMenu accountLabel={accountLabel} />
              <span className="cart-link">
                <NavLink href="/varukorg">
                  <span className="cart-icon" aria-hidden="true" />
                  <span className="sr-only md:not-sr-only">Varukorg</span>
                  <CartBadge />
                </NavLink>
              </span>
            </nav>
          </header>
          {children}
          <Footer accountLabel={accountLabel} />
        </CartProvider>
      </body>
    </html>
  );
}
