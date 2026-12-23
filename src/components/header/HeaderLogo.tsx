import { Link } from "react-router-dom";

import logo from "../../assets/Vet-Habesha-logo.png";

interface HeaderLogoProps {
  to?: string;
}

export default function HeaderLogo({ to = "/" }: HeaderLogoProps) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2.5"
      aria-label="Vet-Habesha home"
    >
      <img
        src={logo}
        alt="Vet-Habesha"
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
  );
}