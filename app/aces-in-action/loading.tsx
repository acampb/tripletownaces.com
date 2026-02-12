export default function Loading() {
  return (
    <>
      {/* Hero skeleton */}
      <section className="bg-brand-black">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="h-9 w-48 animate-pulse rounded bg-white/10" />
          <div className="mt-2 h-4 w-64 animate-pulse rounded bg-white/5" />
          <div className="mt-3 h-1 w-16 bg-brand-red" />
        </div>
      </section>

      {/* Testimonial skeletons */}
      {Array.from({ length: 3 }).map((_, i) => (
        <section
          key={i}
          className={i % 2 === 1 ? "bg-brand-gray-100" : "bg-white"}
        >
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <div className="h-6 w-72 animate-pulse rounded bg-brand-gray-200" />
            <div className="mt-2 h-4 w-48 animate-pulse rounded bg-brand-gray-200" />
            <div className="mt-6 space-y-3">
              <div className="h-4 w-full animate-pulse rounded bg-brand-gray-200" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-brand-gray-200" />
              <div className="h-4 w-4/6 animate-pulse rounded bg-brand-gray-200" />
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
