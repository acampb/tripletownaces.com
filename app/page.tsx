import { getSiteConfig } from "@/lib/content";

export default function Home() {
  const site = getSiteConfig();
  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold">{site.name}</h1>
        <p className="mt-2 text-lg text-zinc-600">{site.tagline}</p>
        <p className="mt-4 text-sm text-zinc-400">
          {site.stats.teams} teams &middot; {site.stats.families} families &middot; Est. {site.stats.founded}
        </p>
      </div>
    </div>
  );
}
