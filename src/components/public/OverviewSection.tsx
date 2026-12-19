import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

export default function OverviewSection() {
  const [copied, setCopied] = useState(false);

  /* ---------- Build the invite URL ---------- */
  const inviteUrl = useMemo(() => {
    if (typeof window === "undefined") return "/register";
    const origin = window.location.origin;
    return `${origin}/#apply`;
  }, []);

  const copyInvite = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteUrl);
      } else {
        // Fallback for older browsers / insecure context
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
      // Reset the "Copied" flash after 2s
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard write blocked — user can copy the input manually
    }
  };

  return (
    <section
      id="overview"
      className="border-b"
      style={{ borderColor: "var(--public-line)" }}
    >
      <div className="mx-auto max-w-[1120px] px-8 py-20">
        <SectionHead title="Most hiring starts after a role opens. Ours starts earlier." />

        <Reveal className="grid gap-14 md:grid-cols-2">
          <p className="text-[16.5px] leading-[1.7] text-[rgba(24,26,22,0.82)]">
            Traditional hiring is reactive: a seat opens, and the search
            begins from zero. The Pre-Vetted Talent Platform flips that
            order. We identify and evaluate strong professionals and
            high-potential graduates ahead of need, so the pipeline is
            ready before the vacancy is.
          </p>
          <p className="text-[16.5px] leading-[1.7] text-[rgba(24,26,22,0.82)]">
            Being part of the pool doesn't mean joining our payroll
            today. It means your profile, skills, and interests are on
            file with the people who make hiring decisions — and that
            when a matching opportunity comes up, you're one of the
            first calls we make, not one of hundreds of applications we
            sort through.
          </p>
        </Reveal>

        {/* ---------- Invitation CTA ---------- */}
<Reveal className="mt-12">
  <div
    className="rounded-lg border p-6"
    style={{
      borderColor: "var(--public-line)",
      background: "var(--public-paper-raised)",
    }}
  >
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="max-w-[46ch]">
        <p
          className="text-[15px] font-medium"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          Know someone who should be on our radar?
        </p>
        <p
          className="mt-1 text-[13.5px] leading-relaxed"
          style={{ color: "rgba(24,26,22,0.65)" }}
        >
          Share the invite link — they'll land on the registration
          page. Or join the talent pool yourself below.
        </p>
      </div>

      {/* ↓ Scroll to the apply section on this page */}
      <a
        href="#apply"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("apply")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }}
        className="inline-flex items-center gap-2 self-start rounded-sm px-6 py-3 text-[14px] font-medium transition-transform hover:-translate-y-0.5 md:self-auto"
        style={{
          background: "var(--public-teal)",
          color: "var(--public-paper)",
        }}
      >
        Join the talent pool
        <span aria-hidden="true">→</span>
      </a>
    </div>

    {/* Copyable link — unchanged, still points to /register */}
    <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
      <label htmlFor="invite-url" className="sr-only">
        Invitation link
      </label>
      <input
        id="invite-url"
        type="text"
        readOnly
        value={inviteUrl}
        onFocus={(e) => e.currentTarget.select()}
        className="min-w-0 flex-1 rounded-sm border px-3.5 py-2.5 font-mono text-[13px] outline-none focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]"
        style={{
          borderColor: "rgba(24,26,22,0.25)",
          background: "var(--public-paper)",
          color: "rgba(24,26,22,0.82)",
        }}
      />
      <button
        type="button"
        onClick={copyInvite}
        aria-live="polite"
        className="shrink-0 rounded-sm px-5 py-2.5 text-[13.5px] font-medium transition-colors"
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
            : "rgba(24,26,22,0.25)",
        }}
      >
        {copied ? "Copied ✓" : "Copy link"}
      </button>
    </div>
  </div>
</Reveal>
      </div>
    </section>
  );
}