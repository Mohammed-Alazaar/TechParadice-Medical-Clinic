import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex-1"><section className="container-x flex min-h-[80vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-[8rem] font-extrabold leading-none text-sand-2">404</p>
      <h1 className="mt-2 text-4xl font-extrabold">We couldn&apos;t find that page.</h1>
      <p className="mt-3 max-w-md text-ink-soft">The link may be old or mistyped. Here are some places to start.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Back to home</Link>
        <Link href="/book" className="btn-ghost">Book an appointment</Link>
        <Link href="/contact" className="btn-ghost">Contact us</Link>
      </div>
    </section></main>
  );
}
