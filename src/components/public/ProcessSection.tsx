import { useEffect, useRef, useState } from "react";

import Reveal from "./Reveal";
import { useApplyModal } from "../apply/ApplyModalContext";

const STEPS = [
  {
    num: "1",
    title: "Sourcing & nomination",
    body: "You come to us through our network, an event, a referral, or a direct application — no role needs to be open.",
  },
  {
    num: "2",
    title: "Assessment & screening",
    body: "Role-specific skill assessments, a behavioral interview, and — for creative and technical tracks — a portfolio or project review.",
  },
  {
    num: "3",
    title: "Tagging & categorization",
    body: "We record your sector fit, readiness (immediate, near-term, long-term), core strengths, and current engagement status.",
  },
  {
    num: "4",
    title: "Standing consideration",
    body: "Your profile stays active in a centralized system, visible to hiring managers as roles come open.",
  },
];

export default function ProcessSection() {
  const { open: openApply } = useApplyModal();
  const sectionRef = useRef<HTMLElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [inView, setInView] = useState(false);
  const [nodePoints, setNodePoints] = useState<{ x: number; y: number }[]>([]);
  const [spineSize, setSpineSize] = useState({ w: 0, h: 0 });

  /* ---------- Trigger reveal ---------- */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setInView(true);
        });
      },
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* ---------- Measure node centers ---------- */
  useEffect(() => {
    const measure = () => {
      const spine = spineRef.current;
      if (!spine) return;
      const sRect = spine.getBoundingClientRect();

      const points = nodeRefs.current.map((node) => {
        if (!node) return { x: 0, y: sRect.height / 2 };
        const nRect = node.getBoundingClientRect();
        return {
          x: nRect.left + nRect.width / 2 - sRect.left,
          y: nRect.top + nRect.height / 2 - sRect.top,
        };
      });

      setNodePoints(points);
      setSpineSize({ w: sRect.width, h: sRect.height });
    };

    measure();
    // Re-measure after fonts/images/layout settle
    const t1 = setTimeout(measure, 100);
    const t2 = setTimeout(measure, 400);

    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", measure);
    };
  }, []);

  /* ---------- Build a smooth path through the node points ---------- */
  const pathD = buildSmoothPath(nodePoints);

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative overflow-hidden border-b"
      style={{
        borderColor: "var(--public-line)",
        background: "var(--public-paper)",
      }}
    >
      {/* Background halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/3 hidden h-[520px] w-[520px] rounded-full md:block"
        style={{
          background:
            "radial-gradient(circle, rgba(31,74,68,0.07) 0%, rgba(31,74,68,0.02) 45%, transparent 70%)",
          animation: "floatSlow 12s ease-in-out infinite",
        }}
      />

      <div className="relative mx-auto max-w-[1360px] px-6 py-16 sm:px-10 sm:py-20">
        {/* ==================== HEADING + CTA ==================== */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
          <Reveal>
            <div>
              <p
                className="text-[11px] font-bold uppercase tracking-[0.18em]"
                style={{ color: "var(--public-gold)" }}
              >
                How vetting works
              </p>
              <h2
                className="mt-4 max-w-[20ch] text-[clamp(32px,4.4vw,48px)] font-semibold leading-[1.08] tracking-tight"
                style={{ color: "rgba(24,26,22,0.92)" }}
              >
                We have the best team
                <br />
                and best process.
              </h2>
              <p
                className="mt-5 max-w-[44ch] text-[14px] leading-relaxed"
                style={{ color: "rgba(24,26,22,0.6)" }}
              >
                Four stages, from first contact to a place on the bench —
                each one designed to make sure we know who you are before
                the role opens.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="lg:pb-2">
              <button
                type="button"
                onClick={openApply}
                className="
                  group/cta relative inline-flex items-center gap-2
                  overflow-hidden rounded-full px-6 py-3
                  text-[13px] font-semibold
                  transition-all duration-300
                  hover:-translate-y-0.5 active:translate-y-0
                "
                style={{
                  background: "var(--public-gold)",
                  color: "var(--public-ink)",
                  boxShadow: "0 12px 28px -14px rgba(217,169,78,0.6)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="
                    pointer-events-none absolute inset-0 -translate-x-full
                    bg-gradient-to-r from-transparent via-white/30 to-transparent
                    transition-transform duration-700 group-hover/cta:translate-x-full
                  "
                />
                <span className="relative">Get started</span>
                <span
                  aria-hidden="true"
                  className="relative transition-transform duration-300 group-hover/cta:translate-x-1"
                >
                  →
                </span>
              </button>
            </div>
          </Reveal>
        </div>

        {/* ==================== SPINE + STEPS (desktop) ==================== */}
        <div className="relative mt-16 hidden md:block">
          {/* Spine container — this is the coordinate space for the SVG */}
          <div ref={spineRef} className="relative h-[160px]">
            {/* The SVG path — built dynamically from the node positions */}
            {spineSize.w > 0 && (
              <svg
                viewBox={`0 0 ${spineSize.w} ${spineSize.h}`}
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="spineGrad"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--public-gold)"
                      stopOpacity="0.4"
                    />
                    <stop offset="25%" stopColor="#d97757" stopOpacity="1" />
                    <stop offset="75%" stopColor="#d97757" stopOpacity="1" />
                    <stop
                      offset="100%"
                      stopColor="var(--public-gold)"
                      stopOpacity="0.85"
                    />
                  </linearGradient>
                  <filter
                    id="spineGlow"
                    x="-10%"
                    y="-50%"
                    width="120%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <path
                  d={pathD}
                  fill="none"
                  stroke="url(#spineGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#spineGlow)"
                  style={{
                    strokeDasharray: 2000,
                    strokeDashoffset: inView ? 0 : 2000,
                    transition:
                      "stroke-dashoffset 2.4s cubic-bezier(.22,1,.36,1)",
                  }}
                />

                {inView && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="var(--public-gold)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.55"
                    style={{
                      strokeDasharray: "6 14",
                      animation: "dashFlow 1.6s linear infinite",
                    }}
                  />
                )}
              </svg>
            )}

            {/* 4 node circles, positioned in a grid inside the spine */}
            <div className="absolute inset-0 grid grid-cols-4 items-center">
              {STEPS.map((step, i) => (
                <div key={step.num} className="flex justify-center">
                  <Node
                    ref={(el) => {
                      nodeRefs.current[i] = el;
                    }}
                    index={i}
                    inView={inView}
                    delay={300 + i * 300}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Text row — below the spine */}
          <div className="grid grid-cols-4 gap-4 lg:gap-6">
            {STEPS.map((step, i) => (
              <StepText
                key={step.num}
                step={step}
                index={i}
                inView={inView}
                delay={400 + i * 300}
              />
            ))}
          </div>
        </div>

        {/* ==================== MOBILE: vertical stack ==================== */}
        <div className="mt-12 grid gap-10 md:hidden">
          {STEPS.map((step, i) => (
            <div key={step.num} className="flex items-start gap-4">
              <Node index={i} inView delay={300 + i * 300} />
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: "var(--public-gold)" }}
                >
                  Step {String(i + 1).padStart(2, "0")}
                </p>
                <h3
                  className="mt-1 text-[15px] font-semibold leading-tight"
                  style={{ color: "rgba(24,26,22,0.9)" }}
                >
                  {step.title}
                </h3>
                <p
                  className="mt-1.5 text-[12.5px] leading-relaxed"
                  style={{ color: "rgba(24,26,22,0.6)" }}
                >
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-12px); }
        }
        @keyframes dashFlow {
          from { stroke-dashoffset: 0; }
          to   { stroke-dashoffset: -40; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      `}</style>
    </section>
  );
}

/* ============================================================
   Build a smooth path passing through all 4 node points.
   Uses Catmull-Rom → Bézier conversion for smooth curves.
   ============================================================ */
function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";

  // Pad with virtual endpoints so the curve extends past the first/last node
  const pts = [
    { x: points[0].x - 40, y: points[0].y },
    ...points,
    { x: points[points.length - 1].x + 40, y: points[points.length - 1].y },
  ];

  let d = `M ${pts[0].x} ${pts[0].y}`;

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;

    // Catmull-Rom → cubic Bézier control points
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  return d;
}

/* ============================================================
   Node — circle with ghost numeral behind
   ============================================================ */
import { forwardRef } from "react";

const Node = forwardRef<
  HTMLDivElement,
  { index: number; inView: boolean; delay: number }
>(({ index, inView, delay }, ref) => {
  return (
    <div
      ref={ref}
      className="relative"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "scale(1)" : "scale(0.6)",
        transition: "all 600ms cubic-bezier(.22,1,.36,1)",
        transitionDelay: `${delay}ms`,
      }}
    >
      {/* Giant ghost numeral behind node */}
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute -top-14 left-10 select-none
          text-[120px] font-black leading-none
        "
        style={{
          color: "rgba(24,26,22,0.05)",
          fontFamily: "'Fraunces', serif",
        }}
      >
        {index + 1}
      </span>

      {/* Circle */}
      <div
        className="relative flex h-12 w-12 items-center justify-center rounded-full"
        style={{
          background: "var(--public-paper)",
          boxShadow: "0 8px 24px -10px rgba(24,26,22,0.3)",
        }}
      >
        <span
          className="absolute inset-[6px] rounded-full"
          style={{ background: "rgba(24,26,22,0.12)" }}
        />
        <span
          className="relative h-2.5 w-2.5 rounded-full"
          style={{ background: "rgba(24,26,22,0.55)" }}
        />
      </div>
    </div>
  );
});
Node.displayName = "Node";

/* ============================================================
   Step text
   ============================================================ */
function StepText({
  step,
  index,
  inView,
  delay,
}: {
  step: (typeof STEPS)[number];
  index: number;
  inView: boolean;
  delay: number;
}) {
  return (
    <div
      className="max-w-[260px]"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(10px)",
        transition: "all 600ms cubic-bezier(.22,1,.36,1)",
        transitionDelay: `${delay}ms`,
      }}
    >
      <p
        className="text-[10px] font-bold uppercase tracking-[0.18em]"
        style={{ color: "var(--public-gold)" }}
      >
        Step {String(index + 1).padStart(2, "0")}
      </p>
      <h3
        className="mt-1 text-[15px] font-semibold leading-tight"
        style={{ color: "rgba(24,26,22,0.9)" }}
      >
        {step.title}
      </h3>
      <p
        className="mt-1.5 text-[12.5px] leading-relaxed"
        style={{ color: "rgba(24,26,22,0.6)" }}
      >
        {step.body}
      </p>
    </div>
  );
}