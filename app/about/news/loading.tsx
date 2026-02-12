export default function Loading() {
  return (
    <>
      {/* Hero skeleton */}
      <section className="bg-brand-black">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="h-9 w-44 animate-pulse rounded bg-white/10" />
          <div className="mt-3 h-1 w-16 bg-brand-red" />
        </div>
      </section>

      {/* Article list skeleton */}
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border border-brand-gray-200 p-6"
            >
              <div className="h-5 w-64 animate-pulse rounded bg-brand-gray-200" />
              <div className="mt-2 h-4 w-40 animate-pulse rounded bg-brand-gray-200" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
