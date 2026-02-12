export default function PageHero({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="bg-brand-black">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <h1 className="font-heading text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm text-white/60">{subtitle}</p>
        )}
        <div className="mt-3 h-1 w-16 bg-brand-red" />
      </div>
    </section>
  );
}
