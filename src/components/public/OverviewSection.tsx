import { useMemo, useState } from "react";

import Reveal from "./Reveal";
import { useApplyModal } from "../apply/ApplyModalContext";
import phonephoto from "../../../src/assets/overview.png";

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
    <>
<style>{`
  /* Mask: top fades in softly, bottom fades out, sides feather */
  .ov-portrait-mask {
    background: #EBE9E4;
    -webkit-mask-image:
      linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 4%, #000 10%, #000 72%, transparent 100%),
      linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 4%, rgba(0,0,0,0.5) 12%, #000 24%, #000 76%, rgba(0,0,0,0.5) 88%, rgba(0,0,0,0.15) 96%, transparent 100%);
    -webkit-mask-composite: source-in;
    mask-image:
      linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 4%, #000 10%, #000 72%, transparent 100%),
      linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 4%, rgba(0,0,0,0.5) 12%, #000 24%, #000 76%, rgba(0,0,0,0.5) 88%, rgba(0,0,0,0.15) 96%, transparent 100%);
    mask-composite: intersect;
  }

  /* Overlay: bottom fade only — no side gradients, no shadow seam */
  .ov-portrait-overlay::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(to bottom, rgba(235,233,228,0) 0%, rgba(235,233,228,0) 48%, rgba(235,233,228,0.18) 62%, rgba(235,233,228,0.65) 78%, #EBE9E4 92%, #EBE9E4 100%);
  }

  .ov-portrait-img {
    filter: grayscale(100%) contrast(1.02) brightness(1.0);
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center top;
  }

  /* Heavy blurred bottom fade layer */
  .ov-portrait-blur-bottom {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    height: 80%;
    pointer-events: none;
    backdrop-filter: blur(40px) saturate(0.85);
    -webkit-backdrop-filter: blur(40px) saturate(0.85);
    -webkit-mask-image: linear-gradient(
      to top,
      #000 0%,
      #000 34%,
      rgba(0,0,0,0.9) 50%,
      rgba(0,0,0,0.65) 68%,
      rgba(0,0,0,0.3) 84%,
      transparent 100%
    );
    mask-image: linear-gradient(
      to top,
      #000 0%,
      #000 34%,
      rgba(0,0,0,0.9) 50%,
      rgba(0,0,0,0.65) 68%,
      rgba(0,0,0,0.3) 84%,
      transparent 100%
    );
    background: linear-gradient(
      to top,
      #EBE9E4 0%,
      #EBE9E4 20%,
      rgba(235,233,228,0.92) 36%,
      rgba(235,233,228,0.62) 56%,
      rgba(235,233,228,0.3) 78%,
      rgba(235,233,228,0) 100%
    );
  }

  @media (max-width: 768px) {
    .ov-portrait-mask {
      background: #EBE9E4;
      -webkit-mask-image:
        linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 4%, #000 10%, #000 72%, transparent 100%),
        linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 4%, rgba(0,0,0,0.5) 12%, #000 24%, #000 76%, rgba(0,0,0,0.5) 88%, rgba(0,0,0,0.15) 96%, transparent 100%);
      mask-image:
        linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 4%, #000 10%, #000 72%, transparent 100%),
        linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 4%, rgba(0,0,0,0.5) 12%, #000 24%, #000 76%, rgba(0,0,0,0.5) 88%, rgba(0,0,0,0.15) 96%, transparent 100%);
    }
    .ov-portrait-overlay::after {
      background:
        linear-gradient(to bottom, rgba(235,233,228,0) 0%, rgba(235,233,228,0) 50%, rgba(235,233,228,0.22) 64%, rgba(235,233,228,0.7) 80%, #EBE9E4 94%, #EBE9E4 100%);
    }
    .ov-portrait-img {
      filter: grayscale(100%) contrast(1.02) brightness(1.0);
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center top;
    }
    .ov-portrait-blur-bottom {
      height: 82%;
      backdrop-filter: blur(36px) saturate(0.85);
      -webkit-backdrop-filter: blur(36px) saturate(0.85);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`}</style>

      <section
        id="overview"
        className="relative overflow-hidden border-b"
        style={{
          borderColor: "var(--public-line)",
          background: "#EBE9E4",
        }}
      >
        {/* Background layers */}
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

        {/* Main composition — full width, small gutter */}
        <div className="relative z-10 w-full px-4 pb-6 pt-10 sm:px-8 sm:py-16 lg:px-12">
          <div className="grid items-start gap-4 md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] md:gap-14 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] xl:gap-20">
            <Reveal>
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[480px] md:aspect-auto md:h-[620px]">
                <div className="ov-portrait-mask ov-portrait-overlay relative h-full w-full overflow-hidden">
                  <img
                    src={phonephoto}
                    alt="Ethiopian professionals collaborating"
                    className="ov-portrait-img"
                    loading="lazy"
                  />

                  <div aria-hidden="true" className="ov-portrait-blur-bottom" />

                  {/* Stat chip */}
                  <div className="absolute inset-x-0 bottom-[24%] z-20 flex justify-center px-4 sm:bottom-[26%]">
                    <div
                      className="flex w-[340px] items-center gap-3 rounded-2xl px-4 py-3 sm:w-[450px] sm:gap-4 sm:px-6 sm:py-4"
                      style={{
                        background: "rgba(12,24,20,0.72)",
                        border: "1px solid rgba(246,243,236,0.18)",
                        boxShadow: "0 18px 40px -16px rgba(0,0,0,0.55)",
                      }}
                    >
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-12 sm:w-12"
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
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4 sm:h-5 sm:w-5"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <div className="min-w-0 leading-tight">
                        <p
                          className="truncate text-[14px] font-semibold sm:text-[17px]"
                          style={{ color: "var(--public-paper)" }}
                        >
                          VET ሐበሻ bench
                        </p>
                        <p
                          className="mt-1 text-[11.5px] sm:text-[13px]"
                          style={{ color: "rgba(246,243,236,0.72)" }}
                        >
                          Ready before the role opens
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* RIGHT: editorial text + top-right fact cards */}
            <Reveal>
              <div className="relative">
                {/* Top row: eyebrow + fact cards on the right */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <p
                    className="inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.18em] sm:text-[11px]"
                    style={{ color: "rgba(24,26,22,0.55)" }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: "var(--public-teal)" }}
                    />
                    VET ሐበሻ talent, ready before you hire
                  </p>

                  {/* Small fact cards — top right */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                      { k: "47", v: "Sectors" },
                      { k: "4.9", v: "Rating" },
                      { k: "48h", v: "Turnaround" },
                    ].map((f) => (
                      <div
                        key={f.v}
                        className="rounded-xl px-2.5 py-2 text-center sm:px-3 sm:py-2.5"
                        style={{
                          background: "var(--public-paper-raised)",
                          border: "1px solid var(--public-line)",
                        }}
                      >
                        <p
                          className="text-[15px] font-semibold leading-none tabular-nums sm:text-[17px]"
                          style={{
                            fontFamily: "'Fraunces', serif",
                            color: "rgba(24,26,22,0.9)",
                          }}
                        >
                          {f.k}
                        </p>
                        <p
                          className="mt-1 text-[8.5px] font-medium uppercase tracking-[0.12em] sm:text-[9px]"
                          style={{ color: "rgba(24,26,22,0.5)" }}
                        >
                          {f.v}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <h2 className="mt-3 leading-[0.95]">
                  <span
                    className="block text-[clamp(26px,4.6vw,64px)] font-light tracking-tight"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      color: "rgba(24,26,22,0.72)",
                    }}
                  >
                    We check.
                  </span>
                  <span
                    className="mt-1 block text-[clamp(30px,5.4vw,78px)] font-extrabold uppercase tracking-tight"
                    style={{ color: "rgba(24,26,22,0.9)" }}
                  >
                    you
                    <span
                      className="relative ml-1 inline-block"
                      style={{ color: "var(--public-teal)" }}
                    >
                      hire.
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
                  className="mt-5 max-w-[52ch] text-[14px] leading-relaxed sm:mt-6 sm:text-[15.5px]"
                  style={{ color: "rgba(24,26,22,0.68)" }}
                >
                  We vet professionals before the role opens. When you're
                  ready to hire, we introduce the right candidates — not
                  hundreds of CVs. Every profile is screened for skill, proof
                  of work, and communication before it ever reaches your desk.
                </p>

                {/* Sector chips */}
                <div className="mt-6 flex flex-wrap gap-2 sm:mt-7">
                  {[
                    "Engineering",
                    "Health",
                    "Finance",
                    "Logistics",
                    "Construction",
                    "Agri-tech",
                    "Hospitality",
                  ].map((s) => (
                    <span
                      key={s}
                      className="rounded-full px-3 py-1 text-[11.5px] font-medium sm:text-[12.5px]"
                      style={{
                        background: "rgba(24,26,22,0.06)",
                        color: "rgba(24,26,22,0.72)",
                        border: "1px solid rgba(24,26,22,0.10)",
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
                  <a
                    href="#apply"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo("apply");
                    }}
                    className="
                      group/cta relative inline-flex items-center gap-2
                      overflow-hidden rounded-full px-5 py-2.5
                      text-[13.5px] font-medium
                      transition-all duration-300
                      hover:-translate-y-0.5 active:translate-y-0
                      focus:outline-none focus-visible:ring-2
                      focus-visible:ring-offset-2
                      sm:px-6 sm:py-3 sm:text-[14px]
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
                      rounded-full px-4 py-2.5 text-[13.5px] font-medium
                      underline-offset-4 transition-colors hover:underline
                      sm:py-3 sm:text-[14px]
                    "
                    style={{ color: "rgba(24,26,22,0.75)" }}
                  >
                    See who's in the pool
                  </a>
                </div>

                {/* Micro-stat row */}
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-10 sm:gap-x-10 sm:gap-y-4">
                  <div>
                    <p
                      className="text-[24px] leading-none tabular-nums sm:text-[28px]"
                      style={{
                        fontFamily: "'Fraunces', serif",
                        color: "rgba(24,26,22,0.88)",
                      }}
                    >
                      4.9
                    </p>
                    <p
                      className="mt-1 text-[10px] uppercase tracking-[0.16em] sm:text-[10.5px]"
                      style={{ color: "rgba(24,26,22,0.5)" }}
                    >
                      Candidate rating
                    </p>
                  </div>

                  <div
                    className="hidden h-10 w-px sm:block"
                    style={{ background: "rgba(24,26,22,0.15)" }}
                  />

                  <div>
                    <p
                      className="text-[13.5px] font-medium sm:text-[14px]"
                      style={{ color: "rgba(24,26,22,0.85)" }}
                    >
                      Vet ሐበሻ team
                    </p>
                    <p
                      className="mt-0.5 max-w-[26ch] text-[11.5px] leading-snug sm:text-[12px]"
                      style={{ color: "rgba(24,26,22,0.55)" }}
                    >
                      Vetted across 47 sectors — ready when you are.
                    </p>
                  </div>

                  <div
                    className="hidden h-10 w-px sm:block"
                    style={{ background: "rgba(24,26,22,0.15)" }}
                  />

                  <div>
                    <p
                      className="text-[13.5px] font-medium sm:text-[14px]"
                      style={{ color: "rgba(24,26,22,0.85)" }}
                    >
                      48h turnaround
                    </p>
                    <p
                      className="mt-0.5 max-w-[26ch] text-[11.5px] leading-snug sm:text-[12px]"
                      style={{ color: "rgba(24,26,22,0.55)" }}
                    >
                      Shortlist delivered after the role opens.
                    </p>
                  </div>
                </div>

                {/* Top-right decorative cluster */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-2 hidden md:block lg:-right-8"
                >
                  <div className="relative h-40 w-40">
                    <div
                      className="absolute right-0 top-0 h-28 w-28 rounded-full"
                      style={{
                        background:
                          "radial-gradient(circle at 30% 30%, rgba(217,169,78,0.28), rgba(217,169,78,0.04) 70%)",
                      }}
                    />
                    <div
                      className="absolute right-6 top-8 grid"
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
                </div>
              </div>
            </Reveal>
          </div>

          {/* Invite banner — moved up, less bottom space */}
          <Reveal className="mt-8 sm:mt-10">
            <div
              className="
                group relative flex flex-col gap-4 rounded-2xl border p-4
                transition-all duration-500
                hover:-translate-y-0.5
                hover:shadow-[0_18px_40px_-24px_rgba(31,74,68,0.45)]
                sm:p-5
                md:flex-row md:items-center md:justify-between
              "
              style={{
                borderColor: "var(--public-line)",
                background: "var(--public-paper-raised)",
              }}
            >
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium sm:text-[14px]">
                  Know someone great? Send them the link.
                </p>
                <p
                  className="mt-0.5 text-[12.5px] sm:text-[13px]"
                  style={{ color: "rgba(24,26,22,0.6)" }}
                >
                  They'll land on the apply form.
                </p>
              </div>

              <div className="flex min-w-0 flex-1 items-center gap-2 md:max-w-lg">
                <input
                  type="text"
                  readOnly
                  value={inviteUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="
                    min-w-0 flex-1 rounded-full border px-3.5 py-2
                    font-mono text-[11.5px] outline-none
                    transition-all duration-200
                    focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]
                    sm:px-4 sm:text-[12.5px]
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
                    px-3.5 py-2 text-[12.5px] font-medium
                    transition-all duration-200 hover:-translate-y-0.5
                    sm:px-4 sm:text-[13px]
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
                          className="h-3.5 w-3.5"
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

          {/* Bottom icon strip — tightened */}
          <div className="relative mt-6 flex items-center justify-between gap-4 sm:mt-8">
            <div className="flex items-center gap-4 sm:gap-10">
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
                  <span className="text-[9px] font-medium uppercase tracking-[0.14em] opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:text-[9.5px]">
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
                group flex h-11 w-11 items-center justify-center rounded-full
                transition-all duration-300 hover:-translate-y-0.5
                hover:shadow-[0_14px_30px_-14px_rgba(31,74,68,0.6)]
                sm:h-12 sm:w-12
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
      </section>
    </>
  );
}

/* StripIcon — unchanged */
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

// import { useMemo, useState } from "react";

// import Reveal from "./Reveal";
// import { useApplyModal } from "../apply/ApplyModalContext";
// import  phonephoto from "../../../src/assets/overview.png"

// export default function OverviewSection() {
//   const { open: openApply } = useApplyModal();
//   const [copied, setCopied] = useState(false);
//   const [hoveredDot, setHoveredDot] = useState<number | null>(null);

//   const inviteUrl = useMemo(() => {
//     if (typeof window === "undefined") return "/#apply";
//     return `${window.location.origin}/#apply`;
//   }, []);

//   const copyInvite = async () => {
//     try {
//       if (navigator.clipboard?.writeText) {
//         await navigator.clipboard.writeText(inviteUrl);
//       } else {
//         const el = document.createElement("textarea");
//         el.value = inviteUrl;
//         el.style.position = "fixed";
//         el.style.opacity = "0";
//         document.body.appendChild(el);
//         el.select();
//         document.execCommand("copy");
//         document.body.removeChild(el);
//       }
//       setCopied(true);
//       setTimeout(() => setCopied(false), 2200);
//     } catch {
//       // Clipboard blocked — user can copy the input
//     }
//   };

//   const scrollTo = (id: string) => {
//     document
//       .getElementById(id)
//       ?.scrollIntoView({ behavior: "smooth", block: "start" });
//   };

//   return (
//     <section
//       id="overview"
//       className="relative overflow-hidden border-b"
//       style={{
//         borderColor: "var(--public-line)",
//         background: "#EBE9E4",
//       }}
//     >
//       {/* Background layers */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0"
//         style={{
//           background:
//             "linear-gradient(115deg, transparent 32%, rgba(217,169,78,0.10) 48%, rgba(217,169,78,0.04) 60%, transparent 74%)",
//         }}
//       />
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0"
//         style={{
//           background:
//             "radial-gradient(ellipse 70% 60% at 40% 40%, transparent 45%, rgba(24,26,22,0.06) 100%)",
//         }}
//       />

//       {/* Main composition */}
//       <div className="relative z-10 mx-auto max-w-[1280px] px-4 pb-10 pt-8 sm:px-10 sm:pb-20 sm:pt-14">
//         <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-14">
//           {/* LEFT: professional rounded image */}
//           <Reveal>
//             {/* <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[420px] md:mx-0"> */}
//              <div className="relative mx-auto w-full max-w-[430px] sm:max-w-[440px] md:mx-0"> 
//               {/* Main image card */}
//              {/* <div
//               className="
//                 relative aspect-[5/4] max-h-[280px] w-full overflow-hidden
//                 rounded-[24px] sm:aspect-[4/5] sm:max-h-none sm:rounded-[36px]
//                 shadow-[0_30px_60px_-30px_rgba(24,26,22,0.45)]
//               "
//               style={{ background: "rgba(24,26,22,0.08)" }}
//             > */}
//               <img
//                 src={phonephoto}
//                 alt="Ethiopian professionals collaborating"
//                 className="h-full w-full object-cover"
//                 loading="lazy"
//               />

//   {/* Dominant dark linear gradient — 0.9 alpha */}
//   {/* <div
//     aria-hidden="true"
//     className="absolute inset-0"
//     style={{
//       background:
//         "linear-gradient(135deg, rgba(12,24,20,0.90) 0%, rgba(12,24,20,0.78) 30%, rgba(12,24,20,0.55) 55%, rgba(12,24,20,0.85) 100%)",
//     }}
//   /> */}
//   {/* Top fade */}
//   {/* <div
//     aria-hidden="true"
//     className="absolute inset-x-0 top-0 h-2/5"
//     style={{
//       background:
//         "linear-gradient(to bottom, rgba(12,24,20,0.35) 0%, rgba(12,24,20,0) 100%)",
//     }}
//   /> */}
//   {/* Bottom fade for stat chip */}
//   {/* <div
//     aria-hidden="true"
//     className="absolute inset-x-0 bottom-0 h-28 sm:h-40"
//     style={{
//       background:
//         "linear-gradient(to top, rgba(12,24,20,0.92) 0%, rgba(12,24,20,0.6) 45%, rgba(12,24,20,0) 100%)",
//     }}
//   /> */}

//   {/* Soft inner ring */}
//   {/* <span
//     aria-hidden="true"
//     className="pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[36px]"
//     style={{
//       boxShadow:
//         "inset 0 0 0 1px rgba(255,255,255,0.25), inset 0 0 60px rgba(24,26,22,0.14)",
//     }}
//   /> */}

//   {/* Gold accent bar */}
//   {/* <span
//     aria-hidden="true"
//     className="absolute left-4 top-4 h-8 w-1 rounded-full sm:left-5 sm:top-5 sm:h-10"
//     style={{ background: "var(--public-gold)" }}
//   /> */}

//   {/* Floating stat chip */}
//   <div
//     className="
//       absolute bottom-3 left-3 right-3 flex items-center gap-2.5
//       rounded-2xl px-3 py-2 backdrop-blur-md
//       sm:bottom-6 sm:left-6 sm:right-auto sm:gap-3 sm:px-4 sm:py-3
//     "
//     style={{
//       background: "rgba(12,24,20,0.55)",
//       border: "1px solid rgba(246,243,236,0.14)",
//     }}
//   >
//     <span
//       className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9"
//       style={{
//         background: "var(--public-gold)",
//         color: "var(--public-ink)",
//       }}
//     >
//       <svg
//         xmlns="http://www.w3.org/2000/svg"
//         viewBox="0 0 24 24"
//         fill="none"
//         stroke="currentColor"
//         strokeWidth="2.2"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//         className="h-3 w-3 sm:h-4 sm:w-4"
//       >
//         <polyline points="20 6 9 17 4 12" />
//       </svg>
//     </span>
//     <div>
//       <p
//         className="text-[11px] font-semibold leading-tight sm:text-[12.5px]"
//         style={{ color: "var(--public-paper)" }}
//       >
//         VET ሐበሻ bench
//       </p>
//       <p
//         className="mt-0.5 text-[9.5px] sm:text-[11px]"
//         style={{ color: "rgba(246,243,236,0.65)" }}
//       >
//         Ready before the role opens
//       </p>
//     </div>
//   </div>
// </div>

//               {/* Offset gold frame — hidden on small screens */}
//               {/* <span
//                 aria-hidden="true"
//                 className="
//                   pointer-events-none absolute -bottom-4 -right-4 -z-10
//                   hidden h-full w-full rounded-[24px] sm:block sm:rounded-[36px]
//                 "
//                 style={{
//                   background: "rgba(217,169,78,0.16)",
//                   border: "1px solid rgba(217,169,78,0.3)",
//                 }}
//               /> */}
//             {/* </div> */}
//           </Reveal>

//           {/* RIGHT: editorial text */}
//           <Reveal>
//             <div className="relative">
//               <p
//                 className="inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.18em] sm:text-[11px]"
//                 style={{ color: "rgba(24,26,22,0.55)" }}
//               >
//                 <span
//                   aria-hidden="true"
//                   className="h-1.5 w-1.5 rounded-full"
//                   style={{ background: "var(--public-teal)" }}
//                 />
//                 VET ሐበሻ talent, ready before you hire
//               </p>

//               <h2 className="mt-3 leading-[0.95]">
//                 <span
//                   className="block text-[clamp(24px,5.2vw,62px)] font-light tracking-tight"
//                   style={{
//                     fontFamily: "'Fraunces', serif",
//                     color: "rgba(24,26,22,0.72)",
//                   }}
//                 >
//                   We check.
//                 </span>
//                 <span
//                   className="mt-1 block text-[clamp(28px,6vw,76px)] font-extrabold uppercase tracking-tight"
//                   style={{ color: "rgba(24,26,22,0.9)" }}
//                 >
//                   you
//                   <span
//                     className="relative ml-1 inline-block"
//                     style={{ color: "var(--public-teal)" }}
//                   >
//                     hire.
//                     <span
//                       aria-hidden="true"
//                       className="absolute inset-x-0 bottom-1 -z-10 h-2 rounded-sm"
//                       style={{ background: "rgba(31,74,68,0.14)" }}
//                     />
//                   </span>
//                   .
//                 </span>
//               </h2>

//               <p
//                 className="mt-5 max-w-[46ch] text-[13.5px] leading-relaxed sm:mt-6 sm:text-[14.5px]"
//                 style={{ color: "rgba(24,26,22,0.68)" }}
//               >
//                 We vet professionals before the role opens. When you're
//                 ready to hire, we introduce the right candidates — not
//                 hundreds of CVs.
//               </p>

//               <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
//                 <a
//                   href="#apply"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     scrollTo("apply");
//                   }}
//                   className="
//                     group/cta relative inline-flex items-center gap-2
//                     overflow-hidden rounded-full px-5 py-2.5
//                     text-[13.5px] font-medium
//                     transition-all duration-300
//                     hover:-translate-y-0.5 active:translate-y-0
//                     focus:outline-none focus-visible:ring-2
//                     focus-visible:ring-offset-2
//                     sm:px-6 sm:py-3 sm:text-[14px]
//                   "
//                   style={{
//                     background: "var(--public-teal)",
//                     color: "var(--public-paper)",
//                     boxShadow: "0 10px 24px -12px rgba(31,74,68,0.6)",
//                   }}
//                 >
//                   <span
//                     aria-hidden="true"
//                     className="
//                       pointer-events-none absolute inset-0 -translate-x-full
//                       bg-gradient-to-r from-transparent via-white/20 to-transparent
//                       transition-transform duration-700 group-hover/cta:translate-x-full
//                     "
//                   />
//                   <span className="relative">Join the talent pool</span>
//                   <span
//                     aria-hidden="true"
//                     className="relative transition-transform duration-300 group-hover/cta:translate-x-1"
//                   >
//                     →
//                   </span>
//                 </a>

//                 <a
//                   href="#sectors"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     scrollTo("sectors");
//                   }}
//                   className="
//                     rounded-full px-4 py-2.5 text-[13.5px] font-medium
//                     underline-offset-4 transition-colors hover:underline
//                     sm:py-3 sm:text-[14px]
//                   "
//                   style={{ color: "rgba(24,26,22,0.75)" }}
//                 >
//                   See who's in the pool
//                 </a>
//               </div>

//               {/* Micro-stat row */}
//               <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-10 sm:gap-x-10 sm:gap-y-4">
//                 <div>
//                   <p
//                     className="text-[24px] leading-none tabular-nums sm:text-[28px]"
//                     style={{
//                       fontFamily: "'Fraunces', serif",
//                       color: "rgba(24,26,22,0.88)",
//                     }}
//                   >
//                     4.9
//                   </p>
//                   <p
//                     className="mt-1 text-[10px] uppercase tracking-[0.16em] sm:text-[10.5px]"
//                     style={{ color: "rgba(24,26,22,0.5)" }}
//                   >
//                     Candidate rating
//                   </p>
//                 </div>

//                 <div
//                   className="hidden h-10 w-px sm:block"
//                   style={{ background: "rgba(24,26,22,0.15)" }}
//                 />

//                 <div>
//                   <p
//                     className="text-[13.5px] font-medium sm:text-[14px]"
//                     style={{ color: "rgba(24,26,22,0.85)" }}
//                   >
//                     Vet ሐበሻ team
//                   </p>
//                   <p
//                     className="mt-0.5 max-w-[26ch] text-[11.5px] leading-snug sm:text-[12px]"
//                     style={{ color: "rgba(24,26,22,0.55)" }}
//                   >
//                     Vetted across 47 sectors — ready when you are.
//                   </p>
//                 </div>
//               </div>

//               {/* Dot matrix — hidden until md */}
//               <div
//                 aria-hidden="true"
//                 className="pointer-events-none absolute -right-6 top-24 hidden md:grid"
//                 style={{
//                   gridTemplateColumns: "repeat(3, 6px)",
//                   gap: "12px",
//                 }}
//               >
//                 {Array.from({ length: 9 }).map((_, i) => (
//                   <span
//                     key={i}
//                     className="rounded-full transition-all duration-300"
//                     style={{
//                       width: hoveredDot === i ? 10 : 6,
//                       height: hoveredDot === i ? 10 : 6,
//                       background:
//                         hoveredDot === i
//                           ? "var(--public-teal)"
//                           : "rgba(24,26,22,0.15)",
//                       marginLeft: hoveredDot === i ? -2 : 0,
//                       marginTop: hoveredDot === i ? -2 : 0,
//                     }}
//                     onMouseEnter={() => setHoveredDot(i)}
//                     onMouseLeave={() => setHoveredDot(null)}
//                   />
//                 ))}
//               </div>
//             </div>
//           </Reveal>
//         </div>

//         {/* Invite banner */}
//         <Reveal className="mt-10 sm:mt-16">
//           <div
//             className="
//               group relative flex flex-col gap-4 rounded-2xl border p-4
//               transition-all duration-500
//               hover:-translate-y-0.5
//               hover:shadow-[0_18px_40px_-24px_rgba(31,74,68,0.45)]
//               sm:p-5
//               md:flex-row md:items-center md:justify-between
//             "
//             style={{
//               borderColor: "var(--public-line)",
//               background: "var(--public-paper-raised)",
//             }}
//           >
//             <div className="min-w-0">
//               <p className="text-[13.5px] font-medium sm:text-[14px]">
//                 Know someone great? Send them the link.
//               </p>
//               <p
//                 className="mt-0.5 text-[12.5px] sm:text-[13px]"
//                 style={{ color: "rgba(24,26,22,0.6)" }}
//               >
//                 They'll land on the apply form.
//               </p>
//             </div>

//             <div className="flex min-w-0 flex-1 items-center gap-2 md:max-w-md">
//               <input
//                 type="text"
//                 readOnly
//                 value={inviteUrl}
//                 onFocus={(e) => e.currentTarget.select()}
//                 className="
//                   min-w-0 flex-1 rounded-full border px-3.5 py-2
//                   font-mono text-[11.5px] outline-none
//                   transition-all duration-200
//                   focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]
//                   sm:px-4 sm:text-[12.5px]
//                 "
//                 style={{
//                   borderColor: "rgba(24,26,22,0.2)",
//                   background: "var(--public-paper)",
//                   color: "rgba(24,26,22,0.8)",
//                 }}
//                 aria-label="Invite link"
//               />
//               <button
//                 type="button"
//                 onClick={copyInvite}
//                 aria-live="polite"
//                 className="
//                   group/btn relative shrink-0 overflow-hidden rounded-full
//                   px-3.5 py-2 text-[12.5px] font-medium
//                   transition-all duration-200 hover:-translate-y-0.5
//                   sm:px-4 sm:text-[13px]
//                 "
//                 style={{
//                   background: copied
//                     ? "var(--public-teal)"
//                     : "rgba(24,26,22,0.08)",
//                   color: copied
//                     ? "var(--public-paper)"
//                     : "rgba(24,26,22,0.85)",
//                   border: "1px solid",
//                   borderColor: copied
//                     ? "var(--public-teal)"
//                     : "rgba(24,26,22,0.22)",
//                 }}
//               >
//                 <span className="relative inline-flex items-center gap-1.5">
//                   {copied ? (
//                     <>
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="2.4"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         className="h-3.5 w-3.5"
//                       >
//                         <polyline points="20 6 9 17 4 12" />
//                       </svg>
//                       Copied
//                     </>
//                   ) : (
//                     <>
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="1.8"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         className="h-3.5 w-3.5"
//                       >
//                         <rect x="9" y="9" width="13" height="13" rx="2" />
//                         <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
//                       </svg>
//                       Copy
//                     </>
//                   )}
//                 </span>
//               </button>
//             </div>
//           </div>
//         </Reveal>

//         {/* Bottom icon strip */}
//         <div className="relative mt-10 flex items-center justify-between gap-4 sm:mt-14">
//           <div className="flex items-center gap-4 sm:gap-10">
//             {[
//               {
//                 icon: "sectors",
//                 label: "Sectors",
//                 onClick: () => scrollTo("sectors"),
//               },
//               {
//                 icon: "process",
//                 label: "Process",
//                 onClick: () => scrollTo("process"),
//               },
//               {
//                 icon: "team",
//                 label: "Team",
//                 onClick: () => scrollTo("team"),
//               },
//               {
//                 icon: "after",
//                 label: "After",
//                 onClick: () => scrollTo("after"),
//               },
//             ].map((item) => (
//               <button
//                 key={item.label}
//                 type="button"
//                 onClick={item.onClick}
//                 aria-label={item.label}
//                 className="
//                   group flex flex-col items-center gap-1
//                   transition-all duration-200 hover:-translate-y-0.5
//                 "
//                 style={{ color: "rgba(24,26,22,0.55)" }}
//               >
//                 <span className="transition-colors duration-200 group-hover:text-[var(--public-teal)]">
//                   <StripIcon name={item.icon} />
//                 </span>
//                 <span className="text-[9px] font-medium uppercase tracking-[0.14em] opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:text-[9.5px]">
//                   {item.label}
//                 </span>
//               </button>
//             ))}
//           </div>

//           <button
//             type="button"
//             onClick={openApply}
//             aria-label="Join the talent pool"
//             className="
//               group flex h-11 w-11 items-center justify-center rounded-full
//               transition-all duration-300 hover:-translate-y-0.5
//               hover:shadow-[0_14px_30px_-14px_rgba(31,74,68,0.6)]
//               sm:h-12 sm:w-12
//             "
//             style={{
//               background: "var(--public-paper)",
//               color: "var(--public-teal)",
//               boxShadow: "0 8px 20px -10px rgba(24,26,22,0.4)",
//             }}
//           >
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="1.8"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               className="h-5 w-5 transition-transform duration-300 group-hover:scale-110"
//             >
//               <path d="M7 17 17 7" />
//               <path d="M8 7h9v9" />
//             </svg>
//           </button>
//         </div>
//       </div>

//       <style>{`
//         @media (prefers-reduced-motion: reduce) {
//           *, *::before, *::after { animation: none !important; transition: none !important; }
//         }
//       `}</style>
//     </section>
//   );
// }

// /* StripIcon — unchanged */
// function StripIcon({ name }: { name: string }) {
//   const cls = "h-5 w-5";
//   switch (name) {
//     case "sectors":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="1.5"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           className={cls}
//         >
//           <rect x="3" y="3" width="7" height="7" rx="1" />
//           <rect x="14" y="3" width="7" height="7" rx="1" />
//           <rect x="3" y="14" width="7" height="7" rx="1" />
//           <rect x="14" y="14" width="7" height="7" rx="1" />
//         </svg>
//       );
//     case "process":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="1.5"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           className={cls}
//         >
//           <path d="M4 22h16" />
//           <path d="M5 8h14l1 10H4L5 8z" />
//           <path d="M8 8V6a4 4 0 0 1 8 0v2" />
//         </svg>
//       );
//     case "team":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="1.5"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           className={cls}
//         >
//           <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//           <circle cx="9" cy="7" r="4" />
//           <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
//           <path d="M16 3.13a4 4 0 0 1 0 7.75" />
//         </svg>
//       );
//     case "after":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="1.5"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           className={cls}
//         >
//           <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
//         </svg>
//       );
//     default:
//       return null;
//   }
// }