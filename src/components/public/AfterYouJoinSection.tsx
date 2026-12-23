import { useEffect, useRef, useState } from "react";

import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

const ITEMS = [
  {
    num: "01",
    title: "Priority consideration",
    body: "When a matching role opens, you're contacted before the posting goes public.",
  },
  {
    num: "02",
    title: "Periodic check-ins",
    body: "We reconfirm your interest and availability so your profile stays accurate.",
  },
  {
    num: "03",
    title: "Events & networking",
    body: "Invitations to events, networking sessions, and culture immersions.",
  },
  {
    num: "04",
    title: "Development content",
    body: "Occasional updates so the relationship stays warm between openings.",
  },
];

/* ---------------------------------------------------------------
   Tiny hook — returns mouse position for section parallax
   --------------------------------------------------------------- */
function useSectionParallax() {
  const ref = useRef<HTMLElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setPos({
        x: Math.max(-0.5, Math.min(0.5, x)),
        y: Math.max(-0.5, Math.min(0.5, y)),
      });
    };

    const onLeave = () => setPos({ x: 0, y: 0 });

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return { ref, pos };
}

export default function AfterYouJoinSection() {
  const { ref, pos } = useSectionParallax();

  return (
    <section
      ref={ref}
      id="after"
      className="relative overflow-hidden border-b"
      style={{
        background: "var(--public-ink)",
        color: "var(--public-paper)",
        borderColor: "var(--public-line)",
      }}
    >
      {/* ==================== Layered background ==================== */}

      {/* Radial glow that shifts with mouse */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-transform duration-500"
        style={{
          background:
            "radial-gradient(ellipse 55% 50% at 50% 50%, rgba(31,74,68,0.4), transparent 70%)",
          transform: `translate(${pos.x * 40}px, ${pos.y * 40}px)`,
        }}
      />

      {/* Secondary glow for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 40% 30% at 15% 20%, rgba(217,169,78,0.15), transparent 70%), radial-gradient(ellipse 40% 30% at 85% 80%, rgba(31,74,68,0.3), transparent 70%)",
        }}
      />

      {/* Dot grid — subtle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(rgba(246,243,236,0.16) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 80%)",
        }}
      />

      {/* Top glow sweep — a moving highlight line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden"
      >
        <div
          className="h-full w-1/3"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(217,169,78,0.75), transparent)",
            animation: "sweepLight 6s ease-in-out infinite",
          }}
        />
      </div>

      {/* Floating orbs — 2 very faint decorative elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-32 h-64 w-64 rounded-full blur-3xl"
        style={{
          background: "rgba(31,74,68,0.35)",
          animation: "orbFloat 14s ease-in-out infinite",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-20 h-56 w-56 rounded-full blur-3xl"
        style={{
          background: "rgba(217,169,78,0.15)",
          animation: "orbFloat 16s ease-in-out infinite reverse",
        }}
      />

      {/* ==================== Content ==================== */}
      <div className="relative mx-auto max-w-[1120px] px-8 py-24">
        <SectionHead
          light
          title="What happens after you join"
          subtitle="Being on the bench comes with an actual relationship, not silence."
        />

        {/* ---------- Cards ---------- */}
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          {ITEMS.map((item, i) => (
            <Reveal key={item.num}>
              <ItemCard item={item} index={i} />
            </Reveal>
          ))}
        </div>

        {/* ---------- Closing ---------- */}
        <Reveal>
          <div className="mt-16 flex flex-col items-center gap-5 text-center">
            {/* Diamond divider */}
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-px w-12"
                style={{ background: "rgba(246,243,236,0.2)" }}
              />
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rotate-45"
                style={{ background: "var(--public-gold)" }}
              />
              <span
                aria-hidden="true"
                className="h-px w-12"
                style={{ background: "rgba(246,243,236,0.2)" }}
              />
            </div>

            <p
              className="max-w-[36ch] text-[15px] leading-relaxed"
              style={{
                color: "rgba(246,243,236,0.7)",
                fontFamily: "'Fraunces', serif",
                fontWeight: 400,
              }}
            >
              This is a long-term bench, not a mailing list.
            </p>

            {/* Magnetic CTA */}
            <a
              href="#apply"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById("apply")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="
                group relative inline-flex items-center gap-2
                overflow-hidden rounded-full px-7 py-3.5
                text-[14px] font-semibold tracking-wide
                transition-all duration-300
                hover:-translate-y-0.5
                focus:outline-none focus-visible:ring-2
                focus-visible:ring-offset-2
                focus-visible:ring-[rgba(217,169,78,0.5)]
              "
              style={{
                background: "var(--public-gold)",
                color: "var(--public-ink)",
                boxShadow: "0 12px 32px -12px rgba(217,169,78,0.55)",
              }}
            >
              {/* Shine sweep */}
              <span
                aria-hidden="true"
                className="
                  pointer-events-none absolute inset-0 -translate-x-full
                  bg-gradient-to-r from-transparent via-white/30 to-transparent
                  transition-transform duration-700 group-hover:translate-x-full
                "
              />
              <span className="relative">Join the talent pool</span>
              <span
                aria-hidden="true"
                className="relative transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </a>
          </div>
        </Reveal>
      </div>

      <style>{`
        @keyframes afterIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes glowPulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50%      { opacity: 1; transform: scale(1.2); }
        }
        @keyframes sweepLight {
          0%   { transform: translateX(-100%); }
          50%  { transform: translateX(300%); }
          100% { transform: translateX(-100%); }
        }
        @keyframes orbFloat {
          0%, 100% { transform: translate(0, 0); }
          50%      { transform: translate(30px, -20px); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </section>
  );
}

/* ============================================================
   Item card — number badge + title + body, layered hover
   ============================================================ */
function ItemCard({
  item,
  index,
}: {
  item: (typeof ITEMS)[number];
  index: number;
}) {
  return (
    <article
      className="
        group relative flex gap-4 overflow-hidden rounded-2xl border p-5
        transition-all duration-500
        hover:-translate-y-1.5
        hover:border-[rgba(217,169,78,0.35)]
        hover:shadow-[0_24px_55px_-30px_rgba(217,169,78,0.4)]
      "
      style={{
        borderColor: "rgba(246,243,236,0.14)",
        background: "rgba(246,243,236,0.03)",
        animation: `afterIn 600ms ${
          200 + index * 130
        }ms cubic-bezier(.22,1,.36,1) both`,
      }}
    >
      {/* Inner subtle gradient on hover */}
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          opacity-0 transition-opacity duration-500
          group-hover:opacity-100
        "
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(217,169,78,0.08), transparent 60%)",
        }}
      />

      {/* Top accent sweep */}
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden
        "
      >
        <span
          className="block h-full w-1/2"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(217,169,78,0.75), transparent)",
            animation: `cardSweep 2.8s ease-in-out infinite`,
            animationDelay: `${index * 0.3}s`,
          }}
        />
      </span>

      {/* ---------- Number badge ---------- */}
      <div className="relative shrink-0">
        {/* Blur glow */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 rounded-full blur-lg
            opacity-60 transition-opacity duration-500
            group-hover:opacity-100
          "
          style={{
            background: "rgba(217,169,78,0.4)",
            animation: "glowPulse 2.6s ease-in-out infinite",
          }}
        />

        {/* Ring pulse on hover */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 rounded-full
            opacity-0 transition-opacity duration-300
            group-hover:opacity-100
          "
          style={{
            background: "rgba(217,169,78,0.35)",
            animation: "ringPulse 1.6s ease-out infinite",
          }}
        />

        {/* Badge */}
        <div
          className="
            relative flex h-12 w-12 items-center justify-center rounded-full
            border text-[11.5px] font-semibold tabular-nums
            transition-all duration-500
            group-hover:scale-110
          "
          style={{
            borderColor: "rgba(217,169,78,0.5)",
            background: "rgba(217,169,78,0.08)",
            color: "var(--public-gold)",
            fontFamily: "'Fraunces', serif",
            boxShadow: "0 0 0 4px rgba(217,169,78,0.05)",
          }}
        >
          {item.num}
        </div>
      </div>

      {/* ---------- Content ---------- */}
      <div className="relative min-w-0 flex-1">
        <h3
          className="
            text-[15.5px] leading-tight tracking-tight
            transition-colors duration-300
          "
          style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 500,
            color: "rgba(246,243,236,0.95)",
          }}
        >
          {item.title}
        </h3>

        <p
          className="mt-1.5 text-[13.5px] leading-relaxed"
          style={{ color: "rgba(246,243,236,0.68)" }}
        >
          {item.body}
        </p>

        {/* Bottom accent — grows on hover */}
        <span
          aria-hidden="true"
          className="
            mt-3 block h-[2px] w-6 origin-left
            transition-all duration-500
            group-hover:w-16
          "
          style={{ background: "rgba(217,169,78,0.55)" }}
        />
      </div>

      {/* Corner glow accent on hover */}
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full
          opacity-0 blur-2xl transition-opacity duration-500
          group-hover:opacity-100
        "
        style={{ background: "rgba(217,169,78,0.35)" }}
      />
    </article>
  );
}