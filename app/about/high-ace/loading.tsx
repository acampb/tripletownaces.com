export default function Loading() {
  return (
    <>
      {/* Hero skeleton */}
      <section className="bg-brand-black">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="h-9 w-44 animate-pulse rounded bg-white/10" />
          <div className="mt-2 h-4 w-52 animate-pulse rounded bg-white/5" />
          <div className="mt-3 h-1 w-16 bg-brand-red" />
        </div>
      </section>

      {/* Prose content skeleton */}
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="space-y-4">
          <div className="h-5 w-3/4 animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-full animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-full animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-brand-gray-200" />
          <div className="mt-6 h-5 w-1/2 animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-full animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-brand-gray-200" />
        </div>
      </section>
    </>
  );
}
