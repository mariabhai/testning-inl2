import Link from "next/link";

export default function Footer({ accountLabel }: { accountLabel: string }) {
  return (
    <footer className="site-footer">
      <div>
        <Link href="/" className="footer-wordmark" aria-label="Knas & Krisp">
          <span aria-hidden="true">Knas</span>
          <span aria-hidden="true" className="footer-wordmark-accent">
            & Krisp
          </span>
        </Link>
        <p className="footer-tagline">Oväntad smak. Oblygt krisp.</p>
      </div>

      <nav className="footer-links" aria-label="Sidfot">
        <div>
          <h2>Snacks</h2>
          <ul>
            <li>
              <Link href="/produkter">Alla smaker</Link>
            </li>
            <li>
              <Link href="/smakguiden">Smakguiden</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2>Knas & Krisp</h2>
          <ul>
            <li>
              <Link href="/var-historia">Vår historia</Link>
            </li>
            <li>
              <Link href="/konto">{accountLabel}</Link>
            </li>
          </ul>
        </div>
      </nav>

      <div className="footer-bottom">
        <p>© 2026 Knas & Krisp</p>
        <p>Gjort för äventyrliga munnar</p>
      </div>
    </footer>
  );
}
