import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="font-heading text-6xl font-bold text-brand-red">404</h1>
      <p className="mt-4 font-heading text-2xl font-bold uppercase">
        Page not found
      </p>
      <p className="mt-2 max-w-md text-brand-gray-500">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-brand-red px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-red/90"
      >
        Back to home
      </Link>
    </div>
  );
}
