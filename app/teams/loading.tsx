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

      {/* Tab pills + content skeleton */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Tab pills */}
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-8 w-24 animate-pulse rounded-full bg-brand-gray-200"
            />
          ))}
        </div>

        {/* Two-column content */}
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div>
            <div className="mb-4 h-6 w-48 animate-pulse rounded bg-brand-gray-200" />
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-4 w-8 animate-pulse rounded bg-brand-gray-200" />
                  <div className="h-4 w-32 animate-pulse rounded bg-brand-gray-200" />
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-4 h-6 w-32 animate-pulse rounded bg-brand-gray-200" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-4 w-20 animate-pulse rounded bg-brand-gray-200" />
                  <div className="h-4 w-40 animate-pulse rounded bg-brand-gray-200" />
                  <div className="h-4 w-24 animate-pulse rounded bg-brand-gray-200" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
