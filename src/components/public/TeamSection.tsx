import { useEffect, useRef, useState } from "react";

import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

interface TeamMember {
  id: string;
  image: string | null;
  image_url: string | null;
  first_name: string;
  last_name: string;
  role: string;
  description: string;
}

function initialsOf(first: string, last: string) {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

/* ---------------------------------------------------------------
   Per-card mouse-parallax — the photo shifts toward the cursor
   --------------------------------------------------------------- */
function useCardParallax() {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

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

export default function TeamSection() {
  const { data, loading, error } = useData<TeamMember[]>(
    endpoints.accounts.team,
  );

  const members = data ?? [];

  return (
    <section
      id="team"
      className="relative overflow-hidden border-b"
      style={{ borderColor: "var(--public-line)" }}
    >
      {/* Layered background — halo + dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 85% 15%, rgba(31,74,68,0.08), transparent 70%), radial-gradient(ellipse 45% 40% at 15% 90%, rgba(31,74,68,0.05), transparent 70%)",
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
            "radial-gradient(ellipse at center, black 35%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 35%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px] px-8 py-20">
        <SectionHead
          title="Who's behind this"
          subtitle="The people reviewing your profile and making the call when a role opens."
        />

        {/* ---------- Error ---------- */}
        {error && (
          <div
            className="mt-8 rounded-xl border px-4 py-3 text-[14px]"
            style={{
              borderColor: "#fecaca",
              background: "#fef2f2",
              color: "#b91c1c",
            }}
          >
            {error}
          </div>
        )}

        {/* ---------- Loading skeleton ---------- */}
        {loading && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border"
                style={{
                  borderColor: "var(--public-line)",
                  background: "var(--public-paper-raised)",
                  animation: `teamSkeleton 1.4s ${
                    i * 140
                  }ms ease-in-out infinite`,
                }}
              >
                <div
                  className="h-72 w-full"
                  style={{ background: "rgba(24,26,22,0.06)" }}
                />
                <div className="p-5">
                  <div
                    className="h-4 w-1/2 rounded"
                    style={{ background: "rgba(24,26,22,0.08)" }}
                  />
                  <div
                    className="mt-2 h-3 w-1/3 rounded"
                    style={{ background: "rgba(24,26,22,0.05)" }}
                  />
                  <div
                    className="mt-4 h-3 w-full rounded"
                    style={{ background: "rgba(24,26,22,0.05)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ---------- Empty ---------- */}
        {!loading && !error && members.length === 0 && (
          <p
            className="mt-12 text-center text-[14px]"
            style={{ color: "rgba(24,26,22,0.55)" }}
          >
            No team members to show yet.
          </p>
        )}

        {/* ---------- Team grid ---------- */}
        {!loading && members.length > 0 && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((person, i) => {
              const fullName = `${person.first_name} ${person.last_name}`.trim();
              const avatarSrc = person.image_url || person.image;

              return (
                <Reveal key={person.id}>
                  <TeamCard
                    person={person}
                    fullName={fullName}
                    avatarSrc={avatarSrc}
                    index={i}
                  />
                </Reveal>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes teamSkeleton {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.5; }
        }
        @keyframes teamIn {
          from { opacity: 0; transform: translateY(16px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes ringPulse {
          0%   { transform: scale(1); opacity: 0.5; }
          80%  { transform: scale(1.6); opacity: 0; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes badgeGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(31,74,68,0.25); }
          50%      { box-shadow: 0 0 0 6px rgba(31,74,68,0); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </section>
  );
}

/* ============================================================
   Team card — photo hero with parallax + hover choreography
   ============================================================ */
function TeamCard({
  person,
  fullName,
  avatarSrc,
  index,
}: {
  person: TeamMember;
  fullName: string;
  avatarSrc: string | null;
  index: number;
}) {
  const { ref, tilt } = useCardParallax();

  return (
    <article
      ref={ref}
      className="
        group relative flex h-full flex-col overflow-hidden rounded-2xl border
        transition-all duration-500
        hover:-translate-y-2
        hover:border-[rgba(31,74,68,0.4)]
        hover:shadow-[0_28px_60px_-30px_rgba(31,74,68,0.55)]
      "
      style={{
        borderColor: "var(--public-line)",
        background: "var(--public-paper-raised)",
        animation: `teamIn 500ms ${index * 120}ms cubic-bezier(.22,1,.36,1) both`,
      }}
    >
      {/* Top accent — draws in on hover */}
      <span
        aria-hidden="true"
        className="
          absolute inset-x-0 top-0 z-10 h-[3px] origin-left
          scale-x-0 transition-transform duration-500
          group-hover:scale-x-100
        "
        style={{ background: "var(--public-teal)" }}
      />

      {/* ---------- Photo with parallax ---------- */}
      <div
        className="relative h-72 overflow-hidden"
        style={{
          background: "rgba(31,74,68,0.08)",
          transform: `translate3d(${tilt.x * 8}px, ${tilt.y * 8}px, 0) scale(1.05)`,
          transition: "transform 400ms cubic-bezier(.22,1,.36,1)",
        }}
      >
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={fullName}
            loading="lazy"
            className="
              h-full w-full object-cover
              transition-transform duration-700
              group-hover:scale-110
            "
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              fontFamily: "'Fraunces', serif",
              fontWeight: 500,
              fontSize: 72,
              color: "var(--public-paper)",
              background: "var(--public-teal)",
            }}
          >
            {initialsOf(person.first_name, person.last_name)}
          </div>
        )}

        {/* Bottom gradient — appears on hover */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-x-0 bottom-0 h-32
            opacity-0 transition-opacity duration-500
            group-hover:opacity-100
          "
          style={{
            background:
              "linear-gradient(to top, rgba(10,12,10,0.65), transparent)",
          }}
        />
      </div>

      {/* ---------- Role chip — floats, pulses on hover ---------- */}
      <span
        className="
          absolute left-4 top-4 z-20
          inline-flex items-center gap-1.5
          rounded-full px-2.5 py-1
          text-[10.5px] font-semibold uppercase tracking-[0.14em]
          backdrop-blur-md
          transition-all duration-300
          group-hover:translate-y-[-2px]
        "
        style={{
          background: "rgba(12,14,12,0.55)",
          color: "var(--public-paper)",
          border: "1px solid rgba(246,243,236,0.2)",
          animation: `badgeGlow 2.4s ease-in-out infinite`,
        }}
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: "var(--public-paper)" }}
        />
        {person.role}
      </span>

      {/* ---------- Body ---------- */}
      <div className="flex flex-1 flex-col p-5">
        <h3
          className="
            text-[19px] leading-tight tracking-tight
            transition-colors duration-300
            group-hover:text-[var(--public-teal)]
          "
          style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 500,
          }}
        >
          {fullName}
        </h3>

        {person.description && (
          <p
            className="mt-2.5 flex-1 text-[13.5px] leading-relaxed"
            style={{ color: "rgba(24,26,22,0.68)" }}
          >
            {person.description}
          </p>
        )}

        {/* Bottom accent line — grows on hover */}
        <span
          aria-hidden="true"
          className="
            mt-4 h-[2px] w-8 origin-left
            transition-all duration-500
            group-hover:w-16 group-hover:bg-[var(--public-teal)]
          "
          style={{ background: "rgba(24,26,22,0.15)" }}
        />
      </div>

      {/* ---------- Hover ring accent ---------- */}
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 rounded-2xl
          opacity-0 transition-opacity duration-500
          group-hover:opacity-100
        "
        style={{
          boxShadow: "inset 0 0 0 1px rgba(31,74,68,0.12)",
        }}
      />
    </article>
  );
}