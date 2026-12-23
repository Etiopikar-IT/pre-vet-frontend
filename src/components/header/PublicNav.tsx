import { Link, useLocation } from "react-router-dom";

export default function PublicNav() {
  const { pathname } = useLocation();

  const linkBase =
    "rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-all duration-200";
  const linkIdle = "text-[rgba(24,26,22,0.72)] hover:bg-[rgba(24,26,22,0.06)]";
  const linkActive = "bg-[var(--public-ink)] text-[var(--public-paper)]";

  return (
    <nav
      className="hidden items-center gap-1 rounded-full px-1.5 py-1.5 sm:flex"
      style={{
        background: "rgba(24,26,22,0.06)",
        border: "1px solid rgba(24,26,22,0.08)",
      }}
    >
      <Link
        to="/jobs"
        className={`${linkBase} ${
          pathname === "/jobs" ? linkActive : linkIdle
        }`}
      >
        Jobs
      </Link>

      <Link
        to="/register/company"
        className={`${linkBase} ${
          pathname === "/register/company" ? linkActive : linkIdle
        }`}
      >
        Join as a Company
      </Link>
    </nav>
  );
}