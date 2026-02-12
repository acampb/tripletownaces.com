"use client";

import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="font-heading text-4xl font-bold uppercase text-brand-red">
        Something went wrong
      </h1>
      <p className="mt-4 max-w-md text-brand-gray-500">
        We hit an unexpected error. You can try again or head back to the home page.
      </p>
      <div className="mt-8 flex gap-4">
        <button
          onClick={reset}
          className="rounded-full bg-brand-red px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-red/90"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-brand-gray-200 px-6 py-2 text-sm font-semibold text-brand-black transition-colors hover:border-brand-red hover:text-brand-red"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
