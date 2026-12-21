import { PageHero } from "./ui";

export function LegalPage({ eyebrow, title, updated, href, children }: { eyebrow: string; title: string; updated: string; href: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={`Last updated ${updated}`} crumbs={[{ href, label: eyebrow }]} />
      <section className="container-x max-w-3xl py-14">
        <div className="prose-clinic text-[16px]">{children}</div>
      </section>
    </>
  );
}
