import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useApplyModal } from "../apply/ApplyModalContext";
import HeaderShell from "../header/HeaderShell";
import HeaderLogo from "../header/HeaderLogo";
import PublicNav from "../header/PublicNav";
import AuthedNav from "../header/AuthedNav";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "sectors", label: "Sectors" },
  { id: "process", label: "How it works" },
  { id: "team", label: "Team" },
  { id: "after", label: "After you join" },
];

interface PublicHeaderProps {
  onMenuClick?: () => void;
}

/* ---------------------------------------------------------------
   Hamburger — animated bars (compress on hover)
   --------------------------------------------------------------- */
function HamburgerButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group relative rounded-md p-2 text-ink-700 transition-all duration-200
        hover:bg-ink-100 active:scale-90
        focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40
        md:hidden
      "
      aria-label="Open menu"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <line
          x1="3"
          y1="6"
          x2="21"
          y2="6"
          className="origin-center transition-transform duration-300 group-hover:translate-x-0.5"
        />
        <line
          x1="3"
          y1="12"
          x2="21"
          y2="12"
          className="origin-center transition-transform duration-300 group-hover:-translate-x-0.5"
        />
        <line
          x1="3"
          y1="18"
          x2="21"
          y2="18"
          className="origin-center transition-transform duration-300 group-hover:translate-x-0.5"
        />
      </svg>
    </button>
  );
}

/* ---------------------------------------------------------------
   Animated section link — gradient underline + trailing pip
   --------------------------------------------------------------- */
function SectionLink({
  id,
  label,
  active,
  onClick,
}: {
  id: string;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group relative px-3 py-1.5 text-sm font-medium
        transition-colors duration-200
        focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40
        rounded-sm
      "
      style={{
        color: active ? "var(--public-teal, #1f4a44)" : "rgba(24,26,22,0.7)",
      }}
    >
      {label}

      {/* Gradient underline — grows on hover or active */}
      <span
        aria-hidden="true"
        className={`
          absolute inset-x-3 bottom-0 h-[2px] origin-left
          transition-transform duration-300 ease-out
          ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}
        `}
        style={{
          background:
            "linear-gradient(90deg, var(--public-teal, #1f4a44), rgba(31,74,68,0.3))",
        }}
      />

      {/* Trailing pip — appears next to active label */}
      <span
        aria-hidden="true"
        className={`
          pointer-events-none absolute -right-0.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full
          transition-all duration-300
          ${
            active
              ? "scale-100 opacity-100"
              : "scale-0 opacity-0 group-hover:scale-75 group-hover:opacity-60"
          }
        `}
        style={{ background: "var(--public-teal, #1f4a44)" }}
      />
    </button>
  );
}

export default function PublicHeader({ onMenuClick }: PublicHeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { open: openApply } = useApplyModal();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [active, setActive] = useState<string>("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  /* ---------- Scroll: sticky blur + progress ---------- */
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);

      if (pathname === "/") {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
        setProgress(Math.min(100, Math.max(0, pct)));
      } else {
        setProgress(0);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  /* ---------- Section observer ---------- */
  useEffect(() => {
    const targets = SECTIONS.map((s) =>
      document.getElementById(s.id),
    ).filter(Boolean) as HTMLElement[];

    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setDrawerOpen(false);
  };

  const handleOpenMenu = () => {
    if (onMenuClick) onMenuClick();
    else setDrawerOpen(true);
  };

  const leftSlot = (
    <>
      <HamburgerButton onClick={handleOpenMenu} />
      <HeaderLogo to={isAuthenticated ? "/dashboard" : "/"} />
    </>
  );

  /* ---------- Authenticated view ---------- */
  if (isAuthenticated && user) {
    return (
      <HeaderShell
        left={leftSlot}
        right={<AuthedNav user={user} onLogout={handleLogout} />}
      />
    );
  }

  /* ---------- Public right side ---------- */
  const showSections = pathname === "/";

  const publicRight = (
    <>
      {showSections && (
        <nav className="hidden items-center gap-0.5 md:flex">
          {SECTIONS.map((s) => (
            <SectionLink
              key={s.id}
              id={s.id}
              label={s.label}
              active={active === s.id}
              onClick={() => scrollTo(s.id)}
            />
          ))}
        </nav>
      )}

      {/* ---------- CTA ---------- */}
      <button
        type="button"
        onClick={openApply}
        className="
          group/cta relative hidden overflow-hidden rounded-lg
          border border-brand-500 bg-brand-500 px-5 py-2.5
          text-sm font-medium text-white
          transition-all duration-300
          hover:-translate-y-0.5 hover:bg-brand-600
          hover:shadow-[0_10px_24px_-12px_rgba(31,74,68,0.6)]
          active:translate-y-0
          focus:outline-none focus-visible:ring-2
          focus-visible:ring-brand-500/40 focus-visible:ring-offset-2
          sm:inline-flex sm:items-center sm:gap-2
        "
      >
        {/* Shine sweep */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -translate-x-full
            bg-gradient-to-r from-transparent via-white/25 to-transparent
            transition-transform duration-700 group-hover/cta:translate-x-full
          "
        />
        <span className="relative">Join the talent pool</span>
        <span
          aria-hidden="true"
          className="relative transition-transform duration-300 group-hover/cta:translate-x-1"
        >
          →
        </span>
      </button>

      <PublicNav />
    </>
  );

  return (
    <>
      <HeaderShell
        left={leftSlot}
        right={publicRight}
        bottom={showSections ? undefined : undefined}
      />

      {/* ---------- Scroll progress (homepage only) ---------- */}
      {showSections && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left"
            style={{
              transform: `scaleX(${progress / 100})`,
              background:
                "linear-gradient(90deg, var(--public-teal, #1f4a44), rgba(217,169,78,0.7))",
              transition: "transform 80ms linear",
              opacity: scrolled ? 1 : 0,
            }}
          />
          {/* Glowing head on the progress bar */}
          <div
            aria-hidden="true"
            className="fixed top-0 z-[60] h-[2px] w-8"
            style={{
              left: `calc(${progress}% - 32px)`,
              background:
                "linear-gradient(90deg, transparent, rgba(217,169,78,0.9))",
              filter: "blur(3px)",
              opacity: scrolled ? 1 : 0,
              transition: "opacity 200ms",
            }}
          />
        </>
      )}

      {/* ---------- Mobile drawer ---------- */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${
          drawerOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!drawerOpen}
      >
        {/* Backdrop */}
        <div
          onClick={() => setDrawerOpen(false)}
          className={`
            absolute inset-0
            transition-opacity duration-300
            ${drawerOpen ? "opacity-100" : "opacity-0"}
          `}
          style={{
            background: "rgba(12,14,12,0.5)",
            backdropFilter: drawerOpen ? "blur(4px)" : "blur(0)",
            WebkitBackdropFilter: drawerOpen ? "blur(4px)" : "blur(0)",
          }}
        />

        {/* Panel */}
        <aside
          className="
            absolute right-0 top-0 h-full w-80 max-w-[88vw] transform
            shadow-2xl transition-transform duration-300 ease-out
          "
          style={{
            background: "var(--public-paper, #fff)",
            transform: drawerOpen ? "translateX(0)" : "translateX(100%)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between border-b px-4 py-3"
            style={{ borderColor: "var(--public-line, rgba(24,26,22,0.12))" }}
          >
            <span
              className="text-[13px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: "rgba(24,26,22,0.6)" }}
            >
              Menu
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-md p-2 text-ink-700 transition-all hover:bg-ink-100 active:scale-90"
              aria-label="Close menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Nav links */}
          <nav className="flex flex-col gap-1 p-4">
            <Link
              to="/jobs"
              className="
                group flex items-center gap-3 rounded-lg px-3 py-2.5
                text-sm font-medium text-ink-700
                transition-all duration-200
                hover:bg-ink-100 hover:translate-x-0.5
              "
              style={{ animation: "slideIn 300ms 40ms both" }}
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                style={{
                  background: "rgba(24,26,22,0.06)",
                  color: "rgba(24,26,22,0.5)",
                }}
              >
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
                  <rect x="2" y="7" width="20" height="14" rx="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
              </span>
              Jobs
            </Link>
            <Link
              to="/register/company"
              className="
                group flex items-center gap-3 rounded-lg px-3 py-2.5
                text-sm font-medium text-ink-700
                transition-all duration-200
                hover:bg-ink-100 hover:translate-x-0.5
              "
              style={{ animation: "slideIn 300ms 80ms both" }}
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                style={{
                  background: "rgba(24,26,22,0.06)",
                  color: "rgba(24,26,22,0.5)",
                }}
              >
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
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
              Join as a company
            </Link>

            {showSections && (
              <>
                <div
                  className="my-2 border-t"
                  style={{
                    borderColor: "var(--public-line, rgba(24,26,22,0.12))",
                  }}
                />
                <p
                  className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: "rgba(24,26,22,0.4)" }}
                >
                  On this page
                </p>
                {SECTIONS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollTo(s.id)}
                    className={`
                      group flex items-center gap-3 rounded-lg px-3 py-2.5
                      text-left text-sm font-medium transition-all duration-200
                      ${
                        active === s.id
                          ? "bg-brand-50 text-brand-700"
                          : "text-ink-700 hover:bg-ink-100 hover:translate-x-0.5"
                      }
                    `}
                    style={{
                      animation: `slideIn 300ms ${100 + i * 40}ms both`,
                    }}
                  >
                    {/* Left accent bar for active */}
                    <span
                      aria-hidden="true"
                      className={`
                        h-5 w-[3px] rounded-full transition-all duration-300
                        ${
                          active === s.id
                            ? "scale-y-100"
                            : "scale-y-0 group-hover:scale-y-50"
                        }
                      `}
                      style={{ background: "var(--public-teal, #1f4a44)" }}
                    />

                    {/* Ordinal */}
                    <span
                      aria-hidden="true"
                      className={`
                        text-[11px] tabular-nums transition-colors duration-200
                        ${
                          active === s.id
                            ? "text-brand-600"
                            : "text-ink-400"
                        }
                      `}
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {s.label}
                  </button>
                ))}
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                openApply();
              }}
              className="
                group relative mt-4 overflow-hidden rounded-lg
                border border-brand-500 bg-brand-500 px-4 py-2.5
                text-sm font-medium text-white
                transition-all duration-200
                hover:-translate-y-0.5 hover:bg-brand-600
                active:translate-y-0
              "
              style={{ animation: "slideIn 300ms 320ms both" }}
            >
              <span
                aria-hidden="true"
                className="
                  pointer-events-none absolute inset-0 -translate-x-full
                  bg-gradient-to-r from-transparent via-white/25 to-transparent
                  transition-transform duration-700 group-hover:translate-x-full
                "
              />
              <span className="relative inline-flex items-center gap-2">
                Join the talent pool
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </button>
          </nav>
        </aside>
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      `}</style>
    </>
  );
}