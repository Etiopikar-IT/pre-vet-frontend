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

  return (
    <>
      <section className="relative isolate overflow-hidden">
        {/* Background */}
       <img
          src={mainBg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Motion layer */}
        <video
          className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        >
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>

        {/* Contrast gradients — stronger on mobile for readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,20,16,0.35) 0%, rgba(10,20,16,0.65) 55%, rgba(10,20,16,0.85) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(100deg, rgba(10,20,16,0.78) 0%, rgba(10,20,16,0.45) 38%, rgba(10,20,16,0.08) 68%, rgba(10,20,16,0) 100%)",
          }}
        />

        {/* CONTENT */}
        <div className="relative mx-auto flex min-h-[600px] max-w-[1320px] flex-col px-4 pb-8 pt-4 sm:min-h-[680px] sm:px-10 sm:pb-14 sm:pt-8 lg:min-h-[760px]">
          {/* NAV */}
          <nav className="flex items-center justify-between gap-2 py-2 sm:py-4">
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="text-[14px] font-semibold tracking-tight sm:text-[17px]"
              style={{ color: "var(--public-paper)" }}
            >
              {CONFIG.companyName}
            </a>

            <div
              className="hidden items-center gap-7 text-[12.5px] font-medium md:flex"
              style={{ color: "rgba(246,243,236,0.82)" }}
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

            <div className="flex items-center gap-2">
              <div
                className="hidden items-center gap-2 rounded-full px-2 py-1 sm:flex"
                style={{
                  background: "rgba(10,12,10,0.35)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-white">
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
                  className="max-w-[120px] truncate pr-2 text-[12px] font-medium"
                  style={{ color: "rgba(246,243,236,0.9)" }}
                >
                  {slide?.title ?? "Loading…"}
                </span>
              </div>
            </div>
          </nav>

          {/* MAIN */}
          <div className="mt-auto grid items-end gap-8 pt-8 sm:pt-14 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-8">
            {/* LEFT */}
            <Reveal>
              <div className="max-w-[560px]">
                <p
                  className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] sm:mb-3 sm:text-[11px]"
                  style={{ color: "var(--public-gold)" }}
                >
                  Ethiopia's pre-vetted talent bench
                </p>

                <h1
                  className="text-[clamp(28px,8vw,64px)] font-semibold leading-[1.05] tracking-tight"
                  style={{
                    color: "var(--public-paper)",
                    textShadow: "0 2px 30px rgba(0,0,0,0.35)",
                  }}
                >
                  Where talent meets
                  <br />
                  <span style={{ color: "var(--public-gold)" }}>
                    opportunities.
                  </span>
                </h1>

                <p
                  className="mt-4 max-w-[46ch] text-[13.5px] leading-relaxed sm:mt-5 sm:text-[15px]"
                  style={{ color: "rgba(246,243,236,0.82)" }}
                >
                  We vet professionals before the role opens — so you can
                  hire from a ready bench, not a stack of CVs.
                </p>

                {/* CTAs — full width on mobile */}
                <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                  <button
                    type="button"
                    onClick={openApply}
                    className="group/cta inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-[13.5px] font-semibold transition-all duration-300 hover:-translate-y-0.5 sm:w-auto"
                    style={{
                      background: "var(--public-gold)",
                      color: "var(--public-ink)",
                      boxShadow: "0 14px 30px -14px rgba(217,169,78,0.7)",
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

                  <button
                    type="button"
                    onClick={onProcessClick}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border px-5 py-3 text-[13.5px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 sm:w-auto"
                    style={{
                      borderColor: "rgba(246,243,236,0.35)",
                      color: "var(--public-paper)",
                    }}
                  >
                    How vetting works
                  </button>
                </div>

                {/* Stats */}
                <div className="mt-7 grid max-w-[320px] grid-cols-2 gap-3 sm:mt-9 sm:gap-4">
                  <Stat
                    label="Companies"
                    value={statsLoading ? null : companies}
                  />
                  <Stat
                    label="Vetted candidates"
                    value={statsLoading ? null : candidates}
                  />
                </div>
              </div>
            </Reveal>

            {/* RIGHT — partners */}
            <Reveal>
              <div className="flex w-full flex-col items-start gap-5 sm:gap-6 md:items-end">
                {/* Watch chip — full width on mobile */}
                <button
                  type="button"
                  onClick={() => setPromoOpen(true)}
                  className="group flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-all duration-300 hover:-translate-y-0.5 sm:w-auto"
                  style={{
                    background: "var(--public-paper)",
                    boxShadow: "0 18px 40px -20px rgba(0,0,0,0.6)",
                  }}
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
                          className="h-3 w-3 translate-x-[1px]"
                        >
                          <polygon points="6 4 20 12 6 20 6 4" />
                        </svg>
                      </span>
                    </span>
                  </span>
                  <span className="min-w-0 pr-2">
                    <span
                      className="block text-[10px] font-semibold uppercase tracking-[0.14em] sm:text-[10.5px]"
                      style={{ color: "var(--public-teal)" }}
                    >
                      Watch
                    </span>
                    <span
                      className="mt-0.5 block truncate text-[12.5px] font-semibold leading-tight sm:text-[13px]"
                      style={{ color: "rgba(24,26,22,0.9)" }}
                    >
                      How vetting works
                    </span>
                  </span>
                </button>

                {/* Featured partner */}
                <div className="flex w-full flex-col items-start gap-1.5 md:items-end">
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.18em] sm:text-[10.5px]"
                    style={{ color: "rgba(246,243,236,0.6)" }}
                  >
                    Trusted by
                  </p>

                  {heroLoading ? (
                    <div
                      className="h-[120px] w-[180px] animate-pulse rounded-xl sm:h-[200px] sm:w-[280px] md:h-[260px] md:w-[360px]"
                      style={{ background: "rgba(246,243,236,0.08)" }}
                      aria-hidden="true"
                    />
                  ) : (
                    <a
                      href={slide?.website || undefined}
                      target={slide?.website ? "_blank" : undefined}
                      rel={slide?.website ? "noopener noreferrer" : undefined}
                      className="relative flex items-center justify-center"
                      aria-label={slide?.title}
                    >
                      {!imgLoaded && (
                        <span
                          className="absolute h-[120px] w-[180px] animate-pulse rounded-xl sm:h-[200px] sm:w-[280px] md:h-[260px] md:w-[360px]"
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
                          className={`h-[120px] w-auto max-w-[220px] object-contain drop-shadow-[0_12px_36px_rgba(0,0,0,0.5)] transition-opacity duration-500 sm:h-[200px] sm:max-w-[300px] md:h-[260px] md:max-w-[380px] ${
                            imgLoaded ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      )}
                    </a>
                  )}

                  {slide?.title && (
                    <p
                      className="mt-0.5 text-[12px] font-semibold sm:text-[13px]"
                      style={{ color: "var(--public-paper)" }}
                    >
                      {slide.title}
                      {slide.tagline ? (
                        <span
                          className="ml-2 text-[10px] font-medium uppercase tracking-[0.14em] sm:text-[11px]"
                          style={{ color: "var(--public-gold)" }}
                        >
                          {slide.tagline}
                        </span>
                      ) : null}
                    </p>
                  )}
                </div>

                {/* Partner strip — horizontal scroll on mobile, wrap on desktop */}
                {hasSlides && (
                  <div className="w-full">
                    <div className="mb-2 flex items-center justify-between">
                      <p
                        className="text-[10px] font-semibold uppercase tracking-[0.18em] sm:text-[10.5px]"
                        style={{ color: "rgba(246,243,236,0.6)" }}
                      >
                        Our partners
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveThumb((i) => (i + 1) % slides.length)
                        }
                        aria-label="Next partner"
                        className="flex items-center gap-1 text-[11px] font-medium transition-colors duration-200 hover:text-[var(--public-gold)]"
                        style={{ color: "rgba(246,243,236,0.7)" }}
                      >
                        Next
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3 w-3"
                        >
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex gap-2.5 overflow-x-auto pb-1 md:flex-wrap md:justify-end md:overflow-visible md:pb-0">
                      {slides.map((s, i) => (
                        <button
                          key={`${s.title}-${i}`}
                          type="button"
                          onClick={() => setActiveThumb(i)}
                          aria-label={`Show ${s.title}`}
                          title={s.title}
                          className={`
                            relative flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white
                            transition-all duration-300 sm:h-[64px] sm:w-[64px] md:h-[72px] md:w-[72px] md:rounded-xl
                            ${
                              i === safeIndex
                                ? "scale-105 opacity-100 ring-2 ring-[var(--public-gold)]"
                                : "opacity-70 hover:opacity-100"
                            }
                          `}
                        >
                          {s.logo ? (
                            <img
                              src={s.logo}
                              alt={s.title}
                              className="h-full w-full object-contain p-1.5 sm:p-2"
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
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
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
        className="text-[20px] leading-none tabular-nums sm:text-[26px]"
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
        className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] sm:text-[10px]"
        style={{ color: "rgba(246,243,236,0.65)" }}
      >
        {label}
      </p>
    </div>
  );
}

// import { useEffect, useRef, useState } from "react";

// import { CONFIG } from "./config";
// import Reveal from "./Reveal";
// import { useApplyModal } from "../apply/ApplyModalContext";
// import { useData } from "../../hooks/useData";
// import { endpoints } from "../../api/endpoints";
// import type { PublicStats, VetHabeshaProfile, Partner } from "../../types";
// import PromoVideoModal from "../aboutus/PromoVideoModal";
// import mainBg from "../../assets/main_bg.jpg";

// interface HeroProps {
//   onProcessClick: () => void;
// }

// const HERO_VIDEO =
//   "https://cdn.coverr.co/videos/coverr-a-team-working-together-in-an-office-1584/1080p.mp4";

// const HERO_POSTER = mainBg;

// function useCountUp(target: number | null, duration = 1500) {
//   const [value, setValue] = useState(0);
//   const raf = useRef<number | null>(null);
//   const start = useRef<number | null>(null);

//   useEffect(() => {
//     if (target === null) return;
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
//       setValue(target);
//       return;
//     }
//     start.current = null;
//     const tick = (ts: number) => {
//       if (start.current === null) start.current = ts;
//       const p = Math.min((ts - start.current) / duration, 1);
//       const eased = 1 - Math.pow(1 - p, 3);
//       setValue(Math.round(target * eased));
//       if (p < 1) raf.current = requestAnimationFrame(tick);
//     };
//     raf.current = requestAnimationFrame(tick);
//     return () => {
//       if (raf.current !== null) cancelAnimationFrame(raf.current);
//     };
//   }, [target, duration]);

//   return value;
// }

// export default function Hero({ onProcessClick }: HeroProps) {
//   const { open: openApply } = useApplyModal();
//   const { data: stats, loading: statsLoading } = useData<PublicStats>(
//     endpoints.accounts.publicStats,
//   );
//   const { data: profile } = useData<VetHabeshaProfile>(
//     endpoints.aboutus.vetHabeshaProfile,
//   );
//   const {
//     data: partners,
//     loading: partnersLoading,
//   } = useData<Partner[]>(endpoints.aboutus.partners);

//   const companies = useCountUp(statsLoading ? null : stats?.companies ?? null);
//   const candidates = useCountUp(
//     statsLoading ? null : stats?.candidates ?? null,
//   );

//   /* ----- Build slides ONLY from API partners (no static fallback) ----- */
//   const partnerList = partners ?? [];
//   const slides = partnerList.map((p) => ({
//     title: p.name,
//     tagline: p.tagline,
//     logo: p.logo_url || null,
//     backdrop: mainBg,
//     website: p.website,
//   }));

//   const hasSlides = slides.length > 0;
//   const [activeThumb, setActiveThumb] = useState(0);
//   const [promoOpen, setPromoOpen] = useState(false);
//   const [imgLoaded, setImgLoaded] = useState(false);

//   const safeIndex = hasSlides ? activeThumb % slides.length : 0;
//   const slide = hasSlides ? slides[safeIndex] : null;

//   /* Reset loaded flag whenever the active slide changes */
//   useEffect(() => {
//     setImgLoaded(false);
//   }, [safeIndex]);

//   useEffect(() => {
//     if (!hasSlides) return;
//     if (
//       typeof window !== "undefined" &&
//       window.matchMedia("(prefers-reduced-motion: reduce)").matches
//     ) {
//       return;
//     }
//     const id = setInterval(() => {
//       setActiveThumb((i) => (i + 1) % slides.length);
//     }, 4500);
//     return () => clearInterval(id);
//   }, [hasSlides, slides.length]);

//   /* ----- Loading state for hero when partners not ready ----- */
//   const heroLoading = partnersLoading || !hasSlides;

//   return (
//     <>
//       <section
//         className="relative overflow-hidden px-3 py-5 sm:px-6 sm:py-12"
//         style={{ background: "var(--public-paper)" }}
//       >
//         <div
//           className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[22px] sm:rounded-[36px]"
//           style={{
//             background: "var(--public-ink)",
//             boxShadow: "0 40px 90px -40px rgba(12,30,40,0.55)",
//           }}
//         >
//           {/* Backdrop — main_bg.jpg from assets */}
//           <img
//             src={mainBg}
//             alt=""
//             aria-hidden="true"
//             className="absolute inset-0 h-full w-full object-cover"
//           />

//           {/* Video motion layer */}
//           <video
//             className="absolute inset-0 h-full w-full object-cover opacity-30"
//             autoPlay
//             loop
//             muted
//             playsInline
//             preload="metadata"
//             poster={HERO_POSTER}
//             aria-hidden="true"
//           >
//             <source src={HERO_VIDEO} type="video/mp4" />
//           </video>

//           {/* Dark wash */}
//           <div
//             aria-hidden="true"
//             className="absolute inset-0"
//             style={{
//               background:
//                 "linear-gradient(135deg, rgba(12,30,24,0.85) 0%, rgba(12,30,24,0.55) 45%, rgba(12,30,24,0.35) 100%)",
//             }}
//           />
//           <div
//             aria-hidden="true"
//             className="absolute inset-0"
//             style={{
//               background:
//                 "radial-gradient(ellipse 60% 55% at 60% 40%, transparent 40%, rgba(8,18,14,0.5) 100%)",
//             }}
//           />
//           <div
//             aria-hidden="true"
//             className="pointer-events-none absolute inset-0"
//             style={{
//               background:
//                 "radial-gradient(ellipse 40% 30% at 15% 15%, rgba(217,169,78,0.14), transparent 65%), radial-gradient(ellipse 50% 35% at 85% 90%, rgba(31,74,68,0.25), transparent 70%)",
//             }}
//           />

//           {/* NAV */}
//           <nav className="relative z-20 flex items-center justify-between gap-3 px-4 py-4 sm:px-9 sm:py-6">
//             <a
//               href="#"
//               onClick={(e) => e.preventDefault()}
//               className="text-[14px] font-semibold tracking-tight sm:text-[16px]"
//               style={{ color: "var(--public-paper)" }}
//             >
//               {CONFIG.companyName}
//             </a>

//             <div
//               className="hidden items-center gap-7 text-[12.5px] font-medium md:flex"
//               style={{ color: "rgba(246,243,236,0.78)" }}
//             >
//               {[
//                 { label: "Overview", href: "#overview" },
//                 { label: "Sectors", href: "#sectors" },
//                 { label: "How it works", href: "#process" },
//                 { label: "Team", href: "#team" },
//                 { label: "After you join", href: "#after" },
//               ].map((link) => (
//                 <a
//                   key={link.href}
//                   href={link.href}
//                   className="transition-colors duration-200 hover:text-[var(--public-gold)]"
//                 >
//                   {link.label}
//                 </a>
//               ))}
//             </div>

//             <div className="flex items-center gap-2 sm:gap-3">
//               <div
//                 className="flex items-center gap-2 rounded-full px-2 py-1 backdrop-blur-md"
//                 style={{ background: "rgba(10,12,10,0.4)" }}
//               >
//                 <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-white">
//                   {slide?.logo ? (
//                     <img
//                       src={slide.logo}
//                       alt=""
//                       className="h-full w-full object-contain p-0.5"
//                     />
//                   ) : (
//                     <span
//                       className="h-full w-full animate-pulse rounded-full"
//                       style={{ background: "rgba(24,26,22,0.15)" }}
//                     />
//                   )}
//                 </span>
//                 <span
//                   className="hidden pr-2 text-[12px] font-medium sm:inline"
//                   style={{ color: "rgba(246,243,236,0.9)" }}
//                 >
//                   {slide?.title ?? "Loading…"}
//                 </span>
//               </div>
//             </div>
//           </nav>

//           {/* HEADLINE */}
//           <div className="relative z-10 px-4 pt-1 text-center sm:px-10 sm:pt-6">
//             <h1
//               className="mx-auto max-w-[16ch] text-[clamp(24px,5.6vw,46px)] font-semibold leading-[1.08] tracking-tight"
//               style={{
//                 color: "var(--public-paper)",
//                 textShadow: "0 2px 30px rgba(0,0,0,0.35)",
//               }}
//             >
//               We check.
//               <br />
//               You hire.
//             </h1>
//           </div>

//           {/* MIDDLE */}
//           <div className="relative z-10 grid items-center gap-5 px-4 pb-6 pt-5 sm:px-10 sm:pb-10 sm:pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-end md:gap-4">
//             {/* LEFT */}
//             <Reveal>
//               <div className="mx-auto w-full max-w-[340px] md:mx-0 md:max-w-[300px]">
//                 <button
//                   type="button"
//                   onClick={() => setPromoOpen(true)}
//                   className="group relative flex w-full items-center gap-3 rounded-xl p-2.5 text-left shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-0.5"
//                   style={{ background: "var(--public-paper)" }}
//                 >
//                   <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-white sm:h-16 sm:w-24">
//                     {profile?.promo_video_poster_url ? (
//                       <img
//                         src={profile.promo_video_poster_url}
//                         alt=""
//                         className="h-full w-full object-contain p-1"
//                       />
//                     ) : (
//                       <span
//                         className="block h-full w-full animate-pulse"
//                         style={{ background: "rgba(24,26,22,0.08)" }}
//                       />
//                     )}
//                     <span className="absolute inset-0 flex items-center justify-center">
//                       <span
//                         className="flex h-7 w-7 items-center justify-center rounded-full shadow-lg"
//                         style={{
//                           background: "rgba(12,30,24,0.75)",
//                           color: "var(--public-paper)",
//                         }}
//                       >
//                         <svg
//                           xmlns="http://www.w3.org/2000/svg"
//                           viewBox="0 0 24 24"
//                           fill="currentColor"
//                           className="h-3 w-3 translate-x-[1px]"
//                         >
//                           <polygon points="6 4 20 12 6 20 6 4" />
//                         </svg>
//                       </span>
//                     </span>
//                   </span>
//                   <span className="pr-2">
//                     <span
//                       className="block text-[10.5px] font-semibold uppercase tracking-[0.14em]"
//                       style={{ color: "var(--public-teal)" }}
//                     >
//                       Watch
//                     </span>
//                     <span
//                       className="mt-0.5 block text-[13px] font-semibold leading-tight"
//                       style={{ color: "rgba(24,26,22,0.9)" }}
//                     >
//                       How vetting works
//                     </span>
//                   </span>
//                 </button>

//                 <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
//                   <Stat
//                     label="Companies"
//                     value={statsLoading ? null : companies}
//                   />
//                   <Stat
//                     label="Vetted candidates"
//                     value={statsLoading ? null : candidates}
//                   />
//                 </div>

//                 <p
//                   className="mt-4 hidden max-w-[30ch] text-[12.5px] leading-relaxed sm:block sm:mt-5"
//                   style={{ color: "rgba(246,243,236,0.72)" }}
//                 >
//                   Ethiopia's bench — VET ሐበሻ across{" "}
//                   <span style={{ color: "var(--public-gold)" }}>
//                     {CONFIG.sectors.length} sectors
//                   </span>
//                   , ready before the role opens.
//                 </p>

//                 <button
//                   type="button"
//                   onClick={openApply}
//                   className="group/cta mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[12.5px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(217,169,78,0.7)] sm:mt-5 sm:w-auto sm:justify-start"
//                   style={{
//                     background: "var(--public-gold)",
//                     color: "var(--public-ink)",
//                   }}
//                 >
//                   Join the talent pool
//                   <span
//                     aria-hidden="true"
//                     className="transition-transform duration-300 group-hover/cta:translate-x-1"
//                   >
//                     →
//                   </span>
//                 </button>
//               </div>
//             </Reveal>

//             {/* RIGHT — transparent partner logo only (loading-aware) */}
//             <Reveal>
//               <div className="relative flex justify-center md:justify-end">
//                 {heroLoading ? (
//                   <div
//                     className="h-[160px] w-[220px] animate-pulse rounded-2xl sm:h-[220px] sm:w-[280px] md:h-[260px] md:w-[320px]"
//                     style={{ background: "rgba(246,243,236,0.08)" }}
//                     aria-hidden="true"
//                   />
//                 ) : (
//                   <a
//                     href={slide?.website || undefined}
//                     target={slide?.website ? "_blank" : undefined}
//                     rel={slide?.website ? "noopener noreferrer" : undefined}
//                     className="flex items-center justify-center"
//                     aria-label={slide?.title}
//                   >
//                     {!imgLoaded && (
//                       <span
//                         className="absolute h-[160px] w-[220px] animate-pulse rounded-2xl sm:h-[220px] sm:w-[280px] md:h-[260px] md:w-[320px]"
//                         style={{ background: "rgba(246,243,236,0.08)" }}
//                         aria-hidden="true"
//                       />
//                     )}
//                     {slide?.logo && (
//                       <img
//                         key={`logo-${safeIndex}`}
//                         src={slide.logo}
//                         alt={slide.title}
//                         onLoad={() => setImgLoaded(true)}
//                         className={`h-[160px] w-auto max-w-[260px] object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-opacity duration-500 sm:h-[220px] sm:max-w-[320px] md:h-[260px] md:max-w-[340px] ${
//                           imgLoaded ? "opacity-100" : "opacity-0"
//                         }`}
//                         style={{ animation: "bgFade 700ms ease-out both" }}
//                       />
//                     )}
//                   </a>
//                 )}
//               </div>
//             </Reveal>
//           </div>

//           {/* BOTTOM CAROUSEL — only render when slides exist */}
//           {hasSlides && (
//             <div className="relative z-10 flex flex-wrap items-center gap-2.5 px-4 pb-5 sm:gap-3 sm:px-10 sm:pb-9">
//               <div
//                 className="flex w-full items-center gap-3 rounded-full px-3 py-2 pr-4 backdrop-blur-md sm:w-auto sm:gap-4 sm:pl-4 sm:pr-5"
//                 style={{ background: "rgba(10,12,10,0.5)" }}
//               >
//                 <span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-full bg-white sm:h-14 sm:w-20">
//                   {slide?.logo && (
//                     <img
//                       key={safeIndex}
//                       src={slide.logo}
//                       alt=""
//                       className="h-full w-full object-contain p-1"
//                       style={{ animation: "thumbIn 500ms ease-out both" }}
//                     />
//                   )}
//                 </span>

//                 <div className="min-w-0 flex-1">
//                   <p
//                     className="text-[10.5px] font-medium uppercase tracking-[0.16em]"
//                     style={{ color: "rgba(246,243,236,0.6)" }}
//                   >
//                     Next partner
//                   </p>
//                   <p
//                     className="mt-0.5 truncate text-[13px] font-semibold"
//                     style={{ color: "var(--public-paper)" }}
//                   >
//                     {slide?.title}
//                   </p>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={() =>
//                     setActiveThumb((i) => (i + 1) % slides.length)
//                   }
//                   aria-label="Next"
//                   className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-200 hover:bg-white/20"
//                   style={{
//                     background: "rgba(246,243,236,0.12)",
//                     color: "var(--public-paper)",
//                   }}
//                 >
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     className="h-4 w-4"
//                   >
//                     <polyline points="9 18 15 12 9 6" />
//                   </svg>
//                 </button>
//               </div>

//               <div className="mx-auto flex items-center gap-2 sm:mx-0">
//                 {slides.map((s, i) => (
//                   <button
//                     key={`${s.title}-${i}`}
//                     type="button"
//                     onClick={() => setActiveThumb(i)}
//                     aria-label={`Show ${s.title}`}
//                     className={`
//                       relative h-11 w-11 overflow-hidden rounded-full border-2 bg-white
//                       transition-all duration-300 sm:h-14 sm:w-14
//                       ${i === safeIndex ? "scale-105 opacity-100" : "opacity-60 hover:opacity-90"}
//                     `}
//                     style={{
//                       borderColor:
//                         i === safeIndex
//                           ? "var(--public-gold)"
//                           : "rgba(246,243,236,0.35)",
//                     }}
//                   >
//                     {s.logo ? (
//                       <img
//                         src={s.logo}
//                         alt=""
//                         className="h-full w-full object-contain p-1"
//                       />
//                     ) : (
//                       <span
//                         className="block h-full w-full animate-pulse"
//                         style={{ background: "rgba(24,26,22,0.08)" }}
//                       />
//                     )}
//                   </button>
//                 ))}
//               </div>

//               <button
//                 type="button"
//                 onClick={onProcessClick}
//                 className="ml-auto hidden items-center gap-1.5 text-[12px] font-medium transition-colors duration-200 hover:text-[var(--public-gold)] sm:inline-flex"
//                 style={{ color: "rgba(246,243,236,0.7)" }}
//               >
//                 Browse all
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1.8"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className="h-3.5 w-3.5"
//                 >
//                   <path d="M5 12h14" />
//                   <path d="m12 5 7 7-7 7" />
//                 </svg>
//               </button>
//             </div>
//           )}
//         </div>

//         <style>{`
//           @keyframes thumbIn {
//             from { opacity: 0; transform: scale(0.96); }
//             to   { opacity: 1; transform: scale(1); }
//           }
//           @keyframes bgFade {
//             from { opacity: 0; transform: scale(1.04); }
//             to   { opacity: 1; transform: scale(1); }
//           }
//           @keyframes spinSlow {
//             from { transform: rotate(0deg); }
//             to   { transform: rotate(360deg); }
//           }
//           @media (prefers-reduced-motion: reduce) {
//             *, *::before, *::after { animation: none !important; transition: none !important; }
//           }
//         `}</style>
//       </section>

//       <PromoVideoModal open={promoOpen} onClose={() => setPromoOpen(false)} />
//     </>
//   );
// }

// function Stat({
//   label,
//   value,
// }: {
//   label: string;
//   value: number | null;
// }) {
//   return (
//     <div>
//       <p
//         className="text-[22px] leading-none tabular-nums sm:text-[26px]"
//         style={{
//           fontFamily: "'Fraunces', serif",
//           fontWeight: 500,
//           color: "var(--public-gold)",
//           textShadow: "0 2px 18px rgba(0,0,0,0.35)",
//         }}
//       >
//         {value === null ? (
//           <span style={{ opacity: 0.35 }}>—</span>
//         ) : (
//           value.toLocaleString()
//         )}
//       </p>
//       <p
//         className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
//         style={{ color: "rgba(246,243,236,0.6)" }}
//       >
//         {label}
//       </p>
//     </div>
//   );
// }