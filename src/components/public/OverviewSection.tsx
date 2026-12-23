import { useMemo, useState } from "react";

import Reveal from "./Reveal";
import { useApplyModal } from "../apply/ApplyModalContext";

export default function OverviewSection() {
  const { open: openApply } = useApplyModal();
  const [copied, setCopied] = useState(false);
  const [hoveredDot, setHoveredDot] = useState<number | null>(null);

  const inviteUrl = useMemo(() => {
    if (typeof window === "undefined") return "/#apply";
    return `${window.location.origin}/#apply`;
  }, []);

  const copyInvite = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteUrl);
      } else {
        const el = document.createElement("textarea");
        el.value = inviteUrl;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked — user can copy the input
    }
  };

  const scrollTo = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b"
      style={{
        borderColor: "var(--public-line)",
        background: "#EBE9E4",
      }}
    >
      {/* ==================== BACKGROUND LAYER ==================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(115deg, transparent 32%, rgba(217,169,78,0.10) 48%, rgba(217,169,78,0.04) 60%, transparent 74%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 40% 40%, transparent 45%, rgba(24,26,22,0.06) 100%)",
        }}
      />

      {/* ==================== MAIN COMPOSITION ==================== */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 pb-12 pt-10 sm:px-10 sm:pb-20 sm:pt-14">
        <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-14">
          {/* ============ LEFT: professional rounded image ============ */}
          <Reveal>
            <div className="relative mx-auto w-full max-w-[420px] md:mx-0">
              {/* Main image card */}
              <div
                className="
                  relative aspect-[4/5] w-full overflow-hidden
                  rounded-[28px] sm:rounded-[36px]
                  shadow-[0_30px_60px_-30px_rgba(24,26,22,0.45)]
                "
                style={{ background: "rgba(24,26,22,0.08)" }}
              >
                <img
                  src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=900&q=85&auto=format&fit=crop"
                  alt="Ethiopian professionals collaborating"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />

                {/* Soft bottom gradient for the floating chip */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-40"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(12,24,20,0.72), transparent)",
                  }}
                />

                {/* Soft inner ring — no circle, just a rounded card edge */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[28px] sm:rounded-[36px]"
                  style={{
                    boxShadow:
                      "inset 0 0 0 1px rgba(255,255,255,0.25), inset 0 0 60px rgba(24,26,22,0.14)",
                  }}
                />

                {/* Gold accent bar */}
                <span
                  aria-hidden="true"
                  className="absolute left-5 top-5 h-10 w-1 rounded-full"
                  style={{ background: "var(--public-gold)" }}
                />

                {/* Floating stat chip */}
                <div
                  className="
                    absolute bottom-5 left-5 right-5 flex items-center gap-3
                    rounded-2xl px-4 py-3 backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-auto
                  "
                  style={{
                    background: "rgba(12,24,20,0.55)",
                    border: "1px solid rgba(246,243,236,0.14)",
                  }}
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: "var(--public-gold)",
                      color: "var(--public-ink)",
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <div>
                    <p
                      className="text-[12.5px] font-semibold leading-tight"
                      style={{ color: "var(--public-paper)" }}
                    >
                      Vet-Habeshated bench
                    </p>
                    <p
                      className="mt-0.5 text-[11px]"
                      style={{ color: "rgba(246,243,236,0.65)" }}
                    >
                      Ready before the role opens
                    </p>
                  </div>
                </div>
              </div>

              {/* Offset gold frame behind — editorial depth */}
              <span
                aria-hidden="true"
                className="
                  pointer-events-none absolute -bottom-4 -right-4 -z-10
                  h-full w-full rounded-[28px] sm:rounded-[36px]
                "
                style={{
                  background: "rgba(217,169,78,0.16)",
                  border: "1px solid rgba(217,169,78,0.3)",
                }}
              />
            </div>
          </Reveal>

          {/* ============ RIGHT: eyebrow + editorial headline + copy + CTAs ============ */}
          <Reveal>
            <div className="relative">
              <p
                className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em]"
                style={{ color: "rgba(24,26,22,0.55)" }}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--public-teal)" }}
                />
                Vet-Habeshated talent, ready before you hire
              </p>

              <h2 className="mt-3 leading-[0.95]">
                <span
                  className="block text-[clamp(28px,5.2vw,62px)] font-light tracking-tight"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    color: "rgba(24,26,22,0.72)",
                  }}
                >
                  Where talent,
                </span>
                <span
                  className="mt-1 block text-[clamp(32px,6vw,76px)] font-extrabold uppercase tracking-tight"
                  style={{ color: "rgba(24,26,22,0.9)" }}
                >
                  meets,
                  <span
                    className="relative ml-1 inline-block"
                    style={{ color: "var(--public-teal)" }}
                  >
                    opportunities
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-1 -z-10 h-2 rounded-sm"
                      style={{ background: "rgba(31,74,68,0.14)" }}
                    />
                  </span>
                  .
                </span>
              </h2>

              <p
                className="mt-6 max-w-[46ch] text-[14px] leading-relaxed sm:text-[14.5px]"
                style={{ color: "rgba(24,26,22,0.68)" }}
              >
                We vet professionals before the role opens. When you're
                ready to hire, we introduce the right candidates — not
                hundreds of CVs.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#apply"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("apply");
                  }}
                  className="
                    group/cta relative inline-flex items-center gap-2
                    overflow-hidden rounded-full px-6 py-3
                    text-[14px] font-medium
                    transition-all duration-300
                    hover:-translate-y-0.5 active:translate-y-0
                    focus:outline-none focus-visible:ring-2
                    focus-visible:ring-offset-2
                  "
                  style={{
                    background: "var(--public-teal)",
                    color: "var(--public-paper)",
                    boxShadow: "0 10px 24px -12px rgba(31,74,68,0.6)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="
                      pointer-events-none absolute inset-0 -translate-x-full
                      bg-gradient-to-r from-transparent via-white/20 to-transparent
                      transition-transform duration-700 group-hover/cta:translate-x-full
                    "
                  />
                  <span className="relative">Join the talent pool</span>
                  <span
                    aria-hidden="true"
                    className="relative transition-transform duration-300 group-hover/cta:translate-x-1"
                  >
                    →
                  </span>
                </a>

                <a
                  href="#sectors"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("sectors");
                  }}
                  className="
                    rounded-full px-4 py-3 text-[14px] font-medium
                    underline-offset-4 transition-colors hover:underline
                  "
                  style={{ color: "rgba(24,26,22,0.75)" }}
                >
                  See who's in the pool
                </a>
              </div>

              {/* Micro-stat row */}
              <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
                <div>
                  <p
                    className="text-[28px] leading-none tabular-nums"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      color: "rgba(24,26,22,0.88)",
                    }}
                  >
                    4.9
                  </p>
                  <p
                    className="mt-1 text-[10.5px] uppercase tracking-[0.16em]"
                    style={{ color: "rgba(24,26,22,0.5)" }}
                  >
                    Candidate rating
                  </p>
                </div>

                <div
                  className="h-10 w-px"
                  style={{ background: "rgba(24,26,22,0.15)" }}
                />

                <div>
                  <p
                    className="text-[14px] font-medium"
                    style={{ color: "rgba(24,26,22,0.85)" }}
                  >
                    People &amp; Culture team
                  </p>
                  <p
                    className="mt-0.5 max-w-[26ch] text-[12px] leading-snug"
                    style={{ color: "rgba(24,26,22,0.55)" }}
                  >
                    Vetted across 47 sectors — ready when you are.
                  </p>
                </div>
              </div>

              {/* Right-side dot matrix — hidden on small screens */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 top-24 hidden md:grid"
                style={{
                  gridTemplateColumns: "repeat(3, 6px)",
                  gap: "12px",
                }}
              >
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: hoveredDot === i ? 10 : 6,
                      height: hoveredDot === i ? 10 : 6,
                      background:
                        hoveredDot === i
                          ? "var(--public-teal)"
                          : "rgba(24,26,22,0.15)",
                      marginLeft: hoveredDot === i ? -2 : 0,
                      marginTop: hoveredDot === i ? -2 : 0,
                    }}
                    onMouseEnter={() => setHoveredDot(i)}
                    onMouseLeave={() => setHoveredDot(null)}
                  />
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* ==================== COMPACT INVITE BANNER ==================== */}
        <Reveal className="mt-14 sm:mt-16">
          <div
            className="
              group relative flex flex-col gap-4 rounded-2xl border p-5
              transition-all duration-500
              hover:-translate-y-0.5
              hover:shadow-[0_18px_40px_-24px_rgba(31,74,68,0.45)]
              md:flex-row md:items-center md:justify-between
            "
            style={{
              borderColor: "var(--public-line)",
              background: "var(--public-paper-raised)",
            }}
          >
            <div className="min-w-0">
              <p className="text-[14px] font-medium">
                Know someone great? Send them the link.
              </p>
              <p
                className="mt-0.5 text-[13px]"
                style={{ color: "rgba(24,26,22,0.6)" }}
              >
                They'll land on the apply form.
              </p>
            </div>

            <div className="flex min-w-0 flex-1 items-center gap-2 md:max-w-md">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="
                  min-w-0 flex-1 rounded-full border px-4 py-2
                  font-mono text-[12.5px] outline-none
                  transition-all duration-200
                  focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]
                "
                style={{
                  borderColor: "rgba(24,26,22,0.2)",
                  background: "var(--public-paper)",
                  color: "rgba(24,26,22,0.8)",
                }}
                aria-label="Invite link"
              />
              <button
                type="button"
                onClick={copyInvite}
                aria-live="polite"
                className="
                  group/btn relative shrink-0 overflow-hidden rounded-full
                  px-4 py-2 text-[13px] font-medium
                  transition-all duration-200 hover:-translate-y-0.5
                "
                style={{
                  background: copied
                    ? "var(--public-teal)"
                    : "rgba(24,26,22,0.08)",
                  color: copied
                    ? "var(--public-paper)"
                    : "rgba(24,26,22,0.85)",
                  border: "1px solid",
                  borderColor: copied
                    ? "var(--public-teal)"
                    : "rgba(24,26,22,0.22)",
                }}
              >
                <span className="relative inline-flex items-center gap-1.5">
                  {copied ? (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-3.5 w-3.5 animate-scale-pop"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Copied
                    </>
                  ) : (
                    <>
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
                        <rect x="9" y="9" width="13" height="13" rx="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      Copy
                    </>
                  )}
                </span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* ==================== BOTTOM ICON STRIP ==================== */}
        <div className="relative mt-12 flex items-center justify-between gap-4 sm:mt-14">
          <div className="flex items-center gap-5 sm:gap-10">
            {[
              {
                icon: "sectors",
                label: "Sectors",
                onClick: () => scrollTo("sectors"),
              },
              {
                icon: "process",
                label: "Process",
                onClick: () => scrollTo("process"),
              },
              {
                icon: "team",
                label: "Team",
                onClick: () => scrollTo("team"),
              },
              {
                icon: "after",
                label: "After",
                onClick: () => scrollTo("after"),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                aria-label={item.label}
                className="
                  group flex flex-col items-center gap-1
                  transition-all duration-200 hover:-translate-y-0.5
                "
                style={{ color: "rgba(24,26,22,0.55)" }}
              >
                <span className="transition-colors duration-200 group-hover:text-[var(--public-teal)]">
                  <StripIcon name={item.icon} />
                </span>
                <span className="text-[9.5px] font-medium uppercase tracking-[0.14em] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openApply}
            aria-label="Join the talent pool"
            className="
              group flex h-12 w-12 items-center justify-center rounded-full
              transition-all duration-300 hover:-translate-y-0.5
              hover:shadow-[0_14px_30px_-14px_rgba(31,74,68,0.6)]
            "
            style={{
              background: "var(--public-paper)",
              color: "var(--public-teal)",
              boxShadow: "0 8px 20px -10px rgba(24,26,22,0.4)",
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
              className="h-5 w-5 transition-transform duration-300 group-hover:scale-110"
            >
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      `}</style>
    </section>
  );
}

/* ============================================================
   Strip icon — minimal outline glyphs
   ============================================================ */
function StripIcon({ name }: { name: string }) {
  const cls = "h-5 w-5";
  switch (name) {
    case "sectors":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cls}
        >
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "process":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cls}
        >
          <path d="M4 22h16" />
          <path d="M5 8h14l1 10H4L5 8z" />
          <path d="M8 8V6a4 4 0 0 1 8 0v2" />
        </svg>
      );
    case "team":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cls}
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "after":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cls}
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    default:
      return null;
  }
}