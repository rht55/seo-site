import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import Spotlight from "../components/Spotlight";
import { Accent } from "../components/Inline";
import { home } from "../content";
import type { Tile } from "../content/types";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  const tiles: Tile[] = home.tiles ?? [];
  return (
    <>
      <section className="relative pt-16 sm:pt-24">
        <div className="glow" aria-hidden />
        <div className="grid-lines pointer-events-none absolute inset-x-0 -top-6 h-[60vh]" aria-hidden />
        <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <p className="eyebrow">{home.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              <Accent text={home.headline} />
            </h1>
            {(home.intro ?? []).map((p) => (
              <p key={p} className="mt-6 max-w-xl text-lg text-muted first:mt-6 [&:not(:first-of-type)]:mt-4">
                {p}
              </p>
            ))}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/work"
                className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition hover:opacity-90"
              >
                {home.primaryCta} <span aria-hidden>→</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center rounded-full border hairline px-5 py-2.5 text-sm font-medium transition hover:border-accent"
              >
                {home.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border hairline shadow-2xl shadow-black/30">
              <Image
                src="/richard-talbot.jpg"
                alt={home.photoAlt}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 90vw, 480px"
                priority
              />
            </div>
            {home.sticker ? <span className="sticker absolute -left-3 top-6 sm:-left-6">{home.sticker}</span> : null}
          </div>
        </div>
      </section>

      <ul className={`reveal mt-20 grid gap-4 sm:grid-cols-2 ${tiles.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
        {tiles.map((t) => (
          <Spotlight key={t.big} as="li" className="rounded-2xl">
            <Link href={t.href ?? "/work"} className="flex h-full flex-col p-5">
              <span className="font-mono text-2xl font-semibold tabular-nums">{t.big}</span>
              <span className="mt-1 flex-1 text-sm text-muted">{t.small}</span>
              <span className="mt-4 text-sm text-accent" aria-hidden>
                See it →
              </span>
            </Link>
          </Spotlight>
        ))}
      </ul>
    </>
  );
}
