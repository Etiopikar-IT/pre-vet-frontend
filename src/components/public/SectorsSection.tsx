import { useMemo, useState } from "react";

import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import { useTaxonomy } from "../../hooks/useTaxonomy";

export default function SectorsSection() {
  const { sectors, loading, error } = useTaxonomy();

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"roles" | "alpha">("roles");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? sectors.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.roles.some((r) => r.toLowerCase().includes(q)),
        )
      : sectors;

    return [...base].sort((a, b) => {
      if (sortBy === "alpha") return a.name.localeCompare(b.name);
      return b.roles.length - a.roles.length;
    });
  }, [sectors, query, sortBy]);

  const openSector = openId
    ? sectors.find((s) => s.name === openId) ?? null
    : null;

  return (
    <section
      id="sectors"
      className="relative overflow-hidden border-b"
      style={{ borderColor: "var(--public-line)" }}
    >
      {/* Layered background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 85% 0%, rgba(31,74,68,0.08), transparent 70%), radial-gradient(ellipse 40% 35% at 5% 90%, rgba(31,74,68,0.05), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(24,26,22,0.14) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          maskImage:
            "radial-gradient(ellipse at center, black 35%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 35%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px] px-8 py-20">
        <SectionHead
          title="Where we're building the bench"
          subtitle={`${sectors.length} sectors — searchable, sortable. Click any sector to see the roles inside.`}
        />

        {/* ==================== BIG STYLED SEARCH ==================== */}
        <div className="mt-10">
          <div
            className="
              group relative mx-auto max-w-2xl
              rounded-2xl border transition-all duration-300
              focus-within:ring-[4px] focus-within:ring-[rgba(31,74,68,0.14)]
              focus-within:border-[rgba(31,74,68,0.5)]
            "
            style={{
              borderColor: "var(--public-line)",
              background: "var(--public-paper-raised)",
              boxShadow: "0 1px 2px rgba(24,26,22,0.04)",
            }}
          >
            {/* Left magnifying-glass icon */}
            <span
              aria-hidden="true"
              className="
                pointer-events-none absolute left-5 top-1/2 -translate-y-1/2
                flex h-8 w-8 items-center justify-center rounded-full
                transition-all duration-300
                group-focus-within:bg-[rgba(31,74,68,0.1)]
                group-focus-within:text-[var(--public-teal)]
              "
              style={{ color: "rgba(24,26,22,0.4)" }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[18px] w-[18px]"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sectors or roles…"
              aria-label="Search sectors or roles"
              className="
                w-full bg-transparent py-5 pl-16 pr-36 text-[17px]
                outline-none placeholder:text-[rgba(24,26,22,0.4)]
              "
              style={{ color: "rgba(24,26,22,0.9)" }}
            />

            {/* Right action: clear OR keyboard hint */}
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="
                  absolute right-4 top-1/2 -translate-y-1/2
                  rounded-lg px-3 py-1.5 text-[12.5px] font-medium
                  transition-colors hover:bg-[rgba(24,26,22,0.06)]
                "
                style={{ color: "rgba(24,26,22,0.6)" }}
              >
                Clear ✕
              </button>
            ) : (
              <span
                className="
                  absolute right-4 top-1/2 hidden -translate-y-1/2
                  items-center gap-1.5 sm:inline-flex
                "
                style={{ color: "rgba(24,26,22,0.35)" }}
              >
                <kbd
                  className="
                    rounded border px-1.5 py-0.5 text-[10.5px] font-semibold
                  "
                  style={{
                    borderColor: "var(--public-line)",
                    background: "var(--public-paper)",
                  }}
                >
                  /
                </kbd>
                <span className="text-[11.5px]">to search</span>
              </span>
            )}
          </div>

          {/* Result meta + sort */}
          <div className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center justify-between gap-3 px-1">
            <span
              className="flex items-center gap-2 text-[12.5px]"
              style={{ color: "rgba(24,26,22,0.55)" }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background: "var(--public-teal)",
                  animation: "dotPulse 2.4s ease-in-out infinite",
                }}
              />
              {loading ? (
                "Loading…"
              ) : (
                <>
                  <strong style={{ color: "rgba(24,26,22,0.85)" }}>
                    {filtered.length}
                  </strong>{" "}
                  of {sectors.length} sectors
                  {query && (
                    <>
                      {" "}· matching{" "}
                      <span
                        style={{
                          color: "rgba(24,26,22,0.75)",
                          fontWeight: 500,
                        }}
                      >
                        “{query}”
                      </span>
                    </>
                  )}
                </>
              )}
            </span>

            <div
              className="inline-flex items-center rounded-full border p-0.5"
              style={{
                borderColor: "var(--public-line)",
                background: "var(--public-paper-raised)",
              }}
            >
              {(
                [
                  { value: "roles" as const, label: "Most roles" },
                  { value: "alpha" as const, label: "A–Z" },
                ]
              ).map((opt) => {
                const active = sortBy === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSortBy(opt.value)}
                    className="
                      rounded-full px-3 py-1 text-[11.5px] font-medium
                      transition-all duration-200
                    "
                    style={{
                      background: active
                        ? "var(--public-teal)"
                        : "transparent",
                      color: active
                        ? "var(--public-paper)"
                        : "rgba(24,26,22,0.65)",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ==================== CHIP CLOUD ==================== */}
        <div className="mt-8">
          {loading && (
            <div className="flex flex-wrap justify-center gap-2">
              {Array.from({ length: 18 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-full border px-4 py-2"
                  style={{
                    borderColor: "var(--public-line)",
                    background: "var(--public-paper-raised)",
                    animation: `sectorSkeleton 1.4s ${
                      i * 80
                    }ms ease-in-out infinite`,
                    width: i % 3 === 0 ? 180 : i % 3 === 1 ? 140 : 160,
                    height: 40,
                  }}
                />
              ))}
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <Reveal className="block">
              <div className="flex flex-wrap justify-center gap-2">
                {filtered.map((sector, i) => {
                  const active = openId === sector.name;
                  return (
                    <button
                      key={sector.name}
                      type="button"
                      onClick={() =>
                        setOpenId((prev) =>
                          prev === sector.name ? null : sector.name,
                        )
                      }
                      aria-expanded={active}
                      className={`
                        group relative inline-flex items-center gap-2
                        rounded-full border px-4 py-2
                        text-[13.5px] font-medium
                        transition-all duration-300
                        hover:-translate-y-0.5
                        focus:outline-none focus-visible:ring-2
                        focus-visible:ring-[rgba(31,74,68,0.4)]
                        ${active ? "shadow-[0_8px_20px_-12px_rgba(31,74,68,0.5)]" : ""}
                      `}
                      style={{
                        borderColor: active
                          ? "var(--public-teal)"
                          : "var(--public-line)",
                        background: active
                          ? "var(--public-teal)"
                          : "var(--public-paper-raised)",
                        color: active
                          ? "var(--public-paper)"
                          : "rgba(24,26,22,0.85)",
                        animation: `chipIn 400ms ${
                          i * 20
                        }ms cubic-bezier(.22,1,.36,1) both`,
                      }}
                    >
                      {/* Sector name */}
                      <span
                        style={{
                          fontFamily: "'Fraunces', serif",
                          fontWeight: 500,
                        }}
                      >
                        {sector.name}
                      </span>

                      {/* Role count pill */}
                      <span
                        className="
                          rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold
                          tabular-nums transition-colors duration-300
                        "
                        style={{
                          background: active
                            ? "rgba(246,243,236,0.22)"
                            : "rgba(24,26,22,0.06)",
                          color: active
                            ? "var(--public-paper)"
                            : "rgba(24,26,22,0.55)",
                        }}
                      >
                        {sector.roles.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Reveal>
          )}

          {!loading && filtered.length === 0 && (
            <div
              className="mx-auto max-w-md rounded-2xl border border-dashed p-8 text-center"
              style={{ borderColor: "var(--public-line)" }}
            >
              <p
                className="text-[14px]"
                style={{ color: "rgba(24,26,22,0.6)" }}
              >
                No sectors or roles match{" "}
                <span
                  style={{ color: "rgba(24,26,22,0.85)", fontWeight: 500 }}
                >
                  “{query}”
                </span>
                .
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-3 text-[13px] font-medium underline underline-offset-4"
                style={{ color: "var(--public-teal)" }}
              >
                Clear search
              </button>
            </div>
          )}

          {!loading && error && (
            <p
              className="py-4 text-center text-[11px]"
              style={{ color: "rgba(24,26,22,0.4)" }}
            >
              Showing default sectors.
            </p>
          )}
        </div>

        {/* ==================== EXPANDED PANEL ==================== */}
        {openSector && (
          <div
            className="
              mx-auto mt-8 max-w-2xl overflow-hidden rounded-2xl border
              transition-all duration-300
            "
            style={{
              borderColor: "rgba(31,74,68,0.3)",
              background: "var(--public-paper-raised)",
              animation:
                "panelIn 400ms cubic-bezier(.22,1,.36,1) both",
            }}
          >
            {/* Panel header */}
            <div
              className="flex items-center justify-between gap-3 border-b px-6 py-4"
              style={{ borderColor: "var(--public-line)" }}
            >
              <div className="min-w-0">
                <h3
                  className="truncate text-[20px] leading-tight"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontWeight: 500,
                    color: "var(--public-teal)",
                  }}
                >
                  {openSector.name}
                </h3>
                <p
                  className="mt-1 text-[12px]"
                  style={{ color: "rgba(24,26,22,0.55)" }}
                >
                  {openSector.roles.length} role
                  {openSector.roles.length === 1 ? "" : "s"} we're tracking
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenId(null)}
                aria-label="Close"
                className="
                  flex h-8 w-8 shrink-0 items-center justify-center rounded-full
                  transition-colors hover:bg-[rgba(24,26,22,0.06)]
                "
                style={{ color: "rgba(24,26,22,0.5)" }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Panel body */}
            <div className="p-6">
              {openSector.roles.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {openSector.roles.map((role, i) => (
                    <span
                      key={role}
                      className="
                        rounded-full border px-3 py-1.5 text-[13px] font-medium
                        transition-all duration-200
                        hover:-translate-y-0.5
                        hover:bg-[var(--public-teal)]
                        hover:text-[var(--public-paper)]
                        hover:shadow-[0_4px_12px_-4px_rgba(31,74,68,0.5)]
                      "
                      style={{
                        borderColor: "var(--public-line)",
                        color: "rgba(24,26,22,0.8)",
                        background: "var(--public-paper)",
                        animation: `chipIn 400ms ${
                          100 + i * 35
                        }ms cubic-bezier(.22,1,.36,1) both`,
                      }}
                    >
                      {role}
                    </span>
                  ))}
                </div>
              ) : (
                <p
                  className="text-[13px]"
                  style={{ color: "rgba(24,26,22,0.45)" }}
                >
                  Roles are being added for this sector.
                </p>
              )}

              <div
                className="mt-6 flex items-center justify-between gap-3 border-t pt-4"
                style={{ borderColor: "var(--public-line)" }}
              >
                <p
                  className="text-[12.5px]"
                  style={{ color: "rgba(24,26,22,0.55)" }}
                >
                  See a role that matches you?
                </p>
                <a
                  href="#apply"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById("apply")
                      ?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                  }}
                  className="
                    inline-flex items-center gap-1.5 text-[13px] font-semibold
                    underline-offset-4 transition-colors hover:underline
                  "
                  style={{ color: "var(--public-teal)" }}
                >
                  Join the pool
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
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes sectorSkeleton {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.5; }
        }
        @keyframes chipIn {
          from { opacity: 0; transform: translateY(6px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes panelIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes dotPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.4; transform: scale(0.6); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </section>
  );
}