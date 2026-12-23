import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

const STEPS = [
  {
    num: "01",
    title: "Sourcing & nomination",
    body: "You come to us through our network, an event, a referral, or a direct application — no role needs to be open.",
    duration: "Day 1",
  },
  {
    num: "02",
    title: "Assessment & screening",
    body: "Role-specific skill assessments, a behavioral interview, and — for creative and technical tracks — a portfolio or project review.",
    duration: "Week 1–2",
  },
  {
    num: "03",
    title: "Tagging & categorization",
    body: "We record your sector fit, readiness (immediate, near-term, long-term), core strengths, and current engagement status.",
    duration: "End of week 2",
  },
  {
    num: "04",
    title: "Standing consideration",
    body: "Your profile stays active in a centralized system, visible to hiring managers as roles come open.",
    duration: "Ongoing",
  },
];

export default function ProcessSection() {
  return (
    <section
      id="process"
      className="relative overflow-hidden border-b"
      style={{ borderColor: "var(--public-line)" }}
    >
      {/* Layered background — halo + dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 15% 20%, rgba(31,74,68,0.07), transparent 70%), radial-gradient(ellipse 50% 40% at 90% 80%, rgba(31,74,68,0.05), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(24,26,22,0.13) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px] px-8 py-20">
        <SectionHead
          title="How the vetting works"
          subtitle="Four stages, from first contact to a place on the bench."
        />

        {/* ==================== Desktop timeline ==================== */}
        {/* ==================== Desktop timeline ==================== */}
<div className="relative mt-14 hidden lg:block">
  {/* Connector line — passes through badge centers */}
  <div
    aria-hidden="true"
    className="absolute left-0 right-0 h-[2px] origin-left"
    style={{
      top: 29, // ← half of badge height (58px / 2)
      background:
        "linear-gradient(90deg, var(--public-teal), rgba(31,74,68,0.35) 70%, transparent)",
      animation: "timelineDraw 1.8s 0.4s cubic-bezier(.22,1,.36,1) both",
    }}
  />

  {/* Moving light pulse — same top offset */}
  <div
    aria-hidden="true"
    className="absolute h-[4px] w-24"
    style={{
      top: 28, // 1px above line center for glow
      background:
        "linear-gradient(90deg, transparent, var(--public-teal), transparent)",
      filter: "blur(2px)",
      animation: "linePulse 4s 2s ease-in-out infinite",
    }}
  />

  <div className="grid grid-cols-4 gap-6">
    {STEPS.map((step, i) => (
      <Reveal key={step.num}>
        <StepCard step={step} index={i} isLast={i === STEPS.length - 1} />
      </Reveal>
    ))}
  </div>
</div>

        {/* ==================== Mobile timeline ==================== */}
        <div className="relative mt-10 space-y-4 lg:hidden">
          {/* Vertical connector with gradient */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-[27px] top-4 w-[2px]"
            style={{
              background:
                "linear-gradient(180deg, var(--public-teal), rgba(31,74,68,0.15))",
            }}
          />

          {STEPS.map((step, i) => (
            <Reveal key={step.num}>
              <MobileStepCard step={step} index={i} />
            </Reveal>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes timelineDraw {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        @keyframes linePulse {
          0%   { transform: translateX(-20%); opacity: 0; }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { transform: translateX(2000%); opacity: 0; }
        }
        @keyframes stepNumIn {
          from { opacity: 0; transform: translateY(8px) scale(0.85); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulseRing {
          0%   { transform: scale(1); opacity: 0.6; }
          80%  { transform: scale(2.4); opacity: 0; }
          100% { transform: scale(2.4); opacity: 0; }
        }
        @keyframes cardReveal {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </section>
  );
}

/* ============================================================
   Desktop step card
   ============================================================ */
function StepCard({
  step,
  index,
  isLast,
}: {
  step: (typeof STEPS)[number];
  index: number;
  isLast: boolean;
}) {
  return (
    <div
      className="
        group relative flex h-full flex-col
        transition-all duration-500
        hover:-translate-y-1.5
      "
    >
      {/* ---------- Number badge row ---------- */}
      <div className="relative mb-6 flex items-center">
        <div className="relative">
          {/* Pulse ring on hover */}
          <span
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-0 rounded-full
              opacity-0 transition-opacity duration-300
              group-hover:opacity-100
            "
            style={{
              background: "var(--public-teal)",
              animation: "pulseRing 1.8s ease-out infinite",
            }}
          />

          {/* Outer glow on hover */}
          <span
            aria-hidden="true"
            className="
              pointer-events-none absolute -inset-2 rounded-full
              opacity-0 blur-md transition-opacity duration-500
              group-hover:opacity-100
            "
            style={{ background: "rgba(31,74,68,0.15)" }}
          />

          {/* Badge */}
          <div
            className="
              relative flex h-[58px] w-[58px] items-center justify-center
              rounded-full border-2 text-[15px] font-semibold tabular-nums
              transition-all duration-500
              group-hover:scale-110
              group-hover:shadow-[0_8px_20px_-8px_rgba(31,74,68,0.4)]
            "
            style={{
              borderColor: "var(--public-teal)",
              background: "var(--public-paper-raised)",
              color: "var(--public-teal)",
              animation: `stepNumIn 600ms ${
                300 + index * 160
              }ms cubic-bezier(.22,1,.36,1) both`,
            }}
          >
            {step.num}
          </div>
        </div>

        {/* Duration label — fades in on hover */}
        <span
          className="
            ml-3 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em]
            opacity-0 transition-all duration-300
            group-hover:translate-x-1 group-hover:opacity-100
          "
          style={{ color: "rgba(24,26,22,0.55)" }}
        >
          {step.duration}
        </span>
      </div>

      {/* ---------- Card body ---------- */}
      <div
        className="
          relative flex flex-1 flex-col overflow-hidden rounded-2xl border p-5
          transition-all duration-500
          group-hover:border-[rgba(31,74,68,0.4)]
          group-hover:shadow-[0_20px_45px_-25px_rgba(31,74,68,0.5)]
        "
        style={{
          borderColor: "var(--public-line)",
          background: "var(--public-paper-raised)",
          animation: `cardReveal 600ms ${
            400 + index * 160
          }ms cubic-bezier(.22,1,.36,1) both`,
        }}
      >
        {/* Inner gradient sweep on hover */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0
            opacity-0 transition-opacity duration-500
            group-hover:opacity-100
          "
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(31,74,68,0.08), transparent 60%)",
          }}
        />

        {/* Top accent — draws in on hover */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left
            scale-x-0 transition-transform duration-500
            group-hover:scale-x-100
          "
          style={{ background: "var(--public-teal)" }}
        />

        {/* Title */}
        <h3
          className="
            relative text-[17px] leading-tight transition-colors duration-300
            group-hover:text-[var(--public-teal)]
          "
          style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 500,
          }}
        >
          {step.title}
        </h3>

        {/* Body */}
        <p
          className="relative mt-2.5 flex-1 text-[13.5px] leading-relaxed"
          style={{ color: "rgba(24,26,22,0.68)" }}
        >
          {step.body}
        </p>

        {/* Bottom accent line — grows on hover */}
        <span
          aria-hidden="true"
          className="
            relative mt-4 h-[2px] w-8 origin-left
            transition-all duration-500
            group-hover:w-16 group-hover:bg-[var(--public-teal)]
          "
          style={{ background: "rgba(24,26,22,0.15)" }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   Mobile step card — horizontal with connecting dot
   ============================================================ */
function MobileStepCard({
  step,
  index,
}: {
  step: (typeof STEPS)[number];
  index: number;
}) {
  return (
    <div className="group relative flex gap-4">
      {/* Number badge — sits on the connector */}
      <div
        className="
          relative z-10 flex h-14 w-14 shrink-0 items-center justify-center
          rounded-full border-2 text-[13px] font-semibold tabular-nums
          transition-all duration-300
          group-hover:scale-110
        "
        style={{
          borderColor: "var(--public-teal)",
          background: "var(--public-paper-raised)",
          color: "var(--public-teal)",
          animation: `stepNumIn 600ms ${
            200 + index * 120
          }ms cubic-bezier(.22,1,.36,1) both`,
        }}
      >
        {step.num}
      </div>

      {/* Card */}
      <div
        className="
          relative flex-1 overflow-hidden rounded-xl border p-4
          transition-all duration-300
          group-hover:border-[rgba(31,74,68,0.35)]
        "
        style={{
          borderColor: "var(--public-line)",
          background: "var(--public-paper-raised)",
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <h3
            className="text-[15.5px] leading-tight"
            style={{
              fontFamily: "'Fraunces', serif",
              fontWeight: 500,
            }}
          >
            {step.title}
          </h3>
          <span
            className="mt-0.5 shrink-0 whitespace-nowrap text-[10.5px] font-medium uppercase tracking-[0.12em]"
            style={{ color: "rgba(24,26,22,0.45)" }}
          >
            {step.duration}
          </span>
        </div>

        <p
          className="mt-2 text-[13px] leading-relaxed"
          style={{ color: "rgba(24,26,22,0.68)" }}
        >
          {step.body}
        </p>
      </div>
    </div>
  );
}