import { useEffect, useRef, useState } from "react";

import { CONFIG } from "./config";
import Reveal from "./Reveal";
import { useApplyModal } from "../apply/ApplyModalContext";
import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";
import type { PublicStats, VetHabeshaProfile, Partner } from "../../types";
import PromoVideoModal from "../aboutus/PromoVideoModal";
import mainBg from "../../assets/main_bg.jpg";

interface HeroProps {
  onProcessClick: () => void;
}

const HERO_VIDEO =
  "https://cdn.coverr.co/videos/coverr-a-team-working-together-in-an-office-1584/1080p.mp4";

const HERO_POSTER = mainBg;

function useCountUp(target: number | null, duration = 1500) {
  const [value, setValue] = useState(0);
  const raf = useRef<number | null>(null);
  const start = useRef<number | null>(null);

  useEffect(() => {
    if (target === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    start.current = null;
    const tick = (ts: number) => {
      if (start.current === null) start.current = ts;
      const p = Math.min((ts - start.current) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, [target, duration]);

  return value;
}

export default function Hero({ onProcessClick }: HeroProps) {
  const { open: openApply } = useApplyModal();
  const { data: stats, loading: statsLoading } = useData<PublicStats>(
    endpoints.accounts.publicStats,
  );
  const { data: profile } = useData<VetHabeshaProfile>(
    endpoints.aboutus.vetHabeshaProfile,
  );
  const {
    data: partners,
    loading: partnersLoading,
  } = useData<Partner[]>(endpoints.aboutus.partners);

  const companies = useCountUp(statsLoading ? null : stats?.companies ?? null);
  const candidates = useCountUp(
    statsLoading ? null : stats?.candidates ?? null,
  );

  const partnerList = partners ?? [];
  const slides = partnerList.map((p) => ({
    title: p.name,
    tagline: p.tagline,
    logo: p.logo_url || null,
    backdrop: mainBg,
    website: p.website,
  }));

  const hasSlides = slides.length > 0;
  const [activeThumb, setActiveThumb] = useState(0);
  const [promoOpen, setPromoOpen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const safeIndex = hasSlides ? activeThumb % slides.length : 0;
  const slide = hasSlides ? slides[safeIndex] : null;

  useEffect(() => {
    setImgLoaded(false);
  }, [safeIndex]);

  useEffect(() => {
    if (!hasSlides) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = setInterval(() => {
      setActiveThumb((i) => (i + 1) % slides.length);
    }, 4500);
    return () => clearInterval(id);
  }, [hasSlides, slides.length]);

  const heroLoading = partnersLoading || !hasSlides;

  /* ============================================================
     Shared carousel content — reused inside hero (desktop) and
     below hero (mobile)
     ============================================================ */
  const carouselContent = (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      {/* Next partner pill */}
      <div
        className="flex w-full items-center gap-2.5 rounded-full px-2.5 py-1.5 pr-3 backdrop-blur-md sm:w-auto sm:gap-4 sm:py-2 sm:pl-4 sm:pr-5"
        style={{ background: "rgba(10,12,10,0.55)" }}
      >
        <span className="relative h-9 w-14 shrink-0 overflow-hidden rounded-full bg-white sm:h-14 sm:w-20">
          {slide?.logo && (
            <img
              key={safeIndex}
              src={slide.logo}
              alt=""
              className="h-full w-full object-contain p-1"
              style={{ animation: "thumbIn 500ms ease-out both" }}
            />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <p
            className="text-[9.5px] font-medium uppercase tracking-[0.16em] sm:text-[10.5px]"
            style={{ color: "rgba(246,243,236,0.6)" }}
          >
            Next partner
          </p>
          <p
            className="mt-0.5 truncate text-[12px] font-semibold sm:text-[13px]"
            style={{ color: "var(--public-paper)" }}
          >
            {slide?.title}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveThumb((i) => (i + 1) % slides.length)}
          aria-label="Next"
          className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 hover:bg-white/20 sm:h-9 sm:w-9"
          style={{
            background: "rgba(246,243,236,0.12)",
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
            className="h-3.5 w-3.5 sm:h-4 sm:w-4"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Thumbnails */}
      <div className="mx-auto flex items-center gap-1.5 sm:mx-0 sm:gap-2">
        {slides.map((s, i) => (
          <button
            key={`${s.title}-${i}`}
            type="button"
            onClick={() => setActiveThumb(i)}
            aria-label={`Show ${s.title}`}
            className={`
              relative h-9 w-9 overflow-hidden rounded-full border-2 bg-white
              transition-all duration-300 sm:h-14 sm:w-14
              ${i === safeIndex ? "scale-105 opacity-100" : "opacity-60 hover:opacity-90"}
            `}
            style={{
              borderColor:
                i === safeIndex
                  ? "var(--public-gold)"
                  : "rgba(246,243,236,0.35)",
            }}
          >
            {s.logo ? (
              <img
                src={s.logo}
                alt=""
                className="h-full w-full object-contain p-1"
              />
            ) : (
              <span
                className="block h-full w-full animate-pulse"
                style={{ background: "rgba(24,26,22,0.08)" }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Browse all */}
      <button
        type="button"
        onClick={onProcessClick}
        className="ml-auto hidden items-center gap-1.5 text-[12px] font-medium transition-colors duration-200 hover:text-[var(--public-gold)] sm:inline-flex"
        style={{ color: "rgba(246,243,236,0.7)" }}
      >
        Browse all
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5"
        >
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      </button>
    </div>
  );

  return (
    <>
      <section
        className="relative overflow-hidden px-2 py-3 sm:px-4 sm:py-6"
        style={{ background: "var(--public-paper)" }}
      >
        <div
          className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[18px] sm:rounded-[28px]"
          style={{
            background: "var(--public-ink)",
            boxShadow: "0 24px 60px -32px rgba(12,30,40,0.45)",
          }}
        >
          {/* ==================== BACKGROUND ==================== */}
          <img
            src={mainBg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <video
            className="absolute inset-0 h-full w-full object-cover opacity-30"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={HERO_POSTER}
            aria-hidden="true"
          >
            <source src={HERO_VIDEO} type="video/mp4" />
          </video>

          {/* Dark wash */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, rgba(12,30,24,0.85) 0%, rgba(12,30,24,0.55) 45%, rgba(12,30,24,0.35) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 60% 55% at 60% 40%, transparent 40%, rgba(8,18,14,0.5) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 40% 30% at 15% 15%, rgba(217,169,78,0.14), transparent 65%), radial-gradient(ellipse 50% 35% at 85% 90%, rgba(31,74,68,0.25), transparent 70%)",
            }}
          />

          {/* ==================== NAV ==================== */}
          <nav className="relative z-20 flex items-center justify-between gap-3 px-3 py-3 sm:px-9 sm:py-6">
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="text-[13px] font-semibold tracking-tight sm:text-[16px]"
              style={{ color: "var(--public-paper)" }}
            >
              {CONFIG.companyName}
            </a>

            <div
              className="hidden items-center gap-7 text-[12.5px] font-medium md:flex"
              style={{ color: "rgba(246,243,236,0.78)" }}
            >
              {[
                { label: "Overview", href: "#overview" },
                { label: "Sectors", href: "#sectors" },
                { label: "How it works", href: "#process" },
                { label: "Team", href: "#team" },
                { label: "After you join", href: "#after" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="transition-colors duration-200 hover:text-[var(--public-gold)]"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div
                className="flex items-center gap-2 rounded-full px-2 py-1 backdrop-blur-md"
                style={{ background: "rgba(10,12,10,0.4)" }}
              >
                <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-white sm:h-7 sm:w-7">
                  {slide?.logo ? (
                    <img
                      src={slide.logo}
                      alt=""
                      className="h-full w-full object-contain p-0.5"
                    />
                  ) : (
                    <span
                      className="h-full w-full animate-pulse rounded-full"
                      style={{ background: "rgba(24,26,22,0.15)" }}
                    />
                  )}
                </span>
                <span
                  className="hidden pr-2 text-[12px] font-medium sm:inline"
                  style={{ color: "rgba(246,243,236,0.9)" }}
                >
                  {slide?.title ?? "Loading…"}
                </span>
              </div>
            </div>
          </nav>

          {/* ==================== HEADLINE ==================== */}
          <div className="relative z-10 px-3 pt-2 text-center sm:px-10 sm:pt-6">
            <h1
              className="mx-auto max-w-[16ch] text-[clamp(22px,5.4vw,46px)] font-semibold leading-[1.08] tracking-tight"
              style={{
                color: "var(--public-paper)",
                textShadow: "0 2px 30px rgba(0,0,0,0.35)",
              }}
            >
              We check.
              <br />
              You hire.
            </h1>
          </div>

          {/* ==================== MIDDLE ==================== */}
          <div className="relative z-10 grid items-center gap-4 px-3 pb-4 pt-4 sm:gap-5 sm:px-10 sm:pb-10 sm:pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-end md:gap-4">
            {/* LEFT */}
            <Reveal>
              <div className="mx-auto w-full max-w-[280px] md:mx-0 md:max-w-[300px]">
                <button
                  type="button"
                  onClick={() => setPromoOpen(true)}
                  className="group relative flex w-full items-center gap-2.5 rounded-xl p-2 text-left shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-0.5 sm:gap-3 sm:p-2.5"
                  style={{ background: "var(--public-paper)" }}
                >
                  <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-white sm:h-16 sm:w-24">
                    {profile?.promo_video_poster_url ? (
                      <img
                        src={profile.promo_video_poster_url}
                        alt=""
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <span
                        className="block h-full w-full animate-pulse"
                        style={{ background: "rgba(24,26,22,0.08)" }}
                      />
                    )}
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full shadow-lg sm:h-7 sm:w-7"
                        style={{
                          background: "rgba(12,30,24,0.75)",
                          color: "var(--public-paper)",
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-2.5 w-2.5 translate-x-[1px] sm:h-3 sm:w-3"
                        >
                          <polygon points="6 4 20 12 6 20 6 4" />
                        </svg>
                      </span>
                    </span>
                  </span>
                  <span className="pr-2">
                    <span
                      className="block text-[10px] font-semibold uppercase tracking-[0.14em] sm:text-[10.5px]"
                      style={{ color: "var(--public-teal)" }}
                    >
                      Watch
                    </span>
                    <span
                      className="mt-0.5 block text-[12px] font-semibold leading-tight sm:text-[13px]"
                      style={{ color: "rgba(24,26,22,0.9)" }}
                    >
                      How vetting works
                    </span>
                  </span>
                </button>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
                  <Stat
                    label="Companies"
                    value={statsLoading ? null : companies}
                  />
                  <Stat
                    label="Vetted candidates"
                    value={statsLoading ? null : candidates}
                  />
                </div>

                <p
                  className="mt-3 hidden max-w-[30ch] text-[12.5px] leading-relaxed sm:mt-5 sm:block"
                  style={{ color: "rgba(246,243,236,0.72)" }}
                >
                  Ethiopia's bench — VET ሐበሻ across{" "}
                  <span style={{ color: "var(--public-gold)" }}>
                    {CONFIG.sectors.length} sectors
                  </span>
                  , ready before the role opens.
                </p>

                <button
                  type="button"
                  onClick={openApply}
                  className="group/cta mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[12.5px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(217,169,78,0.7)] sm:mt-5 sm:w-auto sm:justify-start"
                  style={{
                    background: "var(--public-gold)",
                    color: "var(--public-ink)",
                  }}
                >
                  Join the talent pool
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover/cta:translate-x-1"
                  >
                    →
                  </span>
                </button>
              </div>
            </Reveal>

            {/* RIGHT — partner logo (desktop only — mobile moved below) */}
            <Reveal>
              <div className="relative hidden justify-end md:flex">
                {heroLoading ? (
                  <div
                    className="h-[220px] w-[280px] animate-pulse rounded-2xl"
                    style={{ background: "rgba(246,243,236,0.08)" }}
                    aria-hidden="true"
                  />
                ) : (
                  <a
                    href={slide?.website || undefined}
                    target={slide?.website ? "_blank" : undefined}
                    rel={slide?.website ? "noopener noreferrer" : undefined}
                    className="flex items-center justify-center"
                    aria-label={slide?.title}
                  >
                    {!imgLoaded && (
                      <span
                        className="absolute h-[220px] w-[280px] animate-pulse rounded-2xl"
                        style={{ background: "rgba(246,243,236,0.08)" }}
                        aria-hidden="true"
                      />
                    )}
                    {slide?.logo && (
                      <img
                        key={`logo-${safeIndex}`}
                        src={slide.logo}
                        alt={slide.title}
                        onLoad={() => setImgLoaded(true)}
                        className={`h-[220px] w-auto max-w-[300px] object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-opacity duration-500 ${
                          imgLoaded ? "opacity-100" : "opacity-0"
                        }`}
                        style={{ animation: "bgFade 700ms ease-out both" }}
                      />
                    )}
                  </a>
                )}
              </div>
            </Reveal>
          </div>

          {/* ==================== BOTTOM CAROUSEL — DESKTOP ONLY ==================== */}
          {hasSlides && (
            <div className="relative z-10 hidden px-3 pb-4 sm:px-10 sm:pb-9 md:block">
              {carouselContent}
            </div>
          )}
        </div>

        {/* ==================== PARTNER CAROUSEL — MOBILE ONLY ==================== */}
        {hasSlides && (
          <div className="mx-auto mt-3 max-w-[1320px] md:hidden">
            <div
              className="relative overflow-hidden rounded-[18px] border p-4"
              style={{
                background: "var(--public-paper-raised)",
                borderColor: "var(--public-line)",
                boxShadow: "0 18px 44px -28px rgba(31,74,68,0.4)",
              }}
            >
              {/* Decorative accent — top-right */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(217,169,78,0.18), transparent 70%)",
                }}
              />

              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                    style={{ color: "var(--public-teal)" }}
                  >
                    Trusted by
                  </p>
                  <h3
                    className="mt-1 text-[16px] leading-tight"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      fontWeight: 500,
                      color: "var(--public-ink)",
                    }}
                  >
                    {slide?.title ?? "Our partners"}
                  </h3>
                  {slide?.tagline && (
                    <p
                      className="mt-1 max-w-[32ch] text-[12px] leading-snug"
                      style={{ color: "rgba(24,26,22,0.6)" }}
                    >
                      {slide.tagline}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveThumb((i) => (i + 1) % slides.length)}
                  aria-label="Next partner"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200 hover:-translate-y-0.5"
                  style={{
                    background: "var(--public-ink)",
                    color: "var(--public-paper)",
                    boxShadow: "0 8px 20px -10px rgba(31,74,68,0.5)",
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
                    className="h-4 w-4"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              {/* Thumbnails row */}
              <div className="relative mt-4 flex items-center gap-2 overflow-x-auto pb-1">
                {slides.map((s, i) => (
                  <button
                    key={`mob-${s.title}-${i}`}
                    type="button"
                    onClick={() => setActiveThumb(i)}
                    aria-label={`Show ${s.title}`}
                    className={`
                      relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 bg-white
                      transition-all duration-300
                      ${i === safeIndex ? "scale-105 opacity-100" : "opacity-55 hover:opacity-90"}
                    `}
                    style={{
                      borderColor:
                        i === safeIndex
                          ? "var(--public-gold)"
                          : "var(--public-line)",
                    }}
                  >
                    {s.logo ? (
                      <img
                        src={s.logo}
                        alt=""
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <span
                        className="block h-full w-full animate-pulse"
                        style={{ background: "rgba(24,26,22,0.08)" }}
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="relative mt-3 flex items-center justify-between">
                <p
                  className="text-[11px]"
                  style={{ color: "rgba(24,26,22,0.45)" }}
                >
                  {safeIndex + 1} of {slides.length}
                </p>
                <button
                  type="button"
                  onClick={onProcessClick}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium transition-colors hover:text-[var(--public-teal)]"
                  style={{ color: "rgba(24,26,22,0.7)" }}
                >
                  Browse all
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3 w-3"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @keyframes thumbIn {
            from { opacity: 0; transform: scale(0.96); }
            to   { opacity: 1; transform: scale(1); }
          }
          @keyframes bgFade {
            from { opacity: 0; transform: scale(1.04); }
            to   { opacity: 1; transform: scale(1); }
          }
          @keyframes spinSlow {
            from { transform: rotate(0deg); }
            to   { transform: rotate(360deg); }
          }
          @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation: none !important; transition: none !important; }
          }
        `}</style>
      </section>

      <PromoVideoModal open={promoOpen} onClose={() => setPromoOpen(false)} />
    </>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: number | null;
}) {
  return (
    <div>
      <p
        className="text-[18px] leading-none tabular-nums sm:text-[22px] md:text-[26px]"
        style={{
          fontFamily: "'Fraunces', serif",
          fontWeight: 500,
          color: "var(--public-gold)",
          textShadow: "0 2px 18px rgba(0,0,0,0.35)",
        }}
      >
        {value === null ? (
          <span style={{ opacity: 0.35 }}>—</span>
        ) : (
          value.toLocaleString()
        )}
      </p>
      <p
        className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] sm:mt-1.5 sm:text-[10px]"
        style={{ color: "rgba(246,243,236,0.6)" }}
      >
        {label}
      </p>
    </div>
  );
}

// import { useState } from "react";

// import { useData } from "../../hooks/useData";
// import { endpoints } from "../../api/endpoints";
// import Reveal from "./Reveal";
// import type { FAQ } from "../../types";

// const CATEGORY_LABELS: Record<string, string> = {
//   general: "General",
//   job_seekers: "Job Seekers",
//   employers: "Employers",
//   account: "Account & Billing",
//   other: "Other",
// };

// export function FAQSection() {
//   const [openId, setOpenId] = useState<number | null>(null);

//   const { data, loading, error } = useData<
//     { results: FAQ[] } | FAQ[]
//   >(endpoints.accounts.faqs);

//   const faqs = Array.isArray(data) ? data : data?.results ?? [];

//   return (
//     <section
//       id="faq"
//       className="relative overflow-hidden border-b"
//       style={{
//         background: "var(--public-ink)",
//         color: "var(--public-paper)",
//         borderColor: "var(--public-line)",
//       }}
//     >
//       {/* ==================== Background ==================== */}

//       {/* Large glowing arc — left side */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute -left-64 top-1/2 h-[720px] w-[720px] -translate-y-1/2 rounded-full"
//         style={{
//           border: "2px solid rgba(217,169,78,0.4)",
//           boxShadow:
//             "0 0 120px 20px rgba(217,169,78,0.18), inset 0 0 120px 20px rgba(217,169,78,0.08)",
//           animation: "arcPulse 8s ease-in-out infinite",
//         }}
//       />
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute -left-72 top-1/2 h-[840px] w-[840px] -translate-y-1/2 rounded-full"
//         style={{
//           border: "1px solid rgba(217,169,78,0.18)",
//           animation: "arcPulse 10s ease-in-out infinite 1s",
//         }}
//       />

//       {/* Soft radial glow */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0"
//         style={{
//           background:
//             "radial-gradient(ellipse 45% 30% at 20% 20%, rgba(31,74,68,0.3), transparent 70%), radial-gradient(ellipse 40% 30% at 85% 80%, rgba(31,74,68,0.2), transparent 70%)",
//         }}
//       />

//       <div className="relative mx-auto max-w-[1120px] px-8 py-24">
//         {/* ---------- Heading ---------- */}
//         <Reveal className="mb-14 max-w-[46ch]">
//           <p
//             className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em]"
//             style={{ color: "var(--public-gold)" }}
//           >
//             Answers
//           </p>
//           <h2
//             className="max-w-[18ch] text-[clamp(30px,4.5vw,52px)] leading-[1.02] tracking-tight"
//             style={{
//               fontFamily: "'Fraunces', serif",
//               fontWeight: 500,
//             }}
//           >
//             Questions,
//             <br />
//             <span style={{ color: "var(--public-gold)" }}>answered.</span>
//           </h2>
//           <p
//             className="mt-4 max-w-[48ch] text-[15px] leading-relaxed"
//             style={{ color: "rgba(246,243,236,0.62)" }}
//           >
//             Everything you might want to know before getting in touch —
//             accounts, applications, and how we work with employers.
//           </p>
//         </Reveal>

//         {/* ---------- Loading ---------- */}
//         {loading && (
//           <div className="space-y-4">
//             {[0, 1, 2, 3].map((i) => (
//               <div
//                 key={i}
//                 className="flex items-center gap-6"
//                 style={{
//                   animation: `faqSkeleton 1.4s ${
//                     i * 140
//                   }ms ease-in-out infinite`,
//                 }}
//               >
//                 <div
//                   className="h-20 w-20 shrink-0 rounded-full border-2"
//                   style={{
//                     borderColor: "rgba(246,243,236,0.08)",
//                     background: "rgba(246,243,236,0.04)",
//                   }}
//                 />
//                 <div className="flex-1">
//                   <div
//                     className="h-4 w-2/3 rounded"
//                     style={{ background: "rgba(246,243,236,0.08)" }}
//                   />
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}

//         {/* ---------- Error ---------- */}
//         {!loading && error && (
//           <div
//             className="rounded-2xl border p-4 text-[13.5px]"
//             style={{
//               background: "rgba(220,38,38,0.08)",
//               borderColor: "rgba(220,38,38,0.35)",
//               color: "rgb(248,113,113)",
//             }}
//           >
//             {error}
//           </div>
//         )}

//         {/* ---------- Empty ---------- */}
//         {!loading && !error && faqs.length === 0 && (
//           <p
//             className="text-center text-[14px]"
//             style={{ color: "rgba(246,243,236,0.55)" }}
//           >
//             No FAQs yet.
//           </p>
//         )}

//         {/* ---------- FAQ rows ---------- */}
//         {!loading && !error && faqs.length > 0 && (
//           <div className="space-y-4">
//             {faqs.map((faq, i) => (
//               <FAQRow
//                 key={faq.id}
//                 faq={faq}
//                 index={i}
//                 open={openId === faq.id}
//                 onToggle={() =>
//                   setOpenId((prev) => (prev === faq.id ? null : faq.id))
//                 }
//               />
//             ))}
//           </div>
//         )}
//       </div>

//       <style>{`
//         @keyframes faqSkeleton {
//           0%, 100% { opacity: 1; }
//           50%      { opacity: 0.5; }
//         }
//         @keyframes faqIn {
//           from { opacity: 0; transform: translateY(12px); }
//           to   { opacity: 1; transform: translateY(0); }
//         }
//         @keyframes arcPulse {
//           0%, 100% { opacity: 0.6; }
//           50%      { opacity: 1; }
//         }
//         @keyframes glowRing {
//           0%   { transform: scale(1); opacity: 0.6; }
//           80%  { transform: scale(1.35); opacity: 0; }
//           100% { transform: scale(1.35); opacity: 0; }
//         }
//         @media (prefers-reduced-motion: reduce) {
//           *, *::before, *::after {
//             animation: none !important;
//             transition: none !important;
//           }
//         }
//       `}</style>
//     </section>
//   );
// }

// /* ============================================================
//    FAQ row — three-column connected layout
//    ============================================================ */
// function FAQRow({
//   faq,
//   index,
//   open,
//   onToggle,
// }: {
//   faq: FAQ;
//   index: number;
//   open: boolean;
//   onToggle: () => void;
// }) {
//   const ordinal = String(index + 1).padStart(2, "0");
//   const categoryLabel =
//     CATEGORY_LABELS[(faq as FAQ & { category?: string }).category ?? ""] ??
//     (faq as FAQ & { category?: string }).category ??
//     "";

//   return (
//     <div
//       className="group relative"
//       style={{
//         animation: `faqIn 600ms ${
//           100 + index * 90
//         }ms cubic-bezier(.22,1,.36,1) both`,
//       }}
//     >
//       <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:gap-0">
//         {/* ---------- Circle badge ---------- */}
//         <div className="relative shrink-0 md:w-40">
//           {/* Pulse ring — appears on hover */}
//           <span
//             aria-hidden="true"
//             className="
//               pointer-events-none absolute inset-0 m-auto h-24 w-24 rounded-full
//               opacity-0 transition-opacity duration-300
//               group-hover:opacity-100
//             "
//             style={{
//               background: "rgba(217,169,78,0.3)",
//               animation: "glowRing 2s ease-out infinite",
//             }}
//           />

//           {/* Circle */}
//           <div
//             className="
//               relative flex h-24 w-24 items-center justify-center
//               rounded-full border-2 transition-all duration-500 md:mx-auto
//             "
//             style={{
//               borderColor: open
//                 ? "var(--public-gold)"
//                 : "rgba(217,169,78,0.55)",
//               background:
//                 "radial-gradient(circle at 30% 30%, rgba(217,169,78,0.12), rgba(217,169,78,0.02))",
//               boxShadow: open
//                 ? "0 0 40px -8px rgba(217,169,78,0.6)"
//                 : "0 0 24px -8px rgba(217,169,78,0.4)",
//             }}
//           >
//             <span
//               aria-hidden="true"
//               className="absolute inset-2 rounded-full border"
//               style={{
//                 borderColor: open
//                   ? "rgba(217,169,78,0.4)"
//                   : "rgba(217,169,78,0.2)",
//               }}
//             />
//             <span
//               className="relative text-[15px] font-semibold tabular-nums"
//               style={{
//                 fontFamily: "'Fraunces', serif",
//                 color: "var(--public-gold)",
//               }}
//             >
//               {ordinal}
//             </span>
//           </div>
//         </div>

//         {/* ---------- Horizontal connector lines (desktop) ---------- */}
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute hidden h-[1px] md:block"
//           style={{
//             top: "50%",
//             left: "10rem",
//             width: "calc(25% - 10rem)",
//             background:
//               "linear-gradient(90deg, rgba(217,169,78,0.6), rgba(217,169,78,0.1))",
//           }}
//         />
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute hidden h-[1px] md:block"
//           style={{
//             top: "50%",
//             left: "40%",
//             width: "calc(60% - 40%)",
//             background:
//               "linear-gradient(90deg, rgba(217,169,78,0.1), rgba(217,169,78,0.55))",
//           }}
//         />

//         {/* ---------- Question button ---------- */}
//         <button
//           type="button"
//           onClick={onToggle}
//           aria-expanded={open}
//           aria-controls={`faq-${faq.id}`}
//           className="
//             group/btn relative flex flex-1 items-center justify-between
//             gap-3 rounded-md px-0 text-left
//             focus:outline-none focus-visible:ring-2
//             focus-visible:ring-[rgba(217,169,78,0.4)] focus-visible:ring-offset-2
//             focus-visible:ring-offset-[var(--public-ink)]
//             md:mx-4 md:px-2
//           "
//         >
//           <div className="min-w-0">
//             <p
//               className="
//                 text-[15.5px] leading-snug transition-colors duration-300
//                 group-hover/btn:text-[var(--public-gold)]
//               "
//               style={{
//                 fontFamily: "'Fraunces', serif",
//                 fontWeight: 500,
//                 color: open
//                   ? "var(--public-gold)"
//                   : "rgba(246,243,236,0.92)",
//               }}
//             >
//               {faq.question}
//             </p>
//             {categoryLabel && (
//               <p
//                 className="mt-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em]"
//                 style={{ color: "rgba(246,243,236,0.4)" }}
//               >
//                 {categoryLabel}
//               </p>
//             )}
//           </div>

//           {/* Chevron */}
//           <span
//             aria-hidden="true"
//             className="
//               flex h-8 w-8 shrink-0 items-center justify-center rounded-full
//               transition-all duration-300
//             "
//             style={{
//               background: open
//                 ? "rgba(217,169,78,0.15)"
//                 : "rgba(246,243,236,0.06)",
//               color: open
//                 ? "var(--public-gold)"
//                 : "rgba(246,243,236,0.5)",
//               transform: open ? "rotate(180deg)" : "rotate(0deg)",
//             }}
//           >
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               className="h-4 w-4"
//             >
//               <polyline points="6 9 12 15 18 9" />
//             </svg>
//           </span>
//         </button>

//         {/* ---------- Answer pill (right, desktop) ---------- */}
//         <div className="relative shrink-0 md:w-80">
//           <div
//             id={`faq-${faq.id}`}
//             className="rounded-3xl border px-5 py-4 transition-all duration-300"
//             style={{
//               background: open
//                 ? "rgba(246,243,236,0.06)"
//                 : "rgba(246,243,236,0.03)",
//               borderColor: open
//                 ? "rgba(217,169,78,0.35)"
//                 : "rgba(246,243,236,0.1)",
//               boxShadow: open
//                 ? "0 8px 24px -12px rgba(217,169,78,0.5)"
//                 : "none",
//             }}
//           >
//             <p
//               className={`
//                 text-[12.5px] leading-relaxed transition-colors duration-300
//                 ${open ? "" : "line-clamp-2"}
//               `}
//               style={{
//                 color: open
//                   ? "rgba(246,243,236,0.85)"
//                   : "rgba(246,243,236,0.5)",
//               }}
//             >
//               {faq.answer}
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* ---------- Vertical connector (mobile) ---------- */}
//       <div
//         aria-hidden="true"
//         className="ml-12 mt-2 h-4 w-[1px] md:hidden"
//         style={{
//           background:
//             "linear-gradient(180deg, rgba(217,169,78,0.5), transparent)",
//         }}
//       />
//     </div>
//   );
// }