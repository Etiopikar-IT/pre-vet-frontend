import { useEffect, useRef, useState } from "react";

import { CONFIG } from "./config";
import { useApplyModal } from "../apply/ApplyModalContext";
import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";
import type { PublicStats, Partner } from "../../types";
import PromoVideoModal from "../aboutus/PromoVideoModal";
import mainBg from "../../assets/main_bg.jpg";
import heroPortrait from "../../assets/hero_check.png";

interface HeroProps {
  onProcessClick: () => void;
}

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
  const { data: partners } = useData<Partner[]>(
    endpoints.aboutus.partners,
  );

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

  const safeIndex = hasSlides ? activeThumb % slides.length : 0;
  const slide = hasSlides ? slides[safeIndex] : null;

  return (
    <>
      <style>{`
        @keyframes vhSpinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .vh-spin-slow { animation: vhSpinSlow 26s linear infinite; }

        /* Portrait mask + layered fade overlays (desktop) */
        .vh-portrait-mask {
          -webkit-mask-image:
            linear-gradient(to bottom, transparent 0%, #000 14%, #000 78%, transparent 100%),
            linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);
          -webkit-mask-composite: source-in;
          mask-image:
            linear-gradient(to bottom, transparent 0%, #000 14%, #000 78%, transparent 100%),
            linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);
          mask-composite: intersect;
        }
        .vh-portrait-overlay::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            linear-gradient(to bottom, rgba(246,243,236,0.84) 0%, rgba(246,243,236,0.78) 45%, rgba(246,243,236,0.84) 100%),
            linear-gradient(to top, #f6f3ec 0%, rgba(246,243,236,0.82) 24%, rgba(246,243,236,0.35) 58%, rgba(246,243,236,0) 100%),
            linear-gradient(to right, #f6f3ec 0%, rgba(246,243,236,0.68) 16%, rgba(246,243,236,0.12) 44%, rgba(246,243,236,0) 68%),
            linear-gradient(to left, #f6f3ec 0%, rgba(246,243,236,0.68) 16%, rgba(246,243,236,0.12) 44%, rgba(246,243,236,0) 68%);
        }
        /* Arc card image overlays */
        .vh-arc-mountain-overlay::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            linear-gradient(125deg, rgba(246,243,236,0.45) 0%, transparent 45%, rgba(12,30,24,0.45) 100%),
            linear-gradient(to top, rgba(246,243,236,0.55) 0%, transparent 35%);
        }
        .vh-arc-space-overlay::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            linear-gradient(125deg, rgba(246,243,236,0.25) 0%, transparent 40%, rgba(12,30,24,0.55) 100%),
            linear-gradient(to top, rgba(246,243,236,0.5) 0%, transparent 38%);
        }
        .vh-arc-focus-overlay::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(110deg, rgba(255,255,255,0.55) 0%, transparent 48%, rgba(12,30,24,0.12) 100%);
        }
        .vh-arc-ideas-overlay::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(115deg, rgba(255,255,255,0.6) 0%, transparent 50%, rgba(12,30,24,0.12) 100%);
        }
        .vh-arc-plan-overlay::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(110deg, rgba(255,255,255,0.5) 0%, transparent 45%, rgba(12,30,24,0.16) 100%);
        }

        /* ============ SMOOTH ARC CARDS (desktop + mobile) ============
           Removes skewY and softens rotateY so rotated backdrop-blurred
           cards render cleanly without jagged edges. */
        .vh-arc-smooth {
          transform-style: flat;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          will-change: transform;
          image-rendering: -webkit-optimize-contrast;
        }

        /* ============ MOBILE ============ */
        @media (max-width: 768px) {
          .vh-hide-mobile { display: none; }

          /* Portrait — slightly more covered + BLURRED so it reads as soft backdrop */
          .vh-portrait-mask {
            -webkit-mask-image:
              linear-gradient(to bottom, transparent 0%, #000 14%, #000 78%, transparent 100%),
              linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);
            mask-image:
              linear-gradient(to bottom, transparent 0%, #000 14%, #000 78%, transparent 100%),
              linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);
          }
          .vh-portrait-overlay::after {
            background:
              linear-gradient(to bottom, rgba(246,243,236,0.68) 0%, rgba(246,243,236,0.55) 45%, rgba(246,243,236,0.68) 100%),
              linear-gradient(to top, #f6f3ec 0%, rgba(246,243,236,0.8) 26%, rgba(246,243,236,0.38) 58%, rgba(246,243,236,0.1) 100%),
              linear-gradient(to right, #f6f3ec 0%, rgba(246,243,236,0.62) 16%, rgba(246,243,236,0.18) 44%, rgba(246,243,236,0) 68%),
              linear-gradient(to left, #f6f3ec 0%, rgba(246,243,236,0.62) 16%, rgba(246,243,236,0.18) 44%, rgba(246,243,236,0) 68%);
          }

          /* Blur the portrait image itself on mobile — soft backdrop */
          .vh-portrait-img-mobile {
            filter: grayscale(100%) contrast(1.02) brightness(0.98) sepia(0.06) blur(2px) !important;
          }

          /* Arc cards — opaque, strong shadow, clearly above portrait */
          .vh-arc-mobile-card {
            background: rgba(250, 248, 243, 0.98) !important;
            border-color: rgba(255, 255, 255, 1) !important;
            box-shadow:
              0 14px 28px -8px rgba(12, 30, 24, 0.32),
              0 4px 10px rgba(12, 30, 24, 0.16),
              inset 0 1px 0 rgba(255, 255, 255, 0.95) !important;
          }

          /* Desktop quote text collapses on mobile */
          .vh-arc-quote-desktop { display: none; }
        }

        /* ============ SMALL PHONES ============ */
        @media (max-width: 380px) {
          .vh-portrait-wrap-mobile { width: 250px !important; height: 310px !important; }
        }

        @media (prefers-reduced-motion: reduce) {
          .vh-spin-slow { animation: none !important; }
        }
      `}</style>

      <div className="[--public-paper:#f6f3ec] [--public-ink:#0c1e18] [--public-teal:#1f4a44] [--public-gold:#d9a94e] [--public-line:rgba(24,26,22,0.12)] [--public-ink-muted:rgba(24,26,22,0.65)] [--public-ink-soft:rgba(24,26,22,0.48)] [--public-card-bg:rgba(246,243,236,0.88)] [--public-card-border:rgba(255,255,255,0.9)] [font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,sans-serif]">
        <section className="relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-[radial-gradient(circle_at_50%_36%,rgba(255,255,255,0.85)_0%,rgba(246,243,236,0)_58%),radial-gradient(ellipse_42%_32%_at_14%_18%,rgba(217,169,78,0.14),transparent_65%),radial-gradient(ellipse_50%_38%_at_86%_88%,rgba(31,74,68,0.16),transparent_70%)] bg-[#f6f3ec] text-[#181a16]">
          <div className="pointer-events-none fixed inset-0 z-[1] shadow-[inset_0_0_120px_rgba(31,74,68,0.08)]" />

          <main className="relative flex min-h-[100svh] w-full flex-1 flex-col items-center max-md:min-h-[calc(100svh-76px)]">
            <svg
              className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
              viewBox="0 0 1440 900"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M 250 450 C 275 530, 355 595, 435 615" stroke="rgba(12,30,24,0.18)" strokeWidth="1" fill="none" />
              <path d="M 1190 490 C 1165 560, 1090 605, 1015 605" stroke="rgba(12,30,24,0.18)" strokeWidth="1" fill="none" />
            </svg>

            {/* Spinning stamp */}
            <div
              className="absolute right-[clamp(32px,6.5vw,108px)] top-[clamp(36px,6vh,72px)] z-20 flex h-[clamp(82px,7vw,104px)] w-[clamp(82px,7vw,104px)] items-center justify-center max-md:right-4 max-md:top-[max(16px,env(safe-area-inset-top))] max-md:h-16 max-md:w-16"
              aria-hidden="true"
            >
              <svg className="vh-spin-slow h-full w-full" viewBox="0 0 100 100">
                <defs>
                  <path id="vhCirclePath" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
                </defs>
                <text fill="#1f4a44" fontSize="7.3" fontWeight="600" letterSpacing="1.7" fontFamily="Plus Jakarta Sans, sans-serif">
                  <textPath href="#vhCirclePath" startOffset="0%">EVERYDAY · MORE FOCUSED YOU ·</textPath>
                </text>
              </svg>
              <svg className="absolute h-[22px] w-[22px] text-[#1f4a44] max-md:h-4 max-md:w-4" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L13.8 9.2L21 12L13.8 14.8L12 22L10.2 14.8L3 12L10.2 9.2L12 2Z" fill="currentColor" />
              </svg>
            </div>

            {/* ==================== HEADLINE ==================== */}
            <section className="relative z-[15] px-5 pt-[clamp(48px,8vh,96px)] text-center max-md:pt-[max(56px,calc(env(safe-area-inset-top)+48px))]">
              <h1 className="font-['Fraunces',Georgia,serif] text-[clamp(48px,6.4vw,88px)] font-light leading-[0.98] tracking-[-0.015em] text-[#0c1e18] max-md:text-[clamp(40px,12vw,56px)] max-md:leading-[1.0]">
                We check.
                <span className="mt-0.5 block font-normal italic text-[#1f4a44]">you hire.</span>
              </h1>
              <p className="mx-auto mt-[18px] max-w-[460px] px-4 text-[clamp(13.5px,1.15vw,15.5px)] font-normal leading-[1.55] text-[rgba(24,26,22,0.65)] max-md:mt-3 max-md:max-w-[340px] max-md:px-0 max-md:text-[14px] max-md:leading-[1.6]">
                Ethiopia's bench VET ሐበሻ across{" "}
                <strong className="font-semibold text-[#1f4a44]">{CONFIG.sectors.length} sectors</strong>, ready before the role opens.
              </p>

              <div className="mt-[22px] flex flex-wrap items-center justify-center gap-3 max-md:mb-2 max-md:mt-6 max-md:flex-col max-md:gap-2.5 max-md:px-2">
                <button
                  type="button"
                  onClick={openApply}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[#d9a94e] px-6 py-[13px] font-[inherit] text-[13.5px] font-semibold text-[#0c1e18] shadow-[0_8px_20px_-4px_rgba(217,169,78,0.5)] transition-transform duration-200 hover:-translate-y-px active:scale-[0.98] max-md:min-h-[48px] max-md:w-full max-md:max-w-[320px] max-md:text-[15px]"
                >
                  Join the talent pool
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" className="max-md:h-4 max-md:w-4">
                    <path d="M2.5 7H11.5M11.5 7L7.5 3M11.5 7L7.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setPromoOpen(true)}
                  className="inline-flex cursor-pointer items-center justify-center gap-[9px] rounded-full border border-[rgba(12,30,24,0.12)] bg-[rgba(246,243,236,0.88)] py-[7px] pl-[7px] pr-[18px] font-[inherit] text-[13.5px] font-medium text-[#0c1e18] shadow-[0_4px_12px_rgba(12,30,24,0.04)] transition-colors duration-200 hover:bg-white active:scale-[0.98] max-md:min-h-[48px] max-md:w-full max-md:max-w-[320px] max-md:justify-center max-md:py-2 max-md:text-[14px]"
                >
                  <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#0c1e18] text-[#f6f3ec] max-md:h-7 max-md:w-7">
                    <svg className="ml-px h-[9px] w-[9px]" viewBox="0 0 10 12" fill="none">
                      <path d="M1.5 1.5L8.5 6L1.5 10.5V1.5Z" fill="currentColor" />
                    </svg>
                  </span>
                  How vetting works
                </button>
              </div>
            </section>

            {/* ==================== FLOATING CARD — LEFT ==================== */}
            <aside className="vh-hide-mobile absolute left-[clamp(24px,7.5vw,112px)] top-[clamp(200px,27vh,260px)] z-[18] w-[clamp(170px,14vw,196px)] -rotate-[4deg] rounded-3xl border-[1.5px] border-white/90 bg-[rgba(246,243,236,0.88)] p-5 pb-6 shadow-[0_18px_40px_-15px_rgba(12,30,24,0.14),0_4px_12px_-4px_rgba(12,30,24,0.06)] backdrop-blur-[16px] transition-transform duration-300 hover:translate-y-[-4px] hover:rotate-0 max-lg:left-6 max-lg:top-[200px]">
              <div className="mb-[18px] flex h-7 w-7 items-center justify-center gap-[1.5px] rounded-full bg-[rgba(31,74,68,0.1)]" aria-hidden="true">
                <span className="block h-1.5 w-[1.8px] rounded-sm bg-[#1f4a44]" />
                <span className="block h-[11px] w-[1.8px] rounded-sm bg-[#1f4a44]" />
                <span className="block h-[14px] w-[1.8px] rounded-sm bg-[#1f4a44]" />
                <span className="block h-[9px] w-[1.8px] rounded-sm bg-[#1f4a44]" />
                <span className="block h-[5px] w-[1.8px] rounded-sm bg-[#1f4a44]" />
              </div>
              <h3 className="mb-2 text-[14.5px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#0c1e18]">
                {statsLoading ? "—" : companies.toLocaleString()} companies
                <br />
                hiring vetted talent.
              </h3>
              <p className="text-[11.5px] leading-[1.45] text-[rgba(24,26,22,0.48)]">Ready before the role opens.</p>
              <p className="mt-3 border-t border-[rgba(12,30,24,0.1)] pt-2.5 text-[10.5px] italic leading-[1.4] text-[rgba(31,74,68,0.7)]">
                "The right people, already vetted."
              </p>
            </aside>

            {/* ==================== FLOATING CARD — RIGHT ==================== */}
            <aside className="vh-hide-mobile absolute right-[clamp(24px,7.2vw,106px)] top-[clamp(230px,30vh,290px)] z-[18] w-[clamp(170px,13.8vw,190px)] rotate-[4deg] rounded-3xl border-[1.5px] border-white/90 bg-[rgba(246,243,236,0.88)] p-5 pb-6 shadow-[0_18px_40px_-15px_rgba(12,30,24,0.14),0_4px_12px_-4px_rgba(12,30,24,0.06)] backdrop-blur-[16px] transition-transform duration-300 hover:translate-y-[-4px] hover:rotate-0 max-lg:right-6 max-lg:top-[230px]">
              <div className="mb-4 flex items-center">
                {partnerList.slice(0, 3).map((p, i) => (
                  <span key={`${p.name}-${i}`} className="ml-[-7px] flex h-[26px] w-[26px] items-center justify-center overflow-hidden rounded-full border-2 border-[#f6f3ec] bg-white first:ml-0">
                    {p.logo_url ? <img src={p.logo_url} alt="" className="h-full w-full object-contain p-px" /> : <span className="h-full w-full bg-[rgba(24,26,22,0.08)]" />}
                  </span>
                ))}
                <span className="ml-[-6px] flex h-[26px] w-[26px] items-center justify-center rounded-full border border-[rgba(12,30,24,0.12)] bg-[#f6f3ec] text-[13px] font-medium text-[#0c1e18] shadow-[0_2px_5px_rgba(12,30,24,0.06)]">+</span>
              </div>
              <h3 className="mb-2 text-[14.5px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#0c1e18]">
                {statsLoading ? "—" : candidates.toLocaleString()} vetted
                <br />
                candidates ready.
              </h3>
              <p className="text-[11.5px] leading-[1.45] text-[rgba(24,26,22,0.48)]">Bench-ready across sectors.</p>
              <p className="mt-3 border-t border-[rgba(12,30,24,0.1)] pt-2.5 text-[10.5px] italic leading-[1.4] text-[rgba(31,74,68,0.7)]">
                "Ready before the role opens."
              </p>
            </aside>

            {/* ==================== SOCIAL PROOF ==================== */}
            <div className="vh-hide-mobile absolute bottom-[clamp(90px,16vh,170px)] left-[clamp(24px,7.5vw,112px)] z-[18] max-lg:bottom-[60px] max-lg:left-6">
              <div className="mb-2.5 h-px w-6 bg-[rgba(12,30,24,0.3)]" />
              <p className="mb-3 text-[12.5px] font-normal leading-[1.45] text-[rgba(24,26,22,0.65)]">
                Trusted by {statsLoading ? "—" : companies.toLocaleString()}+
                <br />
                companies nationwide.
              </p>
              <div className="flex items-center">
                {slides.slice(0, 4).map((s, i) => (
                  <span key={`sp-${s.title}-${i}`} className="ml-[-7px] flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-[#f6f3ec] bg-white first:ml-0">
                    {s.logo ? <img src={s.logo} alt="" className="h-full w-full object-contain p-px" /> : <span className="h-full w-full bg-[rgba(24,26,22,0.08)]" />}
                  </span>
                ))}
                <span className="ml-[-6px] flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(12,30,24,0.12)] bg-[#f6f3ec] text-[13px] font-medium text-[#0c1e18] shadow-[0_2px_5px_rgba(12,30,24,0.06)]">+</span>
              </div>
            </div>

            {/* ==================== CLARITY TAG ==================== */}
            <div className="vh-hide-mobile absolute bottom-[clamp(70px,12vh,130px)] right-[clamp(24px,7.5vw,112px)] z-[18] flex flex-col items-start max-lg:bottom-[50px] max-lg:right-6">
              <svg className="mb-2 ml-7 h-4 w-4 text-[#d9a94e]" viewBox="0 0 24 24" fill="none">
                <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="currentColor" />
              </svg>
              <div className="flex items-center gap-3">
                <span className="h-px w-[22px] bg-[rgba(12,30,24,0.3)]" />
                <p className="text-xs leading-[1.35] text-[rgba(24,26,22,0.65)]">
                  Less chaos.
                  <br />
                  More clarity.
                </p>
              </div>
            </div>

            {/* ==================== CENTER STAGE ==================== */}
<div className="pointer-events-none absolute bottom-0 left-1/2 z-[8] h-[clamp(470px,52vh,560px)] w-[clamp(680px,58vw,900px)] -translate-x-1/2 max-md:bottom-auto max-md:top-[calc(env(safe-area-inset-top)+360px)] max-md:h-[400px] max-md:w-[calc(100%-16px)] max-md:max-w-[420px]">
              {/* ghost left */}
              <div className="vh-hide-mobile absolute left-0 top-[19%] h-[24%] w-[12%] rounded-[22px] border border-white/80 bg-[linear-gradient(135deg,rgba(246,243,236,0.9),rgba(220,224,220,0.55))] opacity-90 [transform:rotateY(42deg)_rotateZ(-8deg)]">
                <img src={mainBg} alt="" className="h-full w-full object-cover [filter:grayscale(100%)_brightness(1.3)_contrast(0.75)]" />
              </div>

              {/* ==================== HERO PORTRAIT — BLURRED BACKDROP ==================== */}
              <div className="vh-portrait-mask vh-portrait-overlay vh-portrait-wrap-mobile absolute bottom-0 left-1/2 z-[8] h-[clamp(430px,46vh,510px)] w-[clamp(390px,32vw,500px)] -translate-x-1/2 overflow-hidden max-md:h-[330px] max-md:w-[270px]">
                <img src={heroPortrait} alt="VetHabesha hero" className="vh-portrait-img-mobile h-full w-full origin-top scale-[1.06] object-cover object-top [filter:grayscale(100%)_contrast(1.08)_brightness(0.96)_sepia(0.06)]" />
              </div>

              {/* mountain — mid-right */}
              <div className="vh-arc-mountain-overlay vh-arc-mobile-card vh-arc-smooth absolute left-[4%] top-[34%] h-[33%] w-[14%] overflow-hidden rounded-[22px] border border-white/65 bg-[#1a1a1a] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(18deg)_rotateZ(-10deg)] max-md:left-auto max-md:right-[4%] max-md:top-[48%] max-md:z-[16] max-md:h-[24%] max-md:w-[24%] max-md:[transform:rotateZ(6deg)]">
                <img src={mainBg} alt="" className="h-full w-full object-cover [filter:grayscale(100%)_contrast(1.15)]" />
              </div>

              {/* focus card — TOP-LEFT (Check) */}
              <div className="vh-arc-focus-overlay vh-arc-mobile-card vh-arc-smooth absolute left-[14%] top-[13%] z-[14] flex h-[17%] w-[21%] flex-col justify-center overflow-hidden rounded-[22px] border border-white/65 bg-[linear-gradient(135deg,rgba(246,243,236,0.95),rgba(226,224,218,0.86))] px-[15px] py-[14px] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(14deg)_rotateZ(-8deg)] max-md:left-[3%] max-md:top-[10%] max-md:z-[18] max-md:h-[19%] max-md:w-[44%] max-md:px-3 max-md:py-2.5 max-md:[transform:rotateZ(-3deg)]">
                <div className="mb-1 flex items-center gap-[9px] max-md:gap-2">
                  <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg bg-[rgba(217,169,78,0.32)] text-[#6b4e12] shadow-[0_4px_10px_rgba(12,30,24,0.1)] max-md:h-6 max-md:w-6">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="max-md:h-3.5 max-md:w-3.5">
                      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.5" />
                      <circle cx="12" cy="12" r="3" fill="currentColor" />
                    </svg>
                  </span>
                  <span className="text-[12.5px] font-bold leading-[1.15] text-[#0c1e18] max-md:text-[13px]">Check</span>
                </div>
                <span className="text-[9px] leading-[1.2] text-[rgba(24,26,22,0.72)] max-md:text-[10px]">Deep vetting, bigger trust.</span>
                <span className="vh-arc-quote-desktop mt-1.5 text-[9.5px] italic leading-[1.3] text-[rgba(31,74,68,0.72)]">
                  "Verified before you ask."
                </span>
              </div>

              {/* ideas card — MID-LEFT (Sectors) */}
              <div className="vh-arc-ideas-overlay vh-arc-mobile-card vh-arc-smooth absolute left-[18%] top-[37%] z-[14] flex h-[16%] w-[20%] flex-col justify-center overflow-hidden rounded-[22px] border border-white/65 bg-[linear-gradient(135deg,rgba(246,243,236,0.94),rgba(225,226,222,0.88))] px-[15px] py-[13px] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(10deg)_rotateZ(-6deg)] max-md:left-[3%] max-md:top-[46%] max-md:z-[16] max-md:h-[17%] max-md:w-[42%] max-md:px-3 max-md:py-2.5 max-md:[transform:rotateZ(-2deg)]">
                <div className="mb-1 flex items-center gap-[9px] max-md:gap-2">
                  <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg bg-[rgba(31,74,68,0.22)] text-[#1f4a44] shadow-[0_4px_10px_rgba(12,30,24,0.1)] max-md:h-6 max-md:w-6">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="max-md:h-3.5 max-md:w-3.5">
                      <path d="M5 10.5L12 6L19 10.5V17.5C19 18.3284 18.3284 19 17.5 19H6.5C5.67157 19 5 18.3284 5 17.5V10.5Z" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                  <span className="text-[12.5px] font-bold leading-[1.15] text-[#0c1e18] max-md:text-[13px]">Sectors</span>
                </div>
                <span className="text-[9px] leading-[1.2] text-[rgba(24,26,22,0.72)] max-md:text-[10px]">Covered end-to-end.</span>
                <span className="vh-arc-quote-desktop mt-1.5 text-[9.5px] italic leading-[1.3] text-[rgba(31,74,68,0.72)]">
                  "Every field, one bench."
                </span>
              </div>

              {/* ghost right */}
              <div className="vh-hide-mobile absolute right-[12%] top-[13%] h-[24%] w-[12%] rounded-[22px] border border-white/65 bg-[linear-gradient(135deg,rgba(246,243,236,0.88),rgba(218,222,218,0.65))] opacity-85 shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(-38deg)_rotateZ(10deg)]" />

              {/* plan card — TOP-RIGHT (Hire) */}
              <div className="vh-arc-plan-overlay vh-arc-mobile-card vh-arc-smooth absolute right-[7%] top-[26%] z-[14] flex h-[17%] w-[20%] flex-col justify-center overflow-hidden rounded-[22px] border border-white/65 bg-[linear-gradient(135deg,rgba(246,243,236,0.94),rgba(218,220,216,0.85))] px-4 py-[14px] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(-16deg)_rotateZ(8deg)] max-md:left-auto max-md:right-[3%] max-md:top-[10%] max-md:z-[18] max-md:h-[19%] max-md:w-[44%] max-md:px-3 max-md:py-2.5 max-md:[transform:rotateZ(3deg)]">
                <div className="mb-1 flex items-center gap-[9px] max-md:gap-2">
                  <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg bg-[#d9a94e] text-[#0c1e18] shadow-[0_4px_10px_rgba(12,30,24,0.1)] max-md:h-6 max-md:w-6">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="max-md:h-3.5 max-md:w-3.5">
                      <rect x="5" y="5" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                  <span className="text-[12.5px] font-bold leading-[1.15] text-[#0c1e18] max-md:text-[13px]">Hire</span>
                </div>
                <span className="text-[9px] leading-[1.2] text-[rgba(24,26,22,0.72)] max-md:text-[10px]">Turn shortlists into action.</span>
                <span className="vh-arc-quote-desktop mt-1.5 text-[9.5px] italic leading-[1.3] text-[rgba(31,74,68,0.72)]">
                  "Shortlists that actually fit."
                </span>
              </div>

              {/* space card — BOTTOM-RIGHT */}
              <div className="vh-arc-space-overlay vh-arc-mobile-card vh-arc-smooth absolute right-[6%] top-[46%] z-[12] h-[29%] w-[16%] overflow-hidden rounded-[22px] border border-white/65 bg-[#111] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(-14deg)_rotateZ(8deg)] max-md:left-auto max-md:right-[4%] max-md:top-[74%] max-md:z-[16] max-md:h-[20%] max-md:w-[22%] max-md:[transform:rotateZ(4deg)]">
                <img src={mainBg} alt="" className="h-full w-full object-cover [filter:grayscale(100%)_contrast(1.2)]" />
              </div>

              {/* ghost far */}
              <div className="vh-hide-mobile absolute right-[2%] top-[24%] h-[22%] w-[10%] rounded-[22px] border border-white/65 bg-[linear-gradient(135deg,rgba(240,241,238,0.75),rgba(210,214,210,0.45))] opacity-75 shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(-44deg)_rotateZ(14deg)]" />
            </div>

            {/* Bottom fade — moderate on mobile */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[130px] bg-[linear-gradient(to_top,#f6f3ec_0%,rgba(246,243,236,0.92)_22%,rgba(246,243,236,0.55)_52%,rgba(246,243,236,0)_100%)] max-md:h-[100px]" />
          </main>
        </section>

        {/* ==================== PARTNER STRIP ==================== */}
        {hasSlides && (
          <section className="relative z-[25] bg-[#f6f3ec] px-[clamp(24px,4.2vw,64px)] pb-8 pt-1.5 max-md:px-3 max-md:pb-[max(20px,env(safe-area-inset-bottom))] max-md:pt-0">
            <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-[18px] rounded-[20px] border border-[rgba(12,30,24,0.08)] bg-[rgba(246,243,236,0.9)] px-[18px] py-[14px] shadow-[0_10px_30px_-18px_rgba(12,30,24,0.18)] max-md:flex-col max-md:items-stretch max-md:gap-3 max-md:px-3.5 max-md:py-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 max-md:-mx-1 max-md:px-1 max-md:pb-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                {slides.map((s, i) => (
                  <button
                    key={`${s.title}-${i}`}
                    type="button"
                    onClick={() => setActiveThumb(i)}
                    aria-label={`Show ${s.title}`}
                    className={`h-11 w-11 shrink-0 cursor-pointer rounded-full border border-[rgba(24,26,22,0.12)] bg-white p-0 opacity-50 transition-all duration-[250ms] max-md:h-12 max-md:w-12 ${
                      i === safeIndex ? "scale-[1.08] border-2 border-[#d9a94e] opacity-100" : ""
                    }`}
                  >
                    {s.logo ? <img src={s.logo} alt="" className="h-full w-full object-contain p-0.5" /> : <span className="h-full w-full bg-[rgba(24,26,22,0.08)]" />}
                  </button>
                ))}
              </div>

              <div className="flex min-w-0 flex-1 items-center justify-end gap-[18px] max-md:w-full max-md:flex-none max-md:justify-between max-md:gap-3">
                <div className="min-w-0 text-right max-md:flex-1 max-md:text-left">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[rgba(24,26,22,0.48)]">Next partner</p>
                  <p className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold text-[#0c1e18] max-md:text-[15px]">{slide?.title}</p>
                  {slide?.tagline && <p className="truncate text-[11.5px] text-[rgba(24,26,22,0.65)] max-md:text-xs">{slide.tagline}</p>}
                </div>

                <div className="flex items-center gap-2.5 max-md:shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveThumb((i) => (i + 1) % slides.length)}
                    aria-label="Next"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-[#0c1e18] text-[#f6f3ec] transition-colors duration-200 hover:bg-[#1f4a44] active:scale-95 max-md:h-11 max-md:w-11"
                  >
                    <svg className="h-4 w-4 max-md:h-[18px] max-md:w-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={onProcessClick}
                    className="inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent font-[inherit] text-xs font-medium text-[rgba(24,26,22,0.65)] transition-colors duration-200 hover:text-[#1f4a44] max-md:min-h-[44px] max-md:text-[13px]"
                  >
                    Browse all partners
                    <svg className="h-[13px] w-[13px] max-md:h-[15px] max-md:w-[15px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      <PromoVideoModal open={promoOpen} onClose={() => setPromoOpen(false)} />
    </>
  );
}


// import { useEffect, useRef, useState } from "react";

// import { CONFIG } from "./config";
// import { useApplyModal } from "../apply/ApplyModalContext";
// import { useData } from "../../hooks/useData";
// import { endpoints } from "../../api/endpoints";
// import type { PublicStats,  Partner } from "../../types";
// import PromoVideoModal from "../aboutus/PromoVideoModal";
// import mainBg from "../../assets/main_bg.jpg";
// import heroPortrait from "../../assets/hero_check.png";

// interface HeroProps {
//   onProcessClick: () => void;
// }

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
//   // const { data: profile } = useData<VetHabeshaProfile>(
//   //   endpoints.aboutus.vetHabeshaProfile,
//   // );
//   const { data: partners } = useData<Partner[]>(
//     endpoints.aboutus.partners,
//   );

//   const companies = useCountUp(statsLoading ? null : stats?.companies ?? null);
//   const candidates = useCountUp(
//     statsLoading ? null : stats?.candidates ?? null,
//   );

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

//   const safeIndex = hasSlides ? activeThumb % slides.length : 0;
//   const slide = hasSlides ? slides[safeIndex] : null;

//   return (
//     <>
//       <style>{`
//         @keyframes vhSpinSlow {
//           from { transform: rotate(0deg); }
//           to { transform: rotate(360deg); }
//         }
//         .vh-spin-slow { animation: vhSpinSlow 26s linear infinite; }

//         /* Portrait mask + layered fade overlays (desktop) */
//         .vh-portrait-mask {
//           -webkit-mask-image:
//             linear-gradient(to bottom, transparent 0%, #000 14%, #000 78%, transparent 100%),
//             linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);
//           -webkit-mask-composite: source-in;
//           mask-image:
//             linear-gradient(to bottom, transparent 0%, #000 14%, #000 78%, transparent 100%),
//             linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);
//           mask-composite: intersect;
//         }
//         .vh-portrait-overlay::after {
//           content: "";
//           position: absolute;
//           inset: 0;
//           pointer-events: none;
//           background:
//             linear-gradient(to bottom, rgba(246,243,236,0.84) 0%, rgba(246,243,236,0.78) 45%, rgba(246,243,236,0.84) 100%),
//             linear-gradient(to top, #f6f3ec 0%, rgba(246,243,236,0.82) 24%, rgba(246,243,236,0.35) 58%, rgba(246,243,236,0) 100%),
//             linear-gradient(to right, #f6f3ec 0%, rgba(246,243,236,0.68) 16%, rgba(246,243,236,0.12) 44%, rgba(246,243,236,0) 68%),
//             linear-gradient(to left, #f6f3ec 0%, rgba(246,243,236,0.68) 16%, rgba(246,243,236,0.12) 44%, rgba(246,243,236,0) 68%);
//         }
//         /* Arc card image overlays */
//         .vh-arc-mountain-overlay::after {
//           content: "";
//           position: absolute;
//           inset: 0;
//           pointer-events: none;
//           background:
//             linear-gradient(125deg, rgba(246,243,236,0.45) 0%, transparent 45%, rgba(12,30,24,0.45) 100%),
//             linear-gradient(to top, rgba(246,243,236,0.55) 0%, transparent 35%);
//         }
//         .vh-arc-space-overlay::after {
//           content: "";
//           position: absolute;
//           inset: 0;
//           pointer-events: none;
//           background:
//             linear-gradient(125deg, rgba(246,243,236,0.25) 0%, transparent 40%, rgba(12,30,24,0.55) 100%),
//             linear-gradient(to top, rgba(246,243,236,0.5) 0%, transparent 38%);
//         }
//         .vh-arc-focus-overlay::after {
//           content: "";
//           position: absolute;
//           inset: 0;
//           pointer-events: none;
//           background: linear-gradient(110deg, rgba(255,255,255,0.55) 0%, transparent 48%, rgba(12,30,24,0.12) 100%);
//         }
//         .vh-arc-ideas-overlay::after {
//           content: "";
//           position: absolute;
//           inset: 0;
//           pointer-events: none;
//           background: linear-gradient(115deg, rgba(255,255,255,0.6) 0%, transparent 50%, rgba(12,30,24,0.12) 100%);
//         }
//         .vh-arc-plan-overlay::after {
//           content: "";
//           position: absolute;
//           inset: 0;
//           pointer-events: none;
//           background: linear-gradient(110deg, rgba(255,255,255,0.5) 0%, transparent 45%, rgba(12,30,24,0.16) 100%);
//         }

//         /* ============ MOBILE ============ */
//         @media (max-width: 768px) {
//           .vh-hide-mobile { display: none; }

//           /* Portrait — slightly more covered + BLURRED so it reads as soft backdrop */
//           .vh-portrait-mask {
//             -webkit-mask-image:
//               linear-gradient(to bottom, transparent 0%, #000 14%, #000 78%, transparent 100%),
//               linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);
//             mask-image:
//               linear-gradient(to bottom, transparent 0%, #000 14%, #000 78%, transparent 100%),
//               linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);
//           }
//           .vh-portrait-overlay::after {
//             background:
//               linear-gradient(to bottom, rgba(246,243,236,0.68) 0%, rgba(246,243,236,0.55) 45%, rgba(246,243,236,0.68) 100%),
//               linear-gradient(to top, #f6f3ec 0%, rgba(246,243,236,0.8) 26%, rgba(246,243,236,0.38) 58%, rgba(246,243,236,0.1) 100%),
//               linear-gradient(to right, #f6f3ec 0%, rgba(246,243,236,0.62) 16%, rgba(246,243,236,0.18) 44%, rgba(246,243,236,0) 68%),
//               linear-gradient(to left, #f6f3ec 0%, rgba(246,243,236,0.62) 16%, rgba(246,243,236,0.18) 44%, rgba(246,243,236,0) 68%);
//           }

//           /* Blur the portrait image itself on mobile — soft backdrop */
//           .vh-portrait-img-mobile {
//             filter: grayscale(100%) contrast(1.02) brightness(0.98) sepia(0.06) blur(2px) !important;
//           }

//           /* Arc cards — opaque, strong shadow, clearly above portrait */
//           .vh-arc-mobile-card {
//             background: rgba(250, 248, 243, 0.98) !important;
//             border-color: rgba(255, 255, 255, 1) !important;
//             box-shadow:
//               0 14px 28px -8px rgba(12, 30, 24, 0.32),
//               0 4px 10px rgba(12, 30, 24, 0.16),
//               inset 0 1px 0 rgba(255, 255, 255, 0.95) !important;
//           }
//         }

//         /* ============ SMALL PHONES ============ */
//         @media (max-width: 380px) {
//           .vh-portrait-wrap-mobile { width: 250px !important; height: 310px !important; }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .vh-spin-slow { animation: none !important; }
//         }
//       `}</style>

//       <div className="[--public-paper:#f6f3ec] [--public-ink:#0c1e18] [--public-teal:#1f4a44] [--public-gold:#d9a94e] [--public-line:rgba(24,26,22,0.12)] [--public-ink-muted:rgba(24,26,22,0.65)] [--public-ink-soft:rgba(24,26,22,0.48)] [--public-card-bg:rgba(246,243,236,0.88)] [--public-card-border:rgba(255,255,255,0.9)] [font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,sans-serif]">
//         <section className="relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-[radial-gradient(circle_at_50%_36%,rgba(255,255,255,0.85)_0%,rgba(246,243,236,0)_58%),radial-gradient(ellipse_42%_32%_at_14%_18%,rgba(217,169,78,0.14),transparent_65%),radial-gradient(ellipse_50%_38%_at_86%_88%,rgba(31,74,68,0.16),transparent_70%)] bg-[#f6f3ec] text-[#181a16]">
//           <div className="pointer-events-none fixed inset-0 z-[1] shadow-[inset_0_0_120px_rgba(31,74,68,0.08)]" />

//           <main className="relative flex min-h-[100svh] w-full flex-1 flex-col items-center max-md:min-h-[calc(100svh-76px)]">
//             <svg
//               className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
//               viewBox="0 0 1440 900"
//               fill="none"
//               preserveAspectRatio="none"
//               aria-hidden="true"
//             >
//               <path d="M 250 450 C 275 530, 355 595, 435 615" stroke="rgba(12,30,24,0.18)" strokeWidth="1" fill="none" />
//               <path d="M 1190 490 C 1165 560, 1090 605, 1015 605" stroke="rgba(12,30,24,0.18)" strokeWidth="1" fill="none" />
//             </svg>

//             {/* Spinning stamp */}
//             <div
//               className="absolute right-[clamp(32px,6.5vw,108px)] top-[clamp(36px,6vh,72px)] z-20 flex h-[clamp(82px,7vw,104px)] w-[clamp(82px,7vw,104px)] items-center justify-center max-md:right-4 max-md:top-[max(16px,env(safe-area-inset-top))] max-md:h-16 max-md:w-16"
//               aria-hidden="true"
//             >
//               <svg className="vh-spin-slow h-full w-full" viewBox="0 0 100 100">
//                 <defs>
//                   <path id="vhCirclePath" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
//                 </defs>
//                 <text fill="#1f4a44" fontSize="7.3" fontWeight="600" letterSpacing="1.7" fontFamily="Plus Jakarta Sans, sans-serif">
//                   <textPath href="#vhCirclePath" startOffset="0%">EVERYDAY · MORE FOCUSED YOU ·</textPath>
//                 </text>
//               </svg>
//               <svg className="absolute h-[22px] w-[22px] text-[#1f4a44] max-md:h-4 max-md:w-4" viewBox="0 0 24 24" fill="none">
//                 <path d="M12 2L13.8 9.2L21 12L13.8 14.8L12 22L10.2 14.8L3 12L10.2 9.2L12 2Z" fill="currentColor" />
//               </svg>
//             </div>

//             {/* ==================== HEADLINE ==================== */}
//             <section className="relative z-[15] px-5 pt-[clamp(48px,8vh,96px)] text-center max-md:pt-[max(56px,calc(env(safe-area-inset-top)+48px))]">
//               <h1 className="font-['Fraunces',Georgia,serif] text-[clamp(48px,6.4vw,88px)] font-light leading-[0.98] tracking-[-0.015em] text-[#0c1e18] max-md:text-[clamp(40px,12vw,56px)] max-md:leading-[1.0]">
//                 We check.
//                 <span className="mt-0.5 block font-normal italic text-[#1f4a44]">you hire.</span>
//               </h1>
//               <p className="mx-auto mt-[18px] max-w-[460px] px-4 text-[clamp(13.5px,1.15vw,15.5px)] font-normal leading-[1.55] text-[rgba(24,26,22,0.65)] max-md:mt-3 max-md:max-w-[340px] max-md:px-0 max-md:text-[14px] max-md:leading-[1.6]">
//                 Ethiopia's bench VET ሐበሻ across{" "}
//                 <strong className="font-semibold text-[#1f4a44]">{CONFIG.sectors.length} sectors</strong>, ready before the role opens.
//               </p>

//               <div className="mt-[22px] flex flex-wrap items-center justify-center gap-3 max-md:mt-6 max-md:flex-col max-md:gap-2.5 max-md:px-2">
//                 <button
//                   type="button"
//                   onClick={openApply}
//                   className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[#d9a94e] px-6 py-[13px] font-[inherit] text-[13.5px] font-semibold text-[#0c1e18] shadow-[0_8px_20px_-4px_rgba(217,169,78,0.5)] transition-transform duration-200 hover:-translate-y-px active:scale-[0.98] max-md:min-h-[48px] max-md:w-full max-md:max-w-[320px] max-md:text-[15px]"
//                 >
//                   Join the talent pool
//                   <svg width="13" height="13" viewBox="0 0 14 14" fill="none" className="max-md:h-4 max-md:w-4">
//                     <path d="M2.5 7H11.5M11.5 7L7.5 3M11.5 7L7.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
//                   </svg>
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setPromoOpen(true)}
//                   className="inline-flex cursor-pointer items-center justify-center gap-[9px] rounded-full border border-[rgba(12,30,24,0.12)] bg-[rgba(246,243,236,0.88)] py-[7px] pl-[7px] pr-[18px] font-[inherit] text-[13.5px] font-medium text-[#0c1e18] shadow-[0_4px_12px_rgba(12,30,24,0.04)] transition-colors duration-200 hover:bg-white active:scale-[0.98] max-md:min-h-[48px] max-md:w-full max-md:max-w-[320px] max-md:justify-center max-md:py-2 max-md:text-[14px]"
//                 >
//                   <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#0c1e18] text-[#f6f3ec] max-md:h-7 max-md:w-7">
//                     <svg className="ml-px h-[9px] w-[9px]" viewBox="0 0 10 12" fill="none">
//                       <path d="M1.5 1.5L8.5 6L1.5 10.5V1.5Z" fill="currentColor" />
//                     </svg>
//                   </span>
//                   How vetting works
//                 </button>
//               </div>
//             </section>

//             {/* ==================== FLOATING CARD — LEFT ==================== */}
//             <aside className="vh-hide-mobile absolute left-[clamp(24px,7.5vw,112px)] top-[clamp(200px,27vh,260px)] z-[18] w-[clamp(170px,14vw,196px)] -rotate-[4deg] rounded-3xl border-[1.5px] border-white/90 bg-[rgba(246,243,236,0.88)] p-5 pb-6 shadow-[0_18px_40px_-15px_rgba(12,30,24,0.14),0_4px_12px_-4px_rgba(12,30,24,0.06)] backdrop-blur-[16px] transition-transform duration-300 hover:translate-y-[-4px] hover:rotate-0 max-lg:left-6 max-lg:top-[200px]">
//               <div className="mb-[18px] flex h-7 w-7 items-center justify-center gap-[1.5px] rounded-full bg-[rgba(31,74,68,0.1)]" aria-hidden="true">
//                 <span className="block h-1.5 w-[1.8px] rounded-sm bg-[#1f4a44]" />
//                 <span className="block h-[11px] w-[1.8px] rounded-sm bg-[#1f4a44]" />
//                 <span className="block h-[14px] w-[1.8px] rounded-sm bg-[#1f4a44]" />
//                 <span className="block h-[9px] w-[1.8px] rounded-sm bg-[#1f4a44]" />
//                 <span className="block h-[5px] w-[1.8px] rounded-sm bg-[#1f4a44]" />
//               </div>
//               <h3 className="mb-2 text-[14.5px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#0c1e18]">
//                 {statsLoading ? "—" : companies.toLocaleString()} companies
//                 <br />
//                 hiring vetted talent.
//               </h3>
//               <p className="text-[11.5px] leading-[1.45] text-[rgba(24,26,22,0.48)]">Ready before the role opens.</p>
//             </aside>

//             {/* ==================== FLOATING CARD — RIGHT ==================== */}
//             <aside className="vh-hide-mobile absolute right-[clamp(24px,7.2vw,106px)] top-[clamp(230px,30vh,290px)] z-[18] w-[clamp(170px,13.8vw,190px)] rotate-[4deg] rounded-3xl border-[1.5px] border-white/90 bg-[rgba(246,243,236,0.88)] p-5 pb-6 shadow-[0_18px_40px_-15px_rgba(12,30,24,0.14),0_4px_12px_-4px_rgba(12,30,24,0.06)] backdrop-blur-[16px] transition-transform duration-300 hover:translate-y-[-4px] hover:rotate-0 max-lg:right-6 max-lg:top-[230px]">
//               <div className="mb-4 flex items-center">
//                 {partnerList.slice(0, 3).map((p, i) => (
//                   <span key={`${p.name}-${i}`} className="ml-[-7px] flex h-[26px] w-[26px] items-center justify-center overflow-hidden rounded-full border-2 border-[#f6f3ec] bg-white first:ml-0">
//                     {p.logo_url ? <img src={p.logo_url} alt="" className="h-full w-full object-contain p-px" /> : <span className="h-full w-full bg-[rgba(24,26,22,0.08)]" />}
//                   </span>
//                 ))}
//                 <span className="ml-[-6px] flex h-[26px] w-[26px] items-center justify-center rounded-full border border-[rgba(12,30,24,0.12)] bg-[#f6f3ec] text-[13px] font-medium text-[#0c1e18] shadow-[0_2px_5px_rgba(12,30,24,0.06)]">+</span>
//               </div>
//               <h3 className="mb-2 text-[14.5px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#0c1e18]">
//                 {statsLoading ? "—" : candidates.toLocaleString()} vetted
//                 <br />
//                 candidates ready.
//               </h3>
//               <p className="text-[11.5px] leading-[1.45] text-[rgba(24,26,22,0.48)]">Bench-ready across sectors.</p>
//             </aside>

//             {/* ==================== SOCIAL PROOF ==================== */}
//             <div className="vh-hide-mobile absolute bottom-[clamp(90px,16vh,170px)] left-[clamp(24px,7.5vw,112px)] z-[18] max-lg:bottom-[60px] max-lg:left-6">
//               <div className="mb-2.5 h-px w-6 bg-[rgba(12,30,24,0.3)]" />
//               <p className="mb-3 text-[12.5px] font-normal leading-[1.45] text-[rgba(24,26,22,0.65)]">
//                 Trusted by {statsLoading ? "—" : companies.toLocaleString()}+
//                 <br />
//                 companies nationwide.
//               </p>
//               <div className="flex items-center">
//                 {slides.slice(0, 4).map((s, i) => (
//                   <span key={`sp-${s.title}-${i}`} className="ml-[-7px] flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-[#f6f3ec] bg-white first:ml-0">
//                     {s.logo ? <img src={s.logo} alt="" className="h-full w-full object-contain p-px" /> : <span className="h-full w-full bg-[rgba(24,26,22,0.08)]" />}
//                   </span>
//                 ))}
//                 <span className="ml-[-6px] flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(12,30,24,0.12)] bg-[#f6f3ec] text-[13px] font-medium text-[#0c1e18] shadow-[0_2px_5px_rgba(12,30,24,0.06)]">+</span>
//               </div>
//             </div>

//             {/* ==================== CLARITY TAG ==================== */}
//             <div className="vh-hide-mobile absolute bottom-[clamp(70px,12vh,130px)] right-[clamp(24px,7.5vw,112px)] z-[18] flex flex-col items-start max-lg:bottom-[50px] max-lg:right-6">
//               <svg className="mb-2 ml-7 h-4 w-4 text-[#d9a94e]" viewBox="0 0 24 24" fill="none">
//                 <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="currentColor" />
//               </svg>
//               <div className="flex items-center gap-3">
//                 <span className="h-px w-[22px] bg-[rgba(12,30,24,0.3)]" />
//                 <p className="text-xs leading-[1.35] text-[rgba(24,26,22,0.65)]">
//                   Less chaos.
//                   <br />
//                   More clarity.
//                 </p>
//               </div>
//             </div>

//             {/* ==================== CENTER STAGE ==================== */}
//             <div className="pointer-events-none absolute bottom-0 left-1/2 z-[8] h-[clamp(470px,52vh,560px)] w-[clamp(680px,58vw,900px)] -translate-x-1/2 max-md:h-[430px] max-md:w-[calc(100%-16px)] max-md:max-w-[420px]">
//               {/* ghost left */}
//               <div className="vh-hide-mobile absolute left-0 top-[19%] h-[24%] w-[12%] rounded-[18px] border border-white/80 bg-[linear-gradient(135deg,rgba(246,243,236,0.9),rgba(220,224,220,0.55))] opacity-90 [transform:rotateY(42deg)_rotateZ(-8deg)]">
//                 <img src={mainBg} alt="" className="h-full w-full object-cover [filter:grayscale(100%)_brightness(1.3)_contrast(0.75)]" />
//               </div>

//               {/* ==================== HERO PORTRAIT — BLURRED BACKDROP ====================
//                   z-[8] so it sits below ALL arc cards (z-[14]/[16]); image itself blurred on mobile */}
//               <div className="vh-portrait-mask vh-portrait-overlay vh-portrait-wrap-mobile absolute bottom-0 left-1/2 z-[8] h-[clamp(430px,46vh,510px)] w-[clamp(390px,32vw,500px)] -translate-x-1/2 overflow-hidden max-md:h-[330px] max-md:w-[270px]">
//                 <img src={heroPortrait} alt="VetHabesha hero" className="vh-portrait-img-mobile h-full w-full origin-top scale-[1.06] object-cover object-top [filter:grayscale(100%)_contrast(1.08)_brightness(0.96)_sepia(0.06)]" />
//               </div>

//               {/* mountain — mid-right */}
//               <div className="vh-arc-mountain-overlay vh-arc-mobile-card absolute left-[4%] top-[34%] h-[33%] w-[14%] overflow-hidden rounded-[18px] border border-white/65 bg-[#1a1a1a] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(32deg)_rotateZ(-14deg)_skewY(6deg)] max-md:left-auto max-md:right-[4%] max-md:top-[44%] max-md:z-[16] max-md:h-[26%] max-md:w-[24%] max-md:[transform:rotateZ(6deg)]">
//                 <img src={mainBg} alt="" className="h-full w-full object-cover [filter:grayscale(100%)_contrast(1.15)]" />
//               </div>

//               {/* focus card — TOP-LEFT (Check) — z-[18] so it never hides behind portrait */}
//               <div className="vh-arc-focus-overlay vh-arc-mobile-card absolute left-[14%] top-[13%] z-[14] flex h-[17%] w-[21%] flex-col justify-center overflow-hidden rounded-[18px] border border-white/65 bg-[linear-gradient(135deg,rgba(246,243,236,0.95),rgba(226,224,218,0.86))] px-[15px] py-[14px] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(24deg)_rotateZ(-11deg)_skewY(5deg)] max-md:left-[3%] max-md:top-[4%] max-md:z-[18] max-md:h-[19%] max-md:w-[44%] max-md:px-3 max-md:py-2.5 max-md:[transform:rotateZ(-3deg)]">
//                 <div className="mb-1 flex items-center gap-[9px] max-md:gap-2">
//                   <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg bg-[rgba(217,169,78,0.32)] text-[#6b4e12] shadow-[0_4px_10px_rgba(12,30,24,0.1)] max-md:h-6 max-md:w-6">
//                     <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="max-md:h-3.5 max-md:w-3.5">
//                       <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.5" />
//                       <circle cx="12" cy="12" r="3" fill="currentColor" />
//                     </svg>
//                   </span>
//                   <span className="text-[12.5px] font-bold leading-[1.15] text-[#0c1e18] max-md:text-[13px]">Check</span>
//                 </div>
//                 <span className="text-[9px] leading-[1.2] text-[rgba(24,26,22,0.72)] max-md:text-[10px]">Deep vetting, bigger trust.</span>
//               </div>

//               {/* plan card — TOP-RIGHT (Hire) — z-[18] so it sits clearly on top of the portrait */}
//               <div className="vh-arc-plan-overlay vh-arc-mobile-card absolute right-[7%] top-[26%] z-[14] flex h-[17%] w-[20%] flex-col justify-center overflow-hidden rounded-[18px] border border-white/65 bg-[linear-gradient(135deg,rgba(246,243,236,0.94),rgba(218,220,216,0.85))] px-4 py-[14px] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(-28deg)_rotateZ(12deg)_skewY(-6deg)] max-md:left-auto max-md:right-[3%] max-md:top-[4%] max-md:z-[18] max-md:h-[19%] max-md:w-[44%] max-md:px-3 max-md:py-2.5 max-md:[transform:rotateZ(3deg)]">
//                 <div className="mb-1 flex items-center gap-[9px] max-md:gap-2">
//                   <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg bg-[#d9a94e] text-[#0c1e18] shadow-[0_4px_10px_rgba(12,30,24,0.1)] max-md:h-6 max-md:w-6">
//                     <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="max-md:h-3.5 max-md:w-3.5">
//                       <rect x="5" y="5" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
//                     </svg>
//                   </span>
//                   <span className="text-[12.5px] font-bold leading-[1.15] text-[#0c1e18] max-md:text-[13px]">Hire</span>
//                 </div>
//                 <span className="text-[9px] leading-[1.2] text-[rgba(24,26,22,0.72)] max-md:text-[10px]">Turn shortlists into action.</span>
//               </div>

//               {/* ideas card — MID-LEFT (Sectors) — z-[16] above portrait */}
//               <div className="vh-arc-ideas-overlay vh-arc-mobile-card absolute left-[18%] top-[37%] z-[14] flex h-[16%] w-[20%] flex-col justify-center overflow-hidden rounded-[18px] border border-white/65 bg-[linear-gradient(135deg,rgba(246,243,236,0.94),rgba(225,226,222,0.88))] px-[15px] py-[13px] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(18deg)_rotateZ(-8deg)_skewY(4deg)] max-md:left-[3%] max-md:top-[42%] max-md:z-[16] max-md:h-[17%] max-md:w-[42%] max-md:px-3 max-md:py-2.5 max-md:[transform:rotateZ(-2deg)]">
//                 <div className="mb-1 flex items-center gap-[9px] max-md:gap-2">
//                   <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg bg-[rgba(31,74,68,0.22)] text-[#1f4a44] shadow-[0_4px_10px_rgba(12,30,24,0.1)] max-md:h-6 max-md:w-6">
//                     <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="max-md:h-3.5 max-md:w-3.5">
//                       <path d="M5 10.5L12 6L19 10.5V17.5C19 18.3284 18.3284 19 17.5 19H6.5C5.67157 19 5 18.3284 5 17.5V10.5Z" stroke="currentColor" strokeWidth="2" />
//                     </svg>
//                   </span>
//                   <span className="text-[12.5px] font-bold leading-[1.15] text-[#0c1e18] max-md:text-[13px]">Sectors</span>
//                 </div>
//                 <span className="text-[9px] leading-[1.2] text-[rgba(24,26,22,0.72)] max-md:text-[10px]">Covered end-to-end.</span>
//               </div>

//               {/* ghost right */}
//               <div className="vh-hide-mobile absolute right-[12%] top-[13%] h-[24%] w-[12%] rounded-[18px] border border-white/65 bg-[linear-gradient(135deg,rgba(246,243,236,0.88),rgba(218,222,218,0.65))] opacity-85 shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(-38deg)_rotateZ(10deg)]" />

//               {/* space card — BOTTOM-RIGHT — z-[16] */}
//               <div className="vh-arc-space-overlay vh-arc-mobile-card absolute right-[6%] top-[46%] z-[12] h-[29%] w-[16%] overflow-hidden rounded-[18px] border border-white/65 bg-[#111] shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(-26deg)_rotateZ(10deg)_skewY(-5deg)] max-md:left-auto max-md:right-[4%] max-md:top-[70%] max-md:z-[16] max-md:h-[22%] max-md:w-[22%] max-md:[transform:rotateZ(4deg)]">
//                 <img src={mainBg} alt="" className="h-full w-full object-cover [filter:grayscale(100%)_contrast(1.2)]" />
//               </div>

//               {/* ghost far */}
//               <div className="vh-hide-mobile absolute right-[2%] top-[24%] h-[22%] w-[10%] rounded-[18px] border border-white/65 bg-[linear-gradient(135deg,rgba(240,241,238,0.75),rgba(210,214,210,0.45))] opacity-75 shadow-[0_20px_35px_-10px_rgba(12,30,24,0.25),0_4px_12px_rgba(12,30,24,0.1),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[10px] [transform:rotateY(-44deg)_rotateZ(14deg)]" />
//             </div>

//             {/* Bottom fade — moderate on mobile */}
//             <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[130px] bg-[linear-gradient(to_top,#f6f3ec_0%,rgba(246,243,236,0.92)_22%,rgba(246,243,236,0.55)_52%,rgba(246,243,236,0)_100%)] max-md:h-[100px]" />
//           </main>
//         </section>

//         {/* ==================== PARTNER STRIP ==================== */}
//         {hasSlides && (
//           <section className="relative z-[25] bg-[#f6f3ec] px-[clamp(24px,4.2vw,64px)] pb-8 pt-1.5 max-md:px-3 max-md:pb-[max(20px,env(safe-area-inset-bottom))] max-md:pt-0">
//             <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-[18px] rounded-[20px] border border-[rgba(12,30,24,0.08)] bg-[rgba(246,243,236,0.9)] px-[18px] py-[14px] shadow-[0_10px_30px_-18px_rgba(12,30,24,0.18)] max-md:flex-col max-md:items-stretch max-md:gap-3 max-md:px-3.5 max-md:py-3">
//               <div className="flex items-center gap-2 overflow-x-auto pb-0.5 max-md:-mx-1 max-md:px-1 max-md:pb-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
//                 {slides.map((s, i) => (
//                   <button
//                     key={`${s.title}-${i}`}
//                     type="button"
//                     onClick={() => setActiveThumb(i)}
//                     aria-label={`Show ${s.title}`}
//                     className={`h-11 w-11 shrink-0 cursor-pointer rounded-full border border-[rgba(24,26,22,0.12)] bg-white p-0 opacity-50 transition-all duration-[250ms] max-md:h-12 max-md:w-12 ${
//                       i === safeIndex ? "scale-[1.08] border-2 border-[#d9a94e] opacity-100" : ""
//                     }`}
//                   >
//                     {s.logo ? <img src={s.logo} alt="" className="h-full w-full object-contain p-0.5" /> : <span className="h-full w-full bg-[rgba(24,26,22,0.08)]" />}
//                   </button>
//                 ))}
//               </div>

//               <div className="flex min-w-0 flex-1 items-center justify-end gap-[18px] max-md:w-full max-md:flex-none max-md:justify-between max-md:gap-3">
//                 <div className="min-w-0 text-right max-md:flex-1 max-md:text-left">
//                   <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[rgba(24,26,22,0.48)]">Next partner</p>
//                   <p className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold text-[#0c1e18] max-md:text-[15px]">{slide?.title}</p>
//                   {slide?.tagline && <p className="truncate text-[11.5px] text-[rgba(24,26,22,0.65)] max-md:text-xs">{slide.tagline}</p>}
//                 </div>

//                 <div className="flex items-center gap-2.5 max-md:shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => setActiveThumb((i) => (i + 1) % slides.length)}
//                     aria-label="Next"
//                     className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-[#0c1e18] text-[#f6f3ec] transition-colors duration-200 hover:bg-[#1f4a44] active:scale-95 max-md:h-11 max-md:w-11"
//                   >
//                     <svg className="h-4 w-4 max-md:h-[18px] max-md:w-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                       <polyline points="9 18 15 12 9 6" />
//                     </svg>
//                   </button>

//                   <button
//                     type="button"
//                     onClick={onProcessClick}
//                     className="inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent font-[inherit] text-xs font-medium text-[rgba(24,26,22,0.65)] transition-colors duration-200 hover:text-[#1f4a44] max-md:min-h-[44px] max-md:text-[13px]"
//                   >
//                     Browse all partners
//                     <svg className="h-[13px] w-[13px] max-md:h-[15px] max-md:w-[15px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
//                       <path d="M5 12h14" />
//                       <path d="m12 5 7 7-7 7" />
//                     </svg>
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </section>
//         )}
//       </div>

//       <PromoVideoModal open={promoOpen} onClose={() => setPromoOpen(false)} />
//     </>
//   );
// }