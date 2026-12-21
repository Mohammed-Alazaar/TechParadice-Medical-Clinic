import type { Metadata } from "next";
import Link from "next/link";
import { articles, formatDate } from "@/lib/data";
import { CtaBand, PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Health hub", description: "Practical, evidence-based health advice written by Aster doctors." };

export default function BlogPage() {
  const [first, ...rest] = articles;
  return (
    <>
      <PageHero eyebrow="Health hub" title="Clear advice from our doctors." intro="Practical, evidence-based articles written and reviewed by Aster physicians. No jargon, no scare stories." crumbs={[{ href: "/blog", label: "Health hub" }]} />
      <section className="container-x py-16">
        <Link href={`/blog/${first.slug}`} className="group grid overflow-hidden rounded-[2rem] bg-ink text-white lg:grid-cols-2">
          <div className="relative min-h-64 bg-brand">
            <div className="grid-lines-dark absolute inset-0" aria-hidden="true" />
            <span className="absolute bottom-8 left-8 font-display text-8xl font-extrabold text-mint/60">120/80</span>
          </div>
          <div className="p-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-mint">Featured · {first.category}</span>
            <h2 className="mt-4 text-3xl font-extrabold group-hover:text-mint">{first.title}</h2>
            <p className="mt-3 text-white/65">{first.excerpt}</p>
            <p className="mt-8 text-sm text-white/50">{first.author} · {formatDate(first.date)} · {first.readMinutes} min read</p>
          </div>
        </Link>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <Link key={a.slug} href={`/blog/${a.slug}`} className="card group flex flex-col p-7 transition hover:border-brand/30">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand">{a.category}</span>
              <h3 className="mt-3 text-xl font-bold group-hover:text-brand">{a.title}</h3>
              <p className="mt-2 flex-1 text-sm text-ink-soft">{a.excerpt}</p>
              <p className="mt-6 text-xs text-mist">{a.author} · {formatDate(a.date)} · {a.readMinutes} min read</p>
            </Link>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
