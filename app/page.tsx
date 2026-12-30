import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import ProductCard from "@/app/ProductCard";
import StorefrontLoading from "@/app/StorefrontLoading";
import Ticker from "@/app/Ticker";
import { getFeaturedProducts } from "@/lib/products";
import "./catalogue.css";
import "./home.css";

const bannerWords = ["Aldrig tråkigt", "Högljudda smaker", "Rejält krisp"];
const promises = ["Små batcher", "Stor smak", "100% knas"];

export default async function Home({ searchParams }: PageProps<"/">) {
  const { kategori } = await searchParams;

  // Old links to the filtered catalogue used /?kategori=…. They go on to
  // /produkter with every category kept, also repeated ones.
  if (kategori !== undefined) {
    const requested = typeof kategori === "string" ? [kategori] : kategori;
    const params = new URLSearchParams();
    for (const slug of requested) {
      params.append("kategori", slug);
    }
    redirect(`/produkter?${params}`);
  }

  return (
    <Suspense fallback={<StorefrontLoading />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  // A new random draw on every load. An empty shop gives an empty list.
  const featured = await getFeaturedProducts();

  return (
    <main>
      <section className="home-hero">
        <div className="home-hero-text">
          <p className="catalogue-eyebrow">Chips som smakar annorlunda</p>
          <h1>
            Krispa <span className="home-hero-accent">utanför</span> ramarna.
          </h1>
          <p className="home-hero-subheading">
            Oväntade smakkrockar. Rejält krisp. Inte en tråkig tugga.
          </p>
          <a href="#utvalda" className="home-button">
            Börja krispa <span aria-hidden="true">→</span>
          </a>
          <ul className="home-promises">
            {promises.map((promise) => (
              <li key={promise}>{promise}</li>
            ))}
          </ul>
        </div>
        {/* The photo fills its box, and the CSS keeps the box within the
            screen height. fill needs a box with position: relative. */}
        <div className="home-hero-media">
          <Image
            src="/hero/hero-img.jpeg"
            alt="Tre chipspåsar bland chips, jordgubbar, kola, lime och chili på en blå bakgrund."
            fill
            sizes="(min-width: 48rem) 50vw, 100vw"
            priority
            className="home-hero-photo"
          />
        </div>
      </section>

      <Ticker words={bannerWords} />

      <section id="utvalda" className="home-featured">
        <div className="home-featured-heading">
          <div>
            <p className="catalogue-eyebrow">Möt bråkmakarna</p>
            <h2>Knas på påse</h2>
          </div>
          <Link href="/produkter" className="home-all-link">
            Se alla smaker <span aria-hidden="true">→</span>
          </Link>
        </div>

        {featured.length > 0 && (
          <ul className="product-grid">
            {featured.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} linkQuery="?fran=hem" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
