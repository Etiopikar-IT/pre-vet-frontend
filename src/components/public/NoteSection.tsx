import Reveal from "./Reveal";

export default function NoteSection() {
  return (
    <section
      className="relative overflow-hidden border-b"
      style={{ borderColor: "var(--public-line)" }}
    >
      <div className="relative mx-auto max-w-[1120px] px-8 py-10">
        <Reveal>
          <div
            className="
              group relative overflow-hidden rounded-2xl border
              px-6 py-5 transition-all duration-500
              hover:border-[rgba(31,74,68,0.25)]
            "
            style={{
              borderColor: "var(--public-line)",
              background: "var(--public-paper-raised)",
            }}
          >
            {/* Left accent bar — grows on hover */}
            <span
              aria-hidden="true"
              className="
                pointer-events-none absolute inset-y-4 left-0 w-[3px]
                origin-top scale-y-50 rounded-r-full
                transition-transform duration-500
                group-hover:scale-y-100
              "
              style={{ background: "var(--public-teal)" }}
            />

            {/* Inner soft glow on hover */}
            <span
              aria-hidden="true"
              className="
                pointer-events-none absolute inset-0
                opacity-0 transition-opacity duration-500
                group-hover:opacity-100
              "
              style={{
                background:
                  "radial-gradient(ellipse at left, rgba(31,74,68,0.06), transparent 55%)",
              }}
            />

            <div className="relative flex items-start gap-4 pl-3">
              {/* Icon */}
              <span
                aria-hidden="true"
                className="
                  flex h-9 w-9 shrink-0 items-center justify-center
                  rounded-full transition-all duration-500
                  group-hover:scale-105
                "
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
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              </span>

              {/* Copy */}
              <div className="min-w-0 flex-1">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: "var(--public-teal)" }}
                >
                  Worth knowing
                </p>

                <p
                  className="mt-2 text-[14px] leading-relaxed"
                  style={{ color: "rgba(24,26,22,0.72)" }}
                >
                  A place in the talent pool doesn't guarantee a role — it
                  guarantees <strong style={{ color: "var(--public-ink)" }}>
                    visibility
                  </strong>
                  . Your profile is handled by the People &amp; Culture team
                  under our data privacy and confidentiality policies, and
                  access is limited to hiring managers with a genuine reason
                  to see it.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </section>
  );
}