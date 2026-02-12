"use client";

import Image from "next/image";
import { useState, useEffect, useCallback, useRef } from "react";

const teamImages = Array.from({ length: 41 }, (_, i) => {
  const num = String(i + 1).padStart(3, "0");
  return `/images/team-${num}.png`;
});

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function ImageCarousel() {
  const [order, setOrder] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: client-only shuffle to avoid hydration mismatch
    setOrder(shuffle(teamImages));
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (order.length === 0) return;
      // Wrap around
      const next =
        ((index % teamImages.length) + teamImages.length) % teamImages.length;
      setCurrent((c) => {
        setPrev(c);
        return next;
      });
      // Clear any existing fade-out timer
      if (transitionRef.current) clearTimeout(transitionRef.current);
      transitionRef.current = setTimeout(() => setPrev(null), 1200);
    },
    [order],
  );

  const advance = useCallback(() => {
    setCurrent((c) => {
      setPrev(c);
      return (c + 1) % teamImages.length;
    });
    if (transitionRef.current) clearTimeout(transitionRef.current);
    transitionRef.current = setTimeout(() => setPrev(null), 1200);
  }, []);

  // Reset the auto-advance timer (used after manual navigation)
  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(advance, 4000);
  }, [advance]);

  const handlePrev = useCallback(() => {
    goTo(current - 1);
    resetTimer();
  }, [current, goTo, resetTimer]);

  const handleNext = useCallback(() => {
    goTo(current + 1);
    resetTimer();
  }, [current, goTo, resetTimer]);

  // Auto-advance timer — pauses on hover
  useEffect(() => {
    if (order.length === 0) return;
    if (paused) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    timerRef.current = setInterval(advance, 4000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [order, advance, paused]);

  // Clean up transition timer on unmount
  useEffect(() => {
    return () => {
      if (transitionRef.current) clearTimeout(transitionRef.current);
    };
  }, []);

  if (order.length === 0) {
    return (
      <div className="aspect-[3/2] w-full rounded-lg bg-brand-gray-100" />
    );
  }

  return (
    <div
      className="group relative aspect-[3/2] w-full overflow-hidden rounded-lg bg-brand-black shadow-lg"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Previous image (fading out) */}
      {prev !== null && (
        <Image
          key={order[prev]}
          src={order[prev]}
          alt="Tripletown Aces team photo"
          fill
          sizes="(max-width: 768px) 100vw, 800px"
          className="object-contain opacity-0 transition-opacity duration-1000"
        />
      )}

      {/* Current image (fading in) */}
      <Image
        key={order[current]}
        src={order[current]}
        alt="Tripletown Aces team photo"
        fill
        sizes="(max-width: 768px) 100vw, 800px"
        className="animate-fade-in object-contain"
        priority={current === 0}
      />

      {/* Prev arrow */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous image"
        className="absolute top-1/2 left-3 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white opacity-100 backdrop-blur-sm transition-opacity md:opacity-0 md:group-hover:opacity-100"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      {/* Next arrow */}
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next image"
        className="absolute top-1/2 right-3 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white opacity-100 backdrop-blur-sm transition-opacity md:opacity-0 md:group-hover:opacity-100"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </button>

      {/* Counter */}
      <div className="absolute right-0 bottom-0 left-0 z-10 flex justify-center pb-3">
        <span className="rounded-full bg-black/40 px-3 py-1 text-xs tabular-nums text-white/70 backdrop-blur-sm">
          {current + 1} / {teamImages.length}
        </span>
      </div>
    </div>
  );
}
