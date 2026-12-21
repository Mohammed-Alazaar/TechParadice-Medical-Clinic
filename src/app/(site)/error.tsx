"use client";

import Link from "next/link";

// Never render error.message: it could leak internals. Show the digest only, for support.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="text-4xl font-extrabold">Something went wrong on our side.</h1>
      <p className="mt-3 max-w-md text-ink-soft">Please try again. If it keeps happening, call us on +90 000 000 00 00.</p>
      {error.digest ? <p className="mt-2 text-xs text-mist">Reference: {error.digest}</p> : null}
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={reset} className="btn-primary">Try again</button>
        <Link href="/" className="btn-ghost">Home</Link>
      </div>
    </section>
  );
}
