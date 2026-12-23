import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useApplyModal } from "../apply/ApplyModalContext";
import { CONFIG } from "./config";
import logo from "../../assets/Vet-Habesha-logo.png";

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

export default function PublicHeader({ onMenuClick }: PublicHeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { open: openApply } = useApplyModal();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("overview");

  const showSections = pathname === "/";

  /* ---------- Scroll: sticky blur ---------- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ---------- Section observer ---------- */
  useEffect(() => {
    if (!showSections) return;
    const targets = SECTIONS.map((s) =>
      document.getElementById(s.id),
    ).filter(Boolean) as HTMLElement[];
    if (!targets.length) return;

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
  }, [showSections]);

  /* ---------- Close drawer on route change ---------- */
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  /* ---------- Lock scroll while drawer open ---------- */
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

  /* ---------- Esc to close drawer ---------- */
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const scrollTo = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setDrawerOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const handleOpenMenu = () => {
    if (onMenuClick) onMenuClick();
    else setDrawerOpen(true);
  };

  return (
    <>
      {/* ==================== HEADER BAR ==================== */}
      <header
        className="sticky top-0 z-[70] w-full transition-all duration-300"
        style={{
          background: scrolled ? "rgba(246,243,236,0.75)" : "transparent",
          backdropFilter: scrolled ? "blur(14px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(14px)" : "none",
          borderBottom: scrolled
            ? "1px solid var(--public-line)"
            : "1px solid transparent",
        }}
      >
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* ---------- Left: logo ---------- */}
          <Link
            to={isAuthenticated ? "/dashboard" : "/"}
            className="flex items-center gap-2.5"
            aria-label={CONFIG.companyName}
          >
            <img
              src={logo}
              alt={CONFIG.companyName}
              className="h-9 w-auto object-contain sm:h-10"
            />
            <span
              className="text-[12px] font-semibold uppercase tracking-[0.18em] sm:text-[13px]"
              style={{
                color: "rgba(24,26,22,0.85)",
                fontFamily: "'Fraunces', serif",
              }}
            >
              VET-HABESHA
            </span>
          </Link>

          {/* ---------- Center: pill nav (desktop) ---------- */}
          <nav
            className="hidden items-center gap-1 rounded-full px-1.5 py-1.5 md:flex"
            style={{
              background: "rgba(24,26,22,0.06)",
              border: "1px solid rgba(24,26,22,0.08)",
            }}
          >
            {showSections ? (
              SECTIONS.map((item) => {
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollTo(item.id)}
                    className="
                      rounded-full px-3.5 py-1.5 text-[12.5px] font-medium
                      transition-all duration-200
                    "
                    style={{
                      background: isActive
                        ? "var(--public-ink)"
                        : "transparent",
                      color: isActive
                        ? "var(--public-paper)"
                        : "rgba(24,26,22,0.72)",
                    }}
                  >
                    {item.label}
                  </button>
                );
              })
            ) : (
              <Link
                to="/"
                className="
                  rounded-full px-3.5 py-1.5 text-[12.5px] font-medium
                  transition-all duration-200
                "
                style={{ color: "rgba(24,26,22,0.72)" }}
              >
                Home
              </Link>
            )}
          </nav>

          {/* ---------- Right cluster ---------- */}
          <div className="flex items-center gap-3">
            {/* Jobs + Join as a company — always visible on desktop */}
            {!isAuthenticated && (
              <>
                <Link
                  to="/jobs"
                  className="
                    hidden text-[12.5px] font-medium underline-offset-4
                    transition-colors hover:underline md:inline
                  "
                  style={{
                    color:
                      pathname === "/jobs"
                        ? "var(--public-ink)"
                        : "rgba(24,26,22,0.72)",
                  }}
                >
                  Jobs
                </Link>
                <Link
                  to="/register/company"
                  className="
                    hidden text-[12.5px] font-medium underline-offset-4
                    transition-colors hover:underline lg:inline
                  "
                  style={{
                    color:
                      pathname === "/register/company"
                        ? "var(--public-ink)"
                        : "rgba(24,26,22,0.72)",
                  }}
                >
                  Join as a company
                </Link>
              </>
            )}

            {/* Search circle */}
            <button
              type="button"
              aria-label="Search"
              className="
                hidden h-9 w-9 items-center justify-center rounded-full
                transition-colors duration-200 hover:bg-[rgba(24,26,22,0.08)]
                sm:flex
              "
              style={{ color: "rgba(24,26,22,0.7)" }}
            >
              {/* <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg> */}
            </button>

            {/* Auth-aware CTA */}
            {isAuthenticated && user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/dashboard"
                  className="
                    rounded-full px-4 py-2 text-[12.5px] font-semibold
                    transition-colors
                  "
                  style={{
                    background: "rgba(24,26,22,0.08)",
                    color: "rgba(24,26,22,0.85)",
                  }}
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-[12.5px] font-medium underline-offset-4 hover:underline"
                  style={{ color: "rgba(24,26,22,0.65)" }}
                >
                  Log out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={openApply}
                className="
                  group relative hidden items-center gap-2 overflow-hidden
                  rounded-full pl-4 pr-2 py-2 text-[12.5px] font-semibold
                  transition-all duration-300 hover:-translate-y-0.5
                  sm:inline-flex
                "
                style={{
                  background: "var(--public-ink)",
                  color: "var(--public-paper)",
                }}
              >
                <span className="relative">Join the pool</span>
                <span
                  aria-hidden="true"
                  className="
                    relative flex h-7 w-7 items-center justify-center rounded-full
                    transition-transform duration-300 group-hover:rotate-45
                  "
                  style={{
                    background: "var(--public-paper)",
                    color: "var(--public-ink)",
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
                    className="h-3.5 w-3.5"
                  >
                    <path d="M7 17 17 7" />
                    <path d="M8 7h9v9" />
                  </svg>
                </span>
              </button>
            )}

            {/* Hamburger (mobile) */}
            <button
              type="button"
              onClick={handleOpenMenu}
              aria-label="Open menu"
              className="
                flex h-9 w-9 items-center justify-center rounded-full
                transition-colors duration-200 hover:bg-[rgba(24,26,22,0.08)]
                active:scale-90 md:hidden
              "
              style={{ color: "rgba(24,26,22,0.8)" }}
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
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ==================== MOBILE DRAWER ==================== */}
      <div
        className={`fixed inset-0 z-[80] md:hidden ${
          drawerOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!drawerOpen}
      >
        {/* Backdrop */}
        <div
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 transition-opacity duration-300 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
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
            background: "var(--public-paper)",
            transform: drawerOpen ? "translateX(0)" : "translateX(100%)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between border-b px-4 py-3"
            style={{ borderColor: "var(--public-line)" }}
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
              aria-label="Close menu"
              className="rounded-md p-2 transition-all hover:bg-ink-100 active:scale-90"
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

          <nav className="flex flex-col gap-1 p-4">
            {/* ============ JOBS ============ */}
            <Link
              to="/jobs"
              onClick={() => setDrawerOpen(false)}
              className="
                group flex items-center gap-3 rounded-lg px-3 py-2.5
                text-sm font-medium transition-all duration-200
                hover:bg-ink-100 hover:translate-x-0.5
              "
              style={{ color: "rgba(24,26,22,0.85)" }}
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

            {/* ============ JOIN AS A COMPANY ============ */}
            <Link
              to="/register/company"
              onClick={() => setDrawerOpen(false)}
              className="
                group flex items-center gap-3 rounded-lg px-3 py-2.5
                text-sm font-medium transition-all duration-200
                hover:bg-ink-100 hover:translate-x-0.5
              "
              style={{ color: "rgba(24,26,22,0.85)" }}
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

            {/* ============ SECTION LINKS (home only) ============ */}
            {showSections && (
              <>
                <div
                  className="my-2 border-t"
                  style={{ borderColor: "var(--public-line)" }}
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
                          : "hover:bg-ink-100 hover:translate-x-0.5"
                      }
                    `}
                    style={{
                      color:
                        active === s.id
                          ? "var(--public-teal)"
                          : "rgba(24,26,22,0.85)",
                      animation: `slideIn 300ms ${100 + i * 40}ms both`,
                    }}
                  >
                    {/* Left accent */}
                    <span
                      aria-hidden="true"
                      className={`h-5 w-[3px] rounded-full transition-all duration-300 ${
                        active === s.id
                          ? "scale-y-100"
                          : "scale-y-0 group-hover:scale-y-50"
                      }`}
                      style={{ background: "var(--public-teal)" }}
                    />

                    {/* Ordinal */}
                    <span
                      aria-hidden="true"
                      className="text-[11px] tabular-nums transition-colors duration-200"
                      style={{
                        fontFamily: "'Fraunces', serif",
                        color:
                          active === s.id
                            ? "var(--public-teal)"
                            : "rgba(24,26,22,0.45)",
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {s.label}
                  </button>
                ))}
              </>
            )}

            {/* ============ LOG IN / LOG OUT ============ */}
            <div
              className="my-2 border-t"
              style={{ borderColor: "var(--public-line)" }}
            />

            {isAuthenticated && user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-ink-100"
                  style={{ color: "rgba(24,26,22,0.85)" }}
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    handleLogout();
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-ink-100"
                  style={{ color: "rgba(24,26,22,0.85)" }}
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-ink-100"
                style={{ color: "rgba(24,26,22,0.85)" }}
              >
                {/* Log in */}
              </Link>
            )}

            {/* ============ CTA ============ */}
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                openApply();
              }}
              className="
                group relative mt-4 overflow-hidden rounded-full
                px-4 py-2.5 text-sm font-medium
                transition-all duration-200 hover:-translate-y-0.5
                active:translate-y-0
              "
              style={{
                background: "var(--public-ink)",
                color: "var(--public-paper)",
              }}
            >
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