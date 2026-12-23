import { useEffect, useState } from "react";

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
   Hexagon clip — geometric, editorial, matches the reference
   --------------------------------------------------------------- */
const HEX_CLIP =
  "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";

export default function TeamSection() {
  const { data, loading, error } = useData<TeamMember[]>(
    endpoints.accounts.team,
  );

  const members = data ?? [];

  return (
    <section
      id="team"
      className="relative overflow-hidden border-b"
      style={{
        background: "var(--public-ink)",
        color: "var(--public-paper)",
        borderColor: "var(--public-line)",
      }}
    >
      {/* ---------- Layered background ---------- */}
      {/* Soft glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 40% at 25% 20%, rgba(31,74,68,0.35), transparent 65%), radial-gradient(ellipse 45% 40% at 80% 90%, rgba(31,74,68,0.22), transparent 65%)",
        }}
      />
      {/* Grid texture — subtle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(246,243,236,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(246,243,236,0.6) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px] px-8 py-24">
        {/* ---------- Section head — all-caps editorial ---------- */}
        <div className="mb-12">
          <p
            className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em]"
            style={{ color: "rgba(246,243,236,0.5)" }}
          >
            Those who are leading the charge
          </p>
          <h2
            className="text-[clamp(34px,5.5vw,60px)] leading-[1.02] tracking-tight"
            style={{
              fontFamily: "'Fraunces', serif",
              fontWeight: 500,
            }}
          >
            <span style={{ color: "var(--public-paper)" }}>WHO'S </span>
            <span style={{ color: "var(--public-gold)" }}>BEHIND</span>
            <span style={{ color: "var(--public-paper)" }}> THIS</span>
          </h2>
        </div>

        {/* ---------- Error ---------- */}
        {error && (
          <div
            className="mt-8 rounded-xl border px-4 py-3 text-[14px]"
            style={{
              borderColor: "rgba(220,38,38,0.35)",
              background: "rgba(220,38,38,0.08)",
              color: "rgb(248,113,113)",
            }}
          >
            {error}
          </div>
        )}

        {/* ---------- Loading — hexagon skeletons ---------- */}
        {loading && (
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex flex-col items-center"
                style={{
                  animation: `hexPulse 1.4s ${i * 160}ms ease-in-out infinite`,
                }}
              >
                <div
                  className="relative h-56 w-56 max-w-full"
                  style={{
                    background: "rgba(246,243,236,0.06)",
                    clipPath: HEX_CLIP,
                    WebkitClipPath: HEX_CLIP,
                  }}
                />
                <div
                  className="mt-6 h-3 w-32 rounded"
                  style={{ background: "rgba(246,243,236,0.08)" }}
                />
                <div
                  className="mt-2 h-2.5 w-24 rounded"
                  style={{ background: "rgba(246,243,236,0.05)" }}
                />
              </div>
            ))}
          </div>
        )}

        {/* ---------- Empty ---------- */}
        {!loading && !error && members.length === 0 && (
          <p
            className="mt-12 text-center text-[14px]"
            style={{ color: "rgba(246,243,236,0.55)" }}
          >
            No team members to show yet.
          </p>
        )}

        {/* ---------- Team grid — hexagons ---------- */}
        {!loading && members.length > 0 && (
          <div className="mt-14 grid gap-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((person, i) => {
              const fullName = `${person.first_name} ${person.last_name}`.trim();
              const avatarSrc = person.image_url || person.image;
              return (
                <Reveal key={person.id}>
                  <HexMember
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

        {/* ---------- Footer accent line ---------- */}
        {!loading && members.length > 0 && (
          <div className="mt-20 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-px flex-1"
              style={{ background: "rgba(246,243,236,0.15)" }}
            />
            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full"
              style={{ background: "var(--public-gold)" }}
            />
            <span
              aria-hidden="true"
              className="h-px flex-1"
              style={{ background: "rgba(246,243,236,0.15)" }}
            />
          </div>
        )}
      </div>

      <style>{`
        @keyframes hexPulse {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.5; }
        }
        @keyframes hexIn {
          from { opacity: 0; transform: translateY(16px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes hexRing {
          0%   { opacity: 0.7; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.14); }
        }
        @keyframes dotPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.4; transform: scale(0.6); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      `}</style>
    </section>
  );
}

/* ============================================================
   HexMember — the hexagonal card
   ============================================================ */
function HexMember({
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
  return (
    <div
      className="group relative flex flex-col items-center text-center"
      style={{
        animation: `hexIn 600ms ${index * 120}ms cubic-bezier(.22,1,.36,1) both`,
      }}
    >
      {/* ---------- Hexagon photo ---------- */}
      <div className="relative h-56 w-56 max-w-full">
        {/* Outer glow — appears on hover */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute -inset-2
            opacity-0 blur-2xl transition-opacity duration-500
            group-hover:opacity-100
          "
          style={{
            background: "rgba(217,169,78,0.4)",
            clipPath: HEX_CLIP,
            WebkitClipPath: HEX_CLIP,
          }}
        />

        {/* Ring pulse — expands outward on hover */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0
            opacity-0 transition-opacity duration-300
            group-hover:opacity-100
          "
          style={{
            border: "2px solid rgba(217,169,78,0.55)",
            clipPath: HEX_CLIP,
            WebkitClipPath: HEX_CLIP,
            animation: "hexRing 1.6s ease-out infinite",
          }}
        />

        {/* Clip container */}
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            clipPath: HEX_CLIP,
            WebkitClipPath: HEX_CLIP,
            background: "rgba(31,74,68,0.4)",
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
                group-hover:scale-105
              "
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 500,
                fontSize: 64,
                color: "var(--public-paper)",
                background: "var(--public-teal)",
              }}
            >
              {initialsOf(person.first_name, person.last_name)}
            </div>
          )}

          {/* Subtle dark gradient over image — bottom-heavy */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(10,12,10,0.4) 0%, transparent 45%)",
            }}
          />
        </div>

        {/* Thin hexagon outline — decorative */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 transition-colors duration-500
          "
          style={{
            border: "1px solid rgba(246,243,236,0.18)",
            clipPath: HEX_CLIP,
            WebkitClipPath: HEX_CLIP,
          }}
        />
      </div>

      {/* ---------- Name ---------- */}
      <h3
        className="mt-7 text-[15px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300 group-hover:text-[var(--public-gold)]"
        style={{ color: "rgba(246,243,236,0.95)" }}
      >
        {fullName}
      </h3>

      {/* ---------- Role ---------- */}
      <p
        className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.2em]"
        style={{ color: "var(--public-gold)" }}
      >
        {person.role}
      </p>

      {/* ---------- Description ---------- */}
      {person.description && (
        <p
          className="mt-3 line-clamp-3 max-w-[36ch] text-[12.5px] leading-relaxed"
          style={{ color: "rgba(246,243,236,0.6)" }}
        >
          {person.description}
        </p>
      )}

      {/* ---------- Social icon ---------- */}
      <div className="mt-4 flex items-center justify-center gap-2">
        <span
          aria-hidden="true"
          className="
            flex h-6 w-6 items-center justify-center rounded-sm
            transition-all duration-300
            group-hover:bg-[var(--public-gold)]
            group-hover:text-[var(--public-ink)]
          "
          style={{
            background: "rgba(246,243,236,0.08)",
            color: "rgba(246,243,236,0.65)",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-3 w-3"
          >
            <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
          </svg>
        </span>
      </div>

      {/* ---------- Bottom accent (hidden, only hover) ---------- */}
      <span
        aria-hidden="true"
        className="
          mt-5 h-[2px] w-8 origin-center scale-x-0
          transition-transform duration-500
          group-hover:scale-x-100
        "
        style={{ background: "var(--public-gold)" }}
      />
    </div>
  );
}