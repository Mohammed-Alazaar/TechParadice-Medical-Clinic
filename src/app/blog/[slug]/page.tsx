import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { articles, doctors, formatDate, getArticle } from "@/lib/data";
import { CtaBand, JsonLd } from "@/components/ui";
import { getNonce } from "@/lib/nonce";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  return a ? { title: a.title, description: a.excerpt, openGraph: { type: "article", publishedTime: a.date } } : { title: "Article not found" };
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const author = doctors.find((d) => d.name === a.author);
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 2);
  const nonce = await getNonce();
  return (
    <>
      <article className="container-x max-w-3xl py-16">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-brand"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Health hub</Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-brand">{a.category}</p>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{a.title}</h1>
        <p className="mt-4 text-lg text-ink-soft">{a.excerpt}</p>
        <div className="mt-8 flex items-center gap-3 border-y border-ink/8 py-5 text-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink font-display font-bold text-mint">{author?.initials ?? "A"}</span>
          <div>
            <p className="font-semibold">{author ? <Link href={`/doctors/${author.slug}`} className="hover:text-brand">{a.author}</Link> : a.author}</p>
            <p className="text-mist"><time dateTime={a.date}>{formatDate(a.date)}</time> · {a.readMinutes} min read · Medically reviewed</p>
          </div>
        </div>
        <div className="prose-clinic mt-8 text-[17px]">
          {a.body.map((b, i) => (
            <section key={i}>
              {b.heading ? <h2>{b.heading}</h2> : null}
              {b.paragraphs.map((p) => <p key={p}>{p}</p>)}
              {b.list ? <ul>{b.list.map((l) => <li key={l}>{l}</li>)}</ul> : null}
            </section>
          ))}
        </div>
        <aside className="mt-12 rounded-2xl bg-white p-6 text-sm text-ink-soft">
          This article is general information, not a diagnosis. If you&apos;re worried about your health, <Link href="/book" className="font-semibold text-brand underline">book an appointment</Link> or call 112 in an emergency.
        </aside>
      </article>
      <section className="container-x max-w-3xl pb-8">
        <h2 className="mb-5 text-2xl font-extrabold">Keep reading</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {more.map((m) => (
            <Link key={m.slug} href={`/blog/${m.slug}`} className="card p-6 hover:border-brand/30"><span className="text-xs font-semibold uppercase tracking-widest text-brand">{m.category}</span><p className="mt-2 font-display text-lg font-bold">{m.title}</p></Link>
          ))}
        </div>
      </section>
      <CtaBand />
      <JsonLd nonce={nonce} data={{ "@context": "https://schema.org", "@type": "MedicalWebPage", headline: a.title, datePublished: a.date, author: { "@type": "Physician", name: a.author }, lastReviewed: a.date }} />
    </>
  );
}
