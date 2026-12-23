import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { CONFIG } from "./config";

export default function PublicFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative overflow-hidden"
      style={{
        background: "var(--public-ink)",
        color: "var(--public-paper)",
      }}
    >
      {/* ==================== Background ==================== */}
      {/* Top gold hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(217,169,78,0.5), transparent)",
        }}
      />

      {/* Radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 45% 40% at 15% 15%, rgba(31,74,68,0.35), transparent 65%), radial-gradient(ellipse 40% 35% at 88% 90%, rgba(217,169,78,0.1), transparent 70%)",
        }}
      />

      {/* Dot grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(rgba(246,243,236,0.14) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px] px-8 py-16">
        {/* ==================== Top section ==================== */}
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          {/* ---------- Brand ---------- */}
          <div>
            <Link
              to="/"
              className="group inline-flex items-baseline gap-1"
              aria-label={CONFIG.companyName}
            >
              <span
                className="text-[26px] leading-none transition-colors duration-300 group-hover:text-[var(--public-gold)]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontWeight: 500,
                }}
              >
                {CONFIG.companyName}
              </span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full transition-all duration-500 group-hover:scale-150"
                style={{
                  background: "var(--public-gold)",
                  animation: "dotPulse 2.4s ease-in-out infinite",
                }}
              />
            </Link>

            <p
              className="mt-4 max-w-[36ch] text-[13.5px] leading-relaxed"
              style={{ color: "rgba(246,243,236,0.62)" }}
            >
              A Vet-Habeshated talent bench connecting Ethiopia's strongest
              professionals with the teams that will shape what comes next.
            </p>

            {/* Socials */}
            <div className="mt-6 flex items-center gap-2">
              {[
                { name: "facebook", label: "Facebook" },
                { name: "instagram", label: "Instagram" },
                { name: "tiktok", label: "TikTok" },
                { name: "twitter", label: "X / Twitter" },
                { name: "linkedin", label: "LinkedIn" },
              ].map((s) => (
                <a
                  key={s.name}
                  href="#"
                  aria-label={s.label}
                  className="
                    flex h-9 w-9 items-center justify-center rounded-full
                    transition-all duration-300
                    hover:-translate-y-0.5
                    hover:bg-[var(--public-gold)]
                    hover:text-[var(--public-ink)]
                  "
                  style={{
                    background: "rgba(246,243,236,0.08)",
                    color: "rgba(246,243,236,0.75)",
                  }}
                >
                  <SocialIcon name={s.name} />
                </a>
              ))}
            </div>
          </div>

          {/* ---------- Platform links ---------- */}
          <div>
            <h3
              className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--public-gold)" }}
            >
              Platform
            </h3>
            <ul className="space-y-2.5">
              <FooterLink href="/#sectors">Sectors</FooterLink>
              <FooterLink href="/#process">How vetting works</FooterLink>
              <FooterLink href="/#team">Team</FooterLink>
              <FooterLink href="/#after">After you join</FooterLink>
              <FooterLink href="/#faq">FAQ</FooterLink>
            </ul>
          </div>

          {/* ---------- Company links ---------- */}
          <div>
            <h3
              className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--public-gold)" }}
            >
              Company
            </h3>
            <ul className="space-y-2.5">
              <FooterLink href="/#apply">Join the talent pool</FooterLink>
              <FooterLink href="/register/company">Hire through us</FooterLink>
              <FooterLink href="/jobs">Browse jobs</FooterLink>
              <FooterLink href="/contact">Contact</FooterLink>
              <FooterLink href="/privacy">Privacy</FooterLink>
            </ul>
          </div>

          {/* ---------- Newsletter ---------- */}
          <div>
            <h3
              className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--public-gold)" }}
            >
              Stay in the loop
            </h3>
            <p
              className="mb-4 text-[13px] leading-relaxed"
              style={{ color: "rgba(246,243,236,0.6)" }}
            >
              Get occasional updates when new roles open — no spam.
            </p>
            <NewsletterForm />
          </div>
        </div>

        {/* ==================== Divider ==================== */}
        <div
          className="my-10 flex items-center gap-3"
          aria-hidden="true"
        >
          <span
            className="h-px flex-1"
            style={{ background: "rgba(246,243,236,0.12)" }}
          />
          <span
            className="h-1 w-1 rotate-45"
            style={{ background: "var(--public-gold)" }}
          />
          <span
            className="h-px flex-1"
            style={{ background: "rgba(246,243,236,0.12)" }}
          />
        </div>

        {/* ==================== Bottom bar ==================== */}
        <div
          className="flex flex-col items-start justify-between gap-3 text-[12px] sm:flex-row sm:items-center"
          style={{ color: "rgba(246,243,236,0.5)" }}
        >
          <div>
            © {year} {CONFIG.companyName} — People &amp; Culture. All rights
            reserved.
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span
              className="flex items-center gap-1.5"
              style={{ color: "rgba(246,243,236,0.55)" }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background: "var(--public-teal)",
                  animation: "dotPulse 2.4s ease-in-out infinite",
                }}
              />
              Vet-Habeshated Talent Platform
            </span>

            <a
              href="mailto:talent@prevet.com"
              className="underline-offset-4 transition-colors hover:underline"
              style={{ color: "rgba(246,243,236,0.65)" }}
            >
              talent@prevet.com
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes dotPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.4; transform: scale(0.6); }
        }
        @keyframes checkPulse {
          0%   { opacity: 0; transform: scale(0.8); }
          40%  { opacity: 1; transform: scale(1.1); }
          100% { opacity: 1; transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </footer>
  );
}

/* ============================================================
   FooterLink — underline grows on hover
   ============================================================ */
function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <a
        href={href}
        className="
          group relative inline-block text-[13.5px]
          transition-colors duration-200
          hover:text-[var(--public-gold)]
        "
        style={{ color: "rgba(246,243,236,0.75)" }}
      >
        {children}
        <span
          aria-hidden="true"
          className="
            absolute inset-x-0 -bottom-0.5 h-px origin-left
            scale-x-0 transition-transform duration-300
            group-hover:scale-x-100
          "
          style={{ background: "var(--public-gold)" }}
        />
      </a>
    </li>
  );
}

/* ============================================================
   Newsletter — pill input + arrow button
   ============================================================ */
function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    // TODO: wire to your newsletter endpoint
    setTimeout(() => setStatus("done"), 700);
  };

  if (status === "done") {
    return (
      <div
        className="flex items-center gap-2 rounded-full border px-4 py-2.5 text-[13px]"
        style={{
          borderColor: "rgba(217,169,78,0.4)",
          background: "rgba(217,169,78,0.08)",
          color: "var(--public-gold)",
          animation: "checkPulse 500ms cubic-bezier(.34,1.56,.64,1) both",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        You're subscribed.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <div
        className="
          flex items-center gap-2 rounded-full border
          px-1.5 py-1.5 transition-all duration-200
          focus-within:border-[rgba(217,169,78,0.5)]
          focus-within:ring-[3px] focus-within:ring-[rgba(217,169,78,0.14)]
        "
        style={{
          borderColor: "rgba(246,243,236,0.15)",
          background: "rgba(246,243,236,0.04)",
        }}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="
            min-w-0 flex-1 bg-transparent px-3 py-1.5 text-[13px]
            outline-none placeholder:text-[rgba(246,243,236,0.35)]
          "
          style={{ color: "rgba(246,243,236,0.9)" }}
        />
        <button
          type="submit"
          disabled={status === "submitting" || !email.trim()}
          className="
            group relative inline-flex shrink-0 items-center gap-1.5
            overflow-hidden rounded-full px-4 py-2
            text-[12.5px] font-semibold
            transition-all duration-200
            hover:-translate-y-0.5 disabled:opacity-50
          "
          style={{
            background: "var(--public-gold)",
            color: "var(--public-ink)",
          }}
          aria-label="Subscribe"
        >
          <span
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-0 -translate-x-full
              bg-gradient-to-r from-transparent via-white/40 to-transparent
              transition-transform duration-700 group-hover:translate-x-full
            "
          />
          <span className="relative">
            {status === "submitting" ? "…" : "Subscribe"}
          </span>
        </button>
      </div>
      <p
        className="px-2 text-[11px]"
        style={{ color: "rgba(246,243,236,0.4)" }}
      >
        We'll only email when something relevant opens.
      </p>
    </form>
  );
}

/* ============================================================
   Social icons
   ============================================================ */
function SocialIcon({ name }: { name: string }) {
  const cls = "h-4 w-4";
  switch (name) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cls}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M20 8.5a6.5 6.5 0 0 1-4-1.4V15a5.5 5.5 0 1 1-5.5-5.5c.4 0 .8 0 1.2.1v3a2.5 2.5 0 1 0 2.8 2.4V2h3a4 4 0 0 0 4 4v2.5z" />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M18.9 2H22l-7.6 8.7L23 22h-7l-5.5-7.2L4.2 22H1l8.1-9.3L1 2h7.2l5 6.6L18.9 2zm-1.2 18h1.7L7.4 3.8H5.6L17.7 20z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
        </svg>
      );
    default:
      return null;
  }
}