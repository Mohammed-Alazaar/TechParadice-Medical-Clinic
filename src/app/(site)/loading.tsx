export default function Loading() {
  return (
    <div className="container-x py-24" role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="h-6 w-40 animate-pulse rounded-full bg-sand-2" />
      <div className="mt-6 h-14 w-3/4 animate-pulse rounded-2xl bg-sand-2" />
      <div className="mt-4 h-5 w-1/2 animate-pulse rounded-full bg-sand-2" />
    </div>
  );
}
