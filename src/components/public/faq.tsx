import { useState } from "react";

import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";
import Reveal from "./Reveal";
import type { FAQ } from "../../types";

const CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  job_seekers: "Job Seekers",
  employers: "Employers",
  account: "Account & Billing",
  other: "Other",
};

export function FAQSection() {
  const [openId, setOpenId] = useState<number | null>(null);

  const { data, loading, error } = useData<
    { results: FAQ[] } | FAQ[]
  >(endpoints.accounts.faqs);

  const faqs = Array.isArray(data) ? data : data?.results ?? [];

  return (
    <section
      id="faq"
      className="relative overflow-hidden border-b"
      style={{
        background: "var(--public-ink)",
        color: "var(--public-paper)",
        borderColor: "var(--public-line)",
      }}
    >
      {/* ==================== Background ==================== */}

      {/* Large glowing arc — left side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-64 top-1/2 h-[720px] w-[720px] -translate-y-1/2 rounded-full"
        style={{
          border: "2px solid rgba(217,169,78,0.4)",
          boxShadow:
            "0 0 120px 20px rgba(217,169,78,0.18), inset 0 0 120px 20px rgba(217,169,78,0.08)",
          animation: "arcPulse 8s ease-in-out infinite",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-72 top-1/2 h-[840px] w-[840px] -translate-y-1/2 rounded-full"
        style={{
          border: "1px solid rgba(217,169,78,0.18)",
          animation: "arcPulse 10s ease-in-out infinite 1s",
        }}
      />

      {/* Soft radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 45% 30% at 20% 20%, rgba(31,74,68,0.3), transparent 70%), radial-gradient(ellipse 40% 30% at 85% 80%, rgba(31,74,68,0.2), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px] px-8 py-24">
        {/* ---------- Heading ---------- */}
        <Reveal className="mb-14 max-w-[46ch]">
          <p
            className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em]"
            style={{ color: "var(--public-gold)" }}
          >
            Answers
          </p>
          <h2
            className="max-w-[18ch] text-[clamp(30px,4.5vw,52px)] leading-[1.02] tracking-tight"
            style={{
              fontFamily: "'Fraunces', serif",
              fontWeight: 500,
            }}
          >
            Questions,
            <br />
            <span style={{ color: "var(--public-gold)" }}>answered.</span>
          </h2>
          <p
            className="mt-4 max-w-[48ch] text-[15px] leading-relaxed"
            style={{ color: "rgba(246,243,236,0.62)" }}
          >
            Everything you might want to know before getting in touch —
            accounts, applications, and how we work with employers.
          </p>
        </Reveal>

        {/* ---------- Loading ---------- */}
        {loading && (
          <div className="space-y-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-6"
                style={{
                  animation: `faqSkeleton 1.4s ${
                    i * 140
                  }ms ease-in-out infinite`,
                }}
              >
                <div
                  className="h-20 w-20 shrink-0 rounded-full border-2"
                  style={{
                    borderColor: "rgba(246,243,236,0.08)",
                    background: "rgba(246,243,236,0.04)",
                  }}
                />
                <div className="flex-1">
                  <div
                    className="h-4 w-2/3 rounded"
                    style={{ background: "rgba(246,243,236,0.08)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ---------- Error ---------- */}
        {!loading && error && (
          <div
            className="rounded-2xl border p-4 text-[13.5px]"
            style={{
              background: "rgba(220,38,38,0.08)",
              borderColor: "rgba(220,38,38,0.35)",
              color: "rgb(248,113,113)",
            }}
          >
            {error}
          </div>
        )}

        {/* ---------- Empty ---------- */}
        {!loading && !error && faqs.length === 0 && (
          <p
            className="text-center text-[14px]"
            style={{ color: "rgba(246,243,236,0.55)" }}
          >
            No FAQs yet.
          </p>
        )}

        {/* ---------- FAQ rows ---------- */}
        {!loading && !error && faqs.length > 0 && (
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <FAQRow
                key={faq.id}
                faq={faq}
                index={i}
                open={openId === faq.id}
                onToggle={() =>
                  setOpenId((prev) => (prev === faq.id ? null : faq.id))
                }
              />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes faqSkeleton {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.5; }
        }
        @keyframes faqIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes arcPulse {
          0%, 100% { opacity: 0.6; }
          50%      { opacity: 1; }
        }
        @keyframes glowRing {
          0%   { transform: scale(1); opacity: 0.6; }
          80%  { transform: scale(1.35); opacity: 0; }
          100% { transform: scale(1.35); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}

/* ============================================================
   FAQ row — three-column connected layout
   ============================================================ */
function FAQRow({
  faq,
  index,
  open,
  onToggle,
}: {
  faq: FAQ;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const ordinal = String(index + 1).padStart(2, "0");
  const categoryLabel =
    CATEGORY_LABELS[(faq as FAQ & { category?: string }).category ?? ""] ??
    (faq as FAQ & { category?: string }).category ??
    "";

  return (
    <div
      className="group relative"
      style={{
        animation: `faqIn 600ms ${
          100 + index * 90
        }ms cubic-bezier(.22,1,.36,1) both`,
      }}
    >
      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:gap-0">
        {/* ---------- Circle badge ---------- */}
        <div className="relative shrink-0 md:w-40">
          {/* Pulse ring — appears on hover */}
          <span
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-0 m-auto h-24 w-24 rounded-full
              opacity-0 transition-opacity duration-300
              group-hover:opacity-100
            "
            style={{
              background: "rgba(217,169,78,0.3)",
              animation: "glowRing 2s ease-out infinite",
            }}
          />

          {/* Circle */}
          <div
            className="
              relative flex h-24 w-24 items-center justify-center
              rounded-full border-2 transition-all duration-500 md:mx-auto
            "
            style={{
              borderColor: open
                ? "var(--public-gold)"
                : "rgba(217,169,78,0.55)",
              background:
                "radial-gradient(circle at 30% 30%, rgba(217,169,78,0.12), rgba(217,169,78,0.02))",
              boxShadow: open
                ? "0 0 40px -8px rgba(217,169,78,0.6)"
                : "0 0 24px -8px rgba(217,169,78,0.4)",
            }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-2 rounded-full border"
              style={{
                borderColor: open
                  ? "rgba(217,169,78,0.4)"
                  : "rgba(217,169,78,0.2)",
              }}
            />
            <span
              className="relative text-[15px] font-semibold tabular-nums"
              style={{
                fontFamily: "'Fraunces', serif",
                color: "var(--public-gold)",
              }}
            >
              {ordinal}
            </span>
          </div>
        </div>

        {/* ---------- Horizontal connector lines (desktop) ---------- */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute hidden h-[1px] md:block"
          style={{
            top: "50%",
            left: "10rem",
            width: "calc(25% - 10rem)",
            background:
              "linear-gradient(90deg, rgba(217,169,78,0.6), rgba(217,169,78,0.1))",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute hidden h-[1px] md:block"
          style={{
            top: "50%",
            left: "40%",
            width: "calc(60% - 40%)",
            background:
              "linear-gradient(90deg, rgba(217,169,78,0.1), rgba(217,169,78,0.55))",
          }}
        />

        {/* ---------- Question button ---------- */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`faq-${faq.id}`}
          className="
            group/btn relative flex flex-1 items-center justify-between
            gap-3 rounded-md px-0 text-left
            focus:outline-none focus-visible:ring-2
            focus-visible:ring-[rgba(217,169,78,0.4)] focus-visible:ring-offset-2
            focus-visible:ring-offset-[var(--public-ink)]
            md:mx-4 md:px-2
          "
        >
          <div className="min-w-0">
            <p
              className="
                text-[15.5px] leading-snug transition-colors duration-300
                group-hover/btn:text-[var(--public-gold)]
              "
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 500,
                color: open
                  ? "var(--public-gold)"
                  : "rgba(246,243,236,0.92)",
              }}
            >
              {faq.question}
            </p>
            {categoryLabel && (
              <p
                className="mt-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em]"
                style={{ color: "rgba(246,243,236,0.4)" }}
              >
                {categoryLabel}
              </p>
            )}
          </div>

          {/* Chevron */}
          <span
            aria-hidden="true"
            className="
              flex h-8 w-8 shrink-0 items-center justify-center rounded-full
              transition-all duration-300
            "
            style={{
              background: open
                ? "rgba(217,169,78,0.15)"
                : "rgba(246,243,236,0.06)",
              color: open
                ? "var(--public-gold)"
                : "rgba(246,243,236,0.5)",
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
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
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </button>

        {/* ---------- Answer pill (right, desktop) ---------- */}
        <div className="relative shrink-0 md:w-80">
          <div
            id={`faq-${faq.id}`}
            className="rounded-3xl border px-5 py-4 transition-all duration-300"
            style={{
              background: open
                ? "rgba(246,243,236,0.06)"
                : "rgba(246,243,236,0.03)",
              borderColor: open
                ? "rgba(217,169,78,0.35)"
                : "rgba(246,243,236,0.1)",
              boxShadow: open
                ? "0 8px 24px -12px rgba(217,169,78,0.5)"
                : "none",
            }}
          >
            <p
              className={`
                text-[12.5px] leading-relaxed transition-colors duration-300
                ${open ? "" : "line-clamp-2"}
              `}
              style={{
                color: open
                  ? "rgba(246,243,236,0.85)"
                  : "rgba(246,243,236,0.5)",
              }}
            >
              {faq.answer}
            </p>
          </div>
        </div>
      </div>

      {/* ---------- Vertical connector (mobile) ---------- */}
      <div
        aria-hidden="true"
        className="ml-12 mt-2 h-4 w-[1px] md:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(217,169,78,0.5), transparent)",
        }}
      />
    </div>
  );
}