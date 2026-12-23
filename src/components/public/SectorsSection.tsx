import { useEffect, useRef, useState } from "react";

import Reveal from "./Reveal";
import { useTaxonomy } from "../../hooks/useTaxonomy";

export default function SectorsSection() {
  const { sectors, loading, error } = useTaxonomy();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  /* ---------- Scroll state detection ---------- */
  const updateScrollState = () => {
    const el = scrollerRef.current;
    if (!el) return;

    const scrollLeft = el.scrollLeft;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < maxScroll - 4);

    const cards = Array.from(el.children) as HTMLElement[];
    const center = scrollLeft + el.clientWidth / 2;
    let nearest = 0;
    let nearestDist = Infinity;
    cards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - center);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = i;
      }
    });
    setActiveIndex(nearest);
  };

  useEffect(() => {
    updateScrollState();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [sectors]);

  /* ---------- Scroll helpers ---------- */
  const scrollByCard = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const firstCard = el.children[0] as HTMLElement | undefined;
    const step = firstCard ? firstCard.offsetWidth + 16 : el.clientWidth * 0.6;
    el.scrollBy({ left: step * dir, behavior: "smooth" });
  };

  const scrollToIndex = (idx: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.children[idx] as HTMLElement | undefined;
    if (!card) return;
    const target =
      card.offsetLeft - el.clientWidth / 2 + card.offsetWidth / 2;
    el.scrollTo({ left: target, behavior: "smooth" });
  };

  /* ---------- Center the middle card on mount ---------- */
  useEffect(() => {
    if (!loading && sectors.length > 0 && scrollerRef.current) {
      const centerIdx = Math.floor(sectors.length / 2);
      scrollToIndex(centerIdx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, sectors.length]);

  return (
    <section
      id="sectors"
      className="relative overflow-hidden border-b"
      style={{
        borderColor: "var(--public-line)",
        background: "#F1EBE2",
      }}
    >
      {/* Soft corner botanical wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 40% 60% at 0% 0%, rgba(217,169,78,0.08), transparent 60%), radial-gradient(ellipse 40% 60% at 100% 100%, rgba(217,169,78,0.06), transparent 60%)",
        }}
      />

      {/* ---------- Header ---------- */}
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-12 text-center sm:px-10 sm:pt-20">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.24em]"
          style={{ color: "rgba(24,26,22,0.55)" }}
        >
          Our sectors
        </p>
        <h2
          className="mt-3 text-[clamp(26px,6vw,50px)] leading-[1.05] tracking-tight"
          style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 500,
            color: "rgba(24,26,22,0.9)",
          }}
        >
          Where we're building the bench
        </h2>
        <p
          className="mx-auto mt-3 max-w-[52ch] text-[13.5px] leading-relaxed sm:text-[14.5px]"
          style={{ color: "rgba(24,26,22,0.62)" }}
        >
          {sectors.length} sectors actively tracking external talent right
          now — explore the kinds of roles we see in each.
        </p>
      </div>

      {/* ==================== CAROUSEL ==================== */}
      <div className="relative mt-8 pb-10 sm:mt-12 sm:pb-16">
        {/* Left arrow */}
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          disabled={!canScrollLeft}
          aria-label="Scroll left"
          className="
            absolute left-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2
            items-center justify-center rounded-full
            transition-all duration-200 hover:-translate-y-1/2 hover:scale-105
            disabled:cursor-not-allowed disabled:opacity-30 sm:flex sm:left-6
          "
          style={{
            background: "var(--public-paper)",
            color: "rgba(24,26,22,0.75)",
            boxShadow: "0 8px 20px -10px rgba(24,26,22,0.35)",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Right arrow */}
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          disabled={!canScrollRight}
          aria-label="Scroll right"
          className="
            absolute right-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2
            items-center justify-center rounded-full
            transition-all duration-200 hover:-translate-y-1/2 hover:scale-105
            disabled:cursor-not-allowed disabled:opacity-30 sm:flex sm:right-6
          "
          style={{
            background: "var(--public-paper)",
            color: "rgba(24,26,22,0.75)",
            boxShadow: "0 8px 20px -10px rgba(24,26,22,0.35)",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* ============ Scroller ============ */}
        {loading && (
          <div className="mx-auto flex max-w-[1320px] gap-3 overflow-hidden px-5 sm:gap-4 sm:px-10">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-[360px] w-[72vw] max-w-[240px] shrink-0 rounded-3xl sm:h-[420px] sm:w-[240px] sm:max-w-none"
                style={{
                  background: "rgba(24,26,22,0.05)",
                  animation: `sectorSkeleton 1.4s ${
                    i * 140
                  }ms ease-in-out infinite`,
                }}
              />
            ))}
          </div>
        )}

        {!loading && sectors.length > 0 && (
          <div
            ref={scrollerRef}
            className="
              flex snap-x snap-mandatory gap-3 overflow-x-auto
              scroll-smooth px-5 pb-2 pt-3 sm:gap-5 sm:px-10 sm:pt-4
              md:px-[calc((100%-1320px)/2+2.5rem)]
            "
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {sectors.map((sector, i) => (
              <SectorCard
                key={sector.name}
                sector={sector}
                index={i}
                isCenter={i === activeIndex}
                isNeighbor={
                  i === activeIndex - 1 || i === activeIndex + 1
                }
              />
            ))}
          </div>
        )}

        {!loading && sectors.length === 0 && !error && (
          <p
            className="px-6 text-center text-[14px]"
            style={{ color: "rgba(24,26,22,0.55)" }}
          >
            No sectors yet.
          </p>
        )}

        {!loading && error && (
          <p
            className="px-6 text-center text-[11px]"
            style={{ color: "rgba(24,26,22,0.4)" }}
          >
            Showing default sectors.
          </p>
        )}

        {/* ============ Dot pagination ============ */}
        {!loading && sectors.length > 0 && (
          <div className="mt-6 flex items-center justify-center gap-2 sm:mt-8">
            {sectors.map((sector, i) => (
              <button
                key={sector.name}
                type="button"
                onClick={() => scrollToIndex(i)}
                aria-label={`Go to ${sector.name}`}
                className="transition-all duration-300"
                style={{
                  width: i === activeIndex ? 22 : 8,
                  height: 8,
                  borderRadius: 999,
                  background:
                    i === activeIndex
                      ? "rgba(24,26,22,0.75)"
                      : "rgba(24,26,22,0.2)",
                }}
              />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes sectorSkeleton {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.5; }
        }
        #sectors .snap-x::-webkit-scrollbar {
          display: none;
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
          #sectors .snap-x { scroll-behavior: auto !important; }
        }
      `}</style>
    </section>
  );
}

/* ============================================================
   SectorCard — same style as before, responsive only
   ============================================================ */
function SectorCard({
  sector,
  index,
  isCenter,
  isNeighbor,
}: {
  sector: { name: string; roles: string[] };
  index: number;
  isCenter: boolean;
  isNeighbor: boolean;
}) {
  const badges = ["NEW", "TRENDING", "BEST SELLER", "POPULAR"];
  const badge = badges[index % badges.length];

  const scale = isCenter ? 1 : isNeighbor ? 0.96 : 0.92;

  return (
    <article
      className="group relative shrink-0 snap-center"
      style={{
        width: "clamp(200px, 76vw, 268px)",
        transform: `scale(${scale})`,
        transformOrigin: "center center",
        transition: "transform 500ms cubic-bezier(.22,1,.36,1)",
      }}
    >
      <div
        className="
          relative flex h-[360px] flex-col overflow-hidden rounded-3xl
          transition-all duration-500
          hover:-translate-y-1
          sm:h-[420px]
        "
        style={{
          background: "var(--public-paper)",
          boxShadow: isCenter
            ? "0 30px 60px -30px rgba(24,26,22,0.35), 0 0 0 1px rgba(24,26,22,0.04)"
            : "0 10px 30px -20px rgba(24,26,22,0.25)",
        }}
      >
        {/* ---------- Badge + heart row ---------- */}
        <div className="flex items-center justify-between px-4 pt-4">
          <span
            className="rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em]"
            style={{
              background: "rgba(24,26,22,0.06)",
              color: "rgba(24,26,22,0.7)",
            }}
          >
            {badge}
          </span>
          <button
            type="button"
            aria-label="Favourite"
            className="flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-[rgba(24,26,22,0.06)]"
            style={{ color: "rgba(24,26,22,0.4)" }}
            onClick={(e) => e.preventDefault()}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        </div>

        {/* ---------- Sector "product" visual — circular ordinal badge ---------- */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(217,169,78,0.14), transparent 65%)",
            }}
          />

          <div
            className="
              relative flex h-28 w-28 items-center justify-center rounded-full
              transition-transform duration-500 group-hover:scale-105
              sm:h-32 sm:w-32
            "
            style={{
              background:
                "linear-gradient(135deg, rgba(217,169,78,0.16), rgba(31,74,68,0.08))",
              border: "1px solid rgba(217,169,78,0.3)",
              boxShadow:
                "0 12px 30px -12px rgba(217,169,78,0.4), inset 0 2px 8px rgba(255,255,255,0.4)",
            }}
          >
            <span
              className="text-[38px] font-semibold tabular-nums sm:text-[44px]"
              style={{
                fontFamily: "'Fraunces', serif",
                color: "rgba(24,26,22,0.75)",
                letterSpacing: "-0.02em",
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.5), transparent 55%)",
              }}
            />
          </div>
        </div>

        {/* ---------- Card body ---------- */}
        <div className="px-4 pb-4">
          <h3
            className="text-[16px] font-semibold leading-tight tracking-tight"
            style={{
              fontFamily: "'Fraunces', serif",
              color: "rgba(24,26,22,0.9)",
            }}
          >
            {sector.name}
          </h3>

          <p
            className="mt-1.5 line-clamp-2 text-[12px] leading-snug"
            style={{ color: "rgba(24,26,22,0.6)" }}
          >
            {sector.roles.slice(0, 3).join(", ")}
            {sector.roles.length > 3 ? "…" : ""}
          </p>

          <div className="mt-3 flex items-center gap-1.5 text-[11px]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-3 w-3"
              style={{ color: "var(--public-gold)" }}
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span style={{ color: "rgba(24,26,22,0.75)", fontWeight: 500 }}>
              {sector.roles.length}
            </span>
            <span style={{ color: "rgba(24,26,22,0.5)" }}>
              roles tracked
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span
              className="text-[17px] font-semibold tabular-nums"
              style={{
                fontFamily: "'Fraunces', serif",
                color: "rgba(24,26,22,0.9)",
              }}
            >
              #{String(index + 1).padStart(2, "0")}
            </span>

            <a
              href="#apply"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById("apply")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              aria-label={`Join the pool for ${sector.name}`}
              className="
                group/cta flex h-9 w-9 items-center justify-center rounded-full
                transition-all duration-300 hover:-translate-y-0.5
                hover:shadow-[0_8px_20px_-8px_rgba(31,74,68,0.5)]
              "
              style={{
                background: "var(--public-teal)",
                color: "var(--public-paper)",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}