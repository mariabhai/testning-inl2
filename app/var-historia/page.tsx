import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Ticker from "../Ticker";
import "../editorial.css";

export const metadata: Metadata = {
  title: "Vår historia · Knas & Krisp",
};

const values = ["Nyfikenhet", "Mod", "Maximalt krisp"];

export default function OurStory() {
  return (
    <main>
      <section className="editorial-hero editorial-hero-split">
        <div>
          <p className="editorial-eyebrow">Vår historia</p>
          <h1>Vi tar smak på allvar.</h1>
          <p className="editorial-hero-accent">Men aldrig oss själva.</p>
        </div>
        <Image
          src="/brand/var-historia.jpeg"
          alt="Sju chipspåsar liggandes utspridda på en blå bakgrund."
          width={1264}
          height={848}
          className="editorial-hero-photo editorial-hero-photo-full"
        />
      </section>

      <Ticker words={values} />

      <section className="editorial-story">
        <div>
          <p className="editorial-eyebrow editorial-eyebrow-cobalt">
            Ett gott ”tänk om?”
          </p>
          <h2>Allt började med en konstig idé.</h2>
        </div>
        <div className="editorial-story-text">
          <p>
            Knas &amp; Krisp föddes ur en enkel tanke: chips behöver inte smaka
            som de alltid har gjort. Vi blandar välbekanta råvaror med oväntade
            smaker och låter nyfikenheten bestämma vägen.
          </p>
          <p>
            Resultatet är små batcher med stora personligheter – skapade för dig
            som hellre provar något nytt än tar det vanliga.
          </p>
        </div>
      </section>

      <section className="editorial-promise">
        <p className="editorial-badge" aria-hidden="true">
          K
        </p>
        <div>
          <p className="editorial-eyebrow">Vårt löfte</p>
          <h2>
            <span>Oväntat gott.</span> <span>Varje gång.</span>
          </h2>
        </div>
        <div>
          <p>
            Riktiga råvaror, kompromisslöst krisp och smakkombinationer som
            stannar kvar.
          </p>
          <Link href="/produkter" className="editorial-link">
            Upptäck alla smaker <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
