import { useMemo, useState } from "react";

import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

export default function OverviewSection() {
  const [copied, setCopied] = useState(false);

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

  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b"
      style={{ borderColor: "var(--public-line)" }}
    >
      {/* Soft radial halo behind the headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(31,74,68,0.08), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px] px-8 py-20 md:py-24">
        {/* ---------- Hero row: copy left, visual right ---------- */}
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_1fr] md:gap-16">
          {/* ---------- Left: short copy ---------- */}
          <Reveal>
            <div>
              <p
                className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] font-medium tracking-wide"
                style={{
                  borderColor: "var(--public-line)",
                  color: "var(--public-teal)",
                  background: "var(--public-paper-raised)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--public-teal)" }}
                />
                Pre-vetted talent, ready before you hire
              </p>

              <h2
                className="text-[clamp(30px,4.6vw,52px)] font-medium leading-[1.08] tracking-tight"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Hire from a bench,
                <br />
                not from a
                <span
                  className="relative ml-1 inline-block"
                  style={{ color: "var(--public-teal)" }}
                >
                  stack
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1 -z-10 h-2 rounded-sm"
                    style={{ background: "rgba(31,74,68,0.12)" }}
                  />
                </span>
                .
              </h2>

              <p
                className="mt-5 max-w-[44ch] text-[15.5px] leading-relaxed"
                style={{ color: "rgba(24,26,22,0.7)" }}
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
                    document
                      .getElementById("apply")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="
                    group/cta relative inline-flex items-center gap-2
                    overflow-hidden rounded-sm px-6 py-3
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
                  className="rounded-sm px-4 py-3 text-[14px] font-medium underline-offset-4 transition-colors hover:underline"
                  style={{ color: "rgba(24,26,22,0.75)" }}
                >
                  See who's in the pool
                </a>
              </div>
            </div>
          </Reveal>

          {/* ---------- Right: illustration ---------- */}
          <Reveal>
            <HeroIllustration />
          </Reveal>
        </div>

        {/* ---------- Compact invite banner ---------- */}
        <Reveal className="mt-16">
          <div
            className="
              group relative flex flex-col gap-4 rounded-lg border p-5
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
                  min-w-0 flex-1 rounded-sm border px-3 py-2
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
                  group/btn relative shrink-0 overflow-hidden rounded-sm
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
      </div>
    </section>
  );
}

/* ============================================================
 * Hero illustration — inline SVG (no external assets needed)
 * ============================================================ */
function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[460px]">
      {/* Soft frame */}
      <div
        className="relative rounded-2xl border p-5 shadow-[0_24px_60px_-30px_rgba(31,74,68,0.45)]"
        style={{
          borderColor: "var(--public-line)",
          background: "var(--public-paper-raised)",
        }}
      >
        {/* Mini "candidate cards" stacked like a story */}
        <div className="space-y-3">
          {/* Top card — highlighted match */}
          <div
            className="flex items-center gap-3 rounded-lg border p-3 shadow-sm"
            style={{
              borderColor: "rgba(31,74,68,0.35)",
              background: "var(--public-paper)",
            }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-semibold"
              style={{
                background: "rgba(31,74,68,0.14)",
                color: "var(--public-teal)",
              }}
            >
              SE
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[rgba(24,26,22,0.9)]">
                Software Engineer
              </p>
              <p
                className="mt-0.5 text-[11.5px]"
                style={{ color: "rgba(24,26,22,0.55)" }}
              >
                Senior · Remote · Python / Django
              </p>
            </div>
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
              style={{
                background: "var(--public-teal)",
                color: "var(--public-paper)",
              }}
            >
              Vetted
            </span>
          </div>

          {/* Middle card */}
          <div
            className="flex items-center gap-3 rounded-lg border p-3"
            style={{
              borderColor: "var(--public-line)",
              background: "var(--public-paper)",
            }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-semibold"
              style={{
                background: "rgba(24,26,22,0.08)",
                color: "rgba(24,26,22,0.7)",
              }}
            >
              PM
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[rgba(24,26,22,0.9)]">
                Product Manager
              </p>
              <p
                className="mt-0.5 text-[11.5px]"
                style={{ color: "rgba(24,26,22,0.55)" }}
              >
                Mid-level · Hybrid · Addis Ababa
              </p>
            </div>
          </div>

          {/* Bottom card */}
          <div
            className="flex items-center gap-3 rounded-lg border p-3"
            style={{
              borderColor: "var(--public-line)",
              background: "var(--public-paper)",
            }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-semibold"
              style={{
                background: "rgba(24,26,22,0.08)",
                color: "rgba(24,26,22,0.7)",
              }}
            >
              DA
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[rgba(24,26,22,0.9)]">
                Data Analyst
              </p>
              <p
                className="mt-0.5 text-[11.5px]"
                style={{ color: "rgba(24,26,22,0.55)" }}
              >
                Junior · On-site · SQL / Python
              </p>
            </div>
          </div>
        </div>

        {/* Footer stat strip */}
        <div
          className="mt-4 flex items-center justify-between rounded-md border px-3 py-2 text-[11.5px]"
          style={{
            borderColor: "var(--public-line)",
            background: "rgba(31,74,68,0.05)",
            color: "rgba(24,26,22,0.7)",
          }}
        >
          <span>
            <strong style={{ color: "var(--public-teal)" }}>47</strong> sectors
          </span>
          <span style={{ color: "rgba(24,26,22,0.35)" }}>·</span>
          <span>
            <strong style={{ color: "var(--public-teal)" }}>120+</strong>{" "}
            vetted
          </span>
          <span style={{ color: "rgba(24,26,22,0.35)" }}>·</span>
          <span>
            <strong style={{ color: "var(--public-teal)" }}>48h</strong>{" "}
            turnaround
          </span>
        </div>
      </div>

      {/* Floating accent dots */}
      <span
        aria-hidden="true"
        className="absolute -left-3 top-6 h-2 w-2 rounded-full"
        style={{ background: "var(--public-teal)", opacity: 0.5 }}
      />
      <span
        aria-hidden="true"
        className="absolute -right-2 bottom-10 h-1.5 w-1.5 rounded-full"
        style={{ background: "var(--public-teal)", opacity: 0.4 }}
      />
    </div>
  );
}