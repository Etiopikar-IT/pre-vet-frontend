import { useEffect, useRef, useState } from "react";

import { CONFIG } from "./config";
import Reveal from "./Reveal";
import { useApplyModal } from "../apply/ApplyModalContext";
import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";
import type { PublicStats } from "../../types";

interface HeroProps {
  onProcessClick: () => void;
}

/* ---------------------------------------------------------------
   Placeholder imagery — Habesha professionals.
   Swap these for your own assets in public/images/hero/ later.
   --------------------------------------------------------------- */
const AVATARS = [
  // Ethiopian woman, portrait
  "https://images.unsplash.com/photo-1600486913747-55e5470d6f40?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
  // Ethiopian man, Addis Ababa
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
  // Ethiopian woman, smiling
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
  // Ethiopian man, portrait
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
];

// Ethiopian team / office scene
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1000&q=85&auto=format&fit=crop";

/* ---------------------------------------------------------------
   Count-up with ease-out cubic. Respects reduced motion.
   --------------------------------------------------------------- */
function useCountUp(target: number | null, duration = 1600) {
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

/* ---------------------------------------------------------------
   Mouse-parallax — returns dx/dy in -1..1
   --------------------------------------------------------------- */
function useParallax() {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const x = (e.clientX - cx) / rect.width;
      const y = (e.clientY - cy) / rect.height;
      setTilt({
        x: Math.max(-1, Math.min(1, x)),
        y: Math.max(-1, Math.min(1, y)),
      });
    };

    const onLeave = () => setTilt({ x: 0, y: 0 });

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return { ref, tilt };
}

/* ---------------------------------------------------------------
   Stat block — near-white numbers with shadow, strong contrast
   --------------------------------------------------------------- */
function StatBlock({
  value,
  label,
  loading,
  delay = 0,
}: {
  value: number | null;
  label: string;
  loading: boolean;
  delay?: number;
}) {
  const animated = useCountUp(loading ? null : value);
  const isReady = !loading && value !== null;

  return (
    <div
      className="group relative flex flex-col"
      style={{
        animation: `statReveal 700ms ${delay}ms cubic-bezier(.22,.61,.36,1) both`,
      }}
    >
      {/* Number — near-white on dark glass */}
      <span
        className="text-[clamp(46px,6.2vw,68px)] leading-[0.85] tabular-nums transition-transform duration-500 group-hover:-translate-y-1"
        style={{
          fontFamily: "'Fraunces', serif",
          fontWeight: 500,
          color: "rgba(246,243,236,0.98)",
          letterSpacing: "-0.02em",
          textShadow: "0 2px 24px rgba(0,0,0,0.45)",
        }}
      >
        {isReady ? (
          animated.toLocaleString()
        ) : (
          <span style={{ opacity: 0.4 }}>—</span>
        )}
      </span>

      {/* Label */}
      <span
        className="mt-3 text-[11px] font-medium uppercase tracking-[0.16em]"
        style={{ color: "rgba(246,243,236,0.78)" }}
      >
        {label}
      </span>

      {isReady && (
        <span
          aria-hidden="true"
          className="mt-2 h-[3px] w-10 origin-left rounded-full transition-transform duration-500 group-hover:scale-x-150"
          style={{
            background: "rgba(246,243,236,0.9)",
            animation: "dotPulse 2.6s ease-in-out infinite",
          }}
        />
      )}
    </div>
  );
}

/* ============================================================
   Hero
   ============================================================ */
export default function Hero({ onProcessClick }: HeroProps) {
  const { open: openApply } = useApplyModal();
  const { data: stats, loading: statsLoading } = useData<PublicStats>(
    endpoints.accounts.publicStats,
  );

  const { ref: parallaxRef, tilt } = useParallax();

  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="relative overflow-hidden border-b"
      style={{ borderColor: "var(--public-line)" }}
    >
      {/* Dual radial halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 50% at 20% 25%, rgba(31,74,68,0.09), transparent 65%), radial-gradient(ellipse 45% 45% at 92% 78%, rgba(31,74,68,0.06), transparent 65%)",
        }}
      />

      {/* Dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(24,26,22,0.16) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage:
            "radial-gradient(ellipse at center, black 40%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 40%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto grid max-w-[1120px] gap-12 px-8 py-20 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-12 md:py-24">
        {/* ============ LEFT: copy ============ */}
        <Reveal>
          <div>
            {/* Eyebrow badge */}
            <p
              className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11.5px] font-medium uppercase tracking-[0.14em]"
              style={{
                borderColor: "var(--public-line)",
                color: "var(--public-teal)",
                background: "var(--public-paper-raised)",
              }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background: "var(--public-teal)",
                  animation: "dotPulse 2.4s ease-in-out infinite",
                }}
              />
              Pre-vetted talent
            </p>

            {/* Headline */}
            <h1
              className="text-[clamp(40px,6vw,76px)] leading-[0.98] tracking-[-0.02em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 500,
              }}
            >
              Hire from the
              <br />
              bench, not
              <br />
              the{" "}
              <span
                className="relative inline-block"
                style={{ color: "var(--public-teal)" }}
              >
                stack
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 -z-10 h-3 origin-left rounded-sm"
                  style={{
                    background: "rgba(31,74,68,0.14)",
                    animation:
                      "underlineSweep 1.2s 0.3s cubic-bezier(.22,1,.36,1) both",
                  }}
                />
              </span>
              .
            </h1>

            {/* Pitch */}
            <p
              className="mt-6 max-w-[42ch] text-[16.5px] leading-relaxed"
              style={{ color: "rgba(24,26,22,0.72)" }}
            >
              We vet professionals before the role opens — so you get three
              great candidates instead of three hundred CVs.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openApply}
                className="
                  group/cta relative inline-flex items-center gap-2
                  overflow-hidden rounded-sm px-6 py-3
                  text-[14.5px] font-medium
                  transition-all duration-300
                  hover:-translate-y-0.5 active:translate-y-0
                  focus:outline-none focus-visible:ring-2
                  focus-visible:ring-offset-2 focus-visible:ring-[rgba(31,74,68,0.5)]
                "
                style={{
                  background: "var(--public-teal)",
                  color: "var(--public-paper)",
                  boxShadow: "0 10px 26px -14px rgba(31,74,68,0.7)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="
                    pointer-events-none absolute inset-0 -translate-x-full
                    bg-gradient-to-r from-transparent via-white/25 to-transparent
                    transition-transform duration-700
                    group-hover/cta:translate-x-full
                  "
                />
                <span className="relative">Join the talent pool</span>
                <span
                  aria-hidden="true"
                  className="relative transition-transform duration-300 group-hover/cta:translate-x-1"
                >
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={onProcessClick}
                className="
                  group inline-flex items-center gap-2 rounded-sm px-4 py-3
                  text-[14.5px] font-medium transition-colors
                  hover:text-[rgba(24,26,22,0.95)]
                  focus:outline-none focus-visible:ring-2
                  focus-visible:ring-[rgba(31,74,68,0.4)]
                "
                style={{ color: "rgba(24,26,22,0.7)" }}
              >
                <span>See how vetting works</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Avatar stack + count */}
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <div className="flex items-center">
                <div className="flex -space-x-2">
                  {AVATARS.map((src, i) => (
                    <img
                      key={src}
                      src={src}
                      alt=""
                      loading="lazy"
                      className="
                        h-9 w-9 rounded-full border-2 object-cover
                        transition-transform duration-300 hover:-translate-y-1
                      "
                      style={{
                        borderColor: "var(--public-paper)",
                        animation: `avatarIn 500ms ${300 + i * 90}ms cubic-bezier(.22,1,.36,1) both`,
                      }}
                    />
                  ))}
                </div>
                <span
                  className="ml-3 text-[12px]"
                  style={{ color: "rgba(24,26,22,0.55)" }}
                >
                  <strong style={{ color: "rgba(24,26,22,0.85)" }}>
                    {stats?.candidates
                      ? stats.candidates.toLocaleString()
                      : "—"}
                  </strong>{" "}
                  vetted candidates on file
                </span>
              </div>
            </div>

            {/* Trust row */}
            <div
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px]"
              style={{ color: "rgba(24,26,22,0.5)" }}
            >
              <span className="flex items-center gap-1.5">
                <CheckDot />
                Vetted before the job opens
              </span>
              <span className="flex items-center gap-1.5">
                <CheckDot />
                No spam, no dead CVs
              </span>
              <span className="flex items-center gap-1.5">
                <CheckDot />
                You choose who to meet
              </span>
            </div>
          </div>
        </Reveal>

        {/* ============ RIGHT: visual ============ */}
        <Reveal>
          <div
            ref={parallaxRef}
            data-hero-anim
            className="relative"
            style={{
              animation: "softFloat 9s ease-in-out infinite",
              transform: `translate3d(${tilt.x * 6}px, ${
                tilt.y * 6 - scrollY * 0.06
              }px, 0)`,
              transition: "transform 300ms cubic-bezier(.22,1,.36,1)",
              willChange: "transform",
            }}
          >
            {/* Main image card */}
            <div
              className="relative overflow-hidden rounded-2xl border shadow-[0_24px_60px_-30px_rgba(31,74,68,0.45)]"
              style={{ borderColor: "var(--public-line)" }}
            >
              <img
                src={HERO_IMAGE}
                alt="Habesha professionals collaborating"
                className="h-[440px] w-full object-cover"
                loading="eager"
                // fetchpriority="high"
              />

              {/* Strong gradient overlay so LIVE pill + stats pop */}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(10,12,10,0.85) 0%, rgba(10,12,10,0.4) 35%, rgba(10,12,10,0.05) 60%, rgba(10,12,10,0.25) 100%)",
                }}
              />

              {/* LIVE pill */}
              <span
                className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                style={{
                  background: "var(--public-teal)",
                  color: "var(--public-paper)",
                  boxShadow: "0 8px 20px -10px rgba(31,74,68,0.6)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    background: "var(--public-paper)",
                    animation: "dotPulse 1.8s ease-in-out infinite",
                  }}
                />
                Live
              </span>

              {/* Glass stats card */}
              <div
                className="absolute inset-x-4 bottom-4 rounded-xl border p-5"
                style={{
                  borderColor: "rgba(246,243,236,0.22)",
                  background: "rgba(12,14,12,0.72)",
                  WebkitBackdropFilter: "blur(14px)",
                  backdropFilter: "blur(14px)",
                  boxShadow: "0 12px 40px -16px rgba(0,0,0,0.5)",
                }}
              >
                <div className="grid grid-cols-2 gap-6">
                  <StatBlock
                    value={stats?.companies ?? null}
                    label="Companies hiring"
                    loading={statsLoading}
                    delay={0}
                  />
                  <StatBlock
                    value={stats?.candidates ?? null}
                    label="Candidates on file"
                    loading={statsLoading}
                    delay={140}
                  />
                </div>
              </div>
            </div>

            {/* Floating mini-candidate card #1 */}
            <div
              className="
                absolute -left-6 top-8 hidden w-56 rounded-xl border p-3
                shadow-[0_14px_30px_-14px_rgba(31,74,68,0.45)]
                md:block
              "
              style={{
                borderColor: "var(--public-line)",
                background: "var(--public-paper-raised)",
                animation: "cardFloatA 7s ease-in-out infinite",
              }}
            >
              <div className="flex items-center gap-3">
                <img
                  src={AVATARS[0]}
                  alt=""
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-[rgba(24,26,22,0.9)]">
                    Software Engineer
                  </p>
                  <p
                    className="mt-0.5 truncate text-[11px]"
                    style={{ color: "rgba(24,26,22,0.55)" }}
                  >
                    Senior · Remote
                  </p>
                </div>
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    background: "rgba(31,74,68,0.12)",
                    color: "var(--public-teal)",
                  }}
                >
                  Vetted
                </span>
              </div>
            </div>

            {/* Floating mini-candidate card #2 */}
            <div
              className="
                absolute -right-4 bottom-28 hidden w-52 rounded-xl border p-3
                shadow-[0_14px_30px_-14px_rgba(31,74,68,0.45)]
                md:block
              "
              style={{
                borderColor: "var(--public-line)",
                background: "var(--public-paper-raised)",
                animation: "cardFloatB 9s ease-in-out infinite",
              }}
            >
              <div className="flex items-center gap-3">
                <img
                  src={AVATARS[2]}
                  alt=""
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-[rgba(24,26,22,0.9)]">
                    Product Manager
                  </p>
                  <p
                    className="mt-0.5 truncate text-[11px]"
                    style={{ color: "rgba(24,26,22,0.55)" }}
                  >
                    Mid · Hybrid
                  </p>
                </div>
              </div>
            </div>

            {/* Accent dots */}
            <span
              aria-hidden="true"
              className="absolute -left-4 bottom-12 h-2 w-2 rounded-full"
              style={{ background: "var(--public-teal)", opacity: 0.4 }}
            />
            <span
              aria-hidden="true"
              className="absolute -right-2 top-16 h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--public-teal)", opacity: 0.5 }}
            />
          </div>
        </Reveal>
      </div>

      {/* ============ Animations ============ */}
      <style>{`
        @keyframes statReveal {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes dotPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.4; transform: scale(0.6); }
        }
        @keyframes softFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-6px); }
        }
        @keyframes cardFloatA {
          0%, 100% { transform: translateY(0) rotate(-1.5deg); }
          50%      { transform: translateY(-8px) rotate(-1.5deg); }
        }
        @keyframes cardFloatB {
          0%, 100% { transform: translateY(0) rotate(1.5deg); }
          50%      { transform: translateY(-10px) rotate(1.5deg); }
        }
        @keyframes underlineSweep {
          0%   { transform: scaleX(0); opacity: 0; }
          100% { transform: scaleX(1); opacity: 1; }
        }
        @keyframes avatarIn {
          from { opacity: 0; transform: translateY(8px) scale(0.85); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-hero-anim] *, [data-hero-anim] { animation: none !important; }
          [data-hero-anim] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

/* ---------- Small checkmark for the trust row ---------- */
function CheckDot() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4 w-4 items-center justify-center rounded-full"
      style={{
        background: "rgba(31,74,68,0.1)",
        color: "var(--public-teal)",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-2.5 w-2.5"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  );
}