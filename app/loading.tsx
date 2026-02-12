export default function Loading() {
  return (
    <>
      {/* Hero skeleton */}
      <section className="bg-brand-black">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="h-9 w-64 animate-pulse rounded bg-white/10" />
          <div className="mt-3 h-1 w-16 bg-brand-red" />
        </div>
      </section>

      {/* Content skeleton */}
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="space-y-4">
          <div className="h-4 w-full animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-full animate-pulse rounded bg-brand-gray-200" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-brand-gray-200" />
        </div>
      </section>
    </>
  );
}
