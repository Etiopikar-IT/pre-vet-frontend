import { useEffect, useState } from "react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY;
      setVisible(scrolled > 600);

      // Reading progress: 0..100
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? (scrolled / max) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, pct)));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const size = 56; // outer diameter
  const stroke = 2.5; // ring thickness
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  // Leave a small gap at the top so the ring reads as a circle rather than a dial
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`
        group fixed bottom-7 right-7 z-40
        flex items-center justify-center
        rounded-full
        transition-all duration-500
        ${
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-4 scale-75 opacity-0"
        }
      `}
      style={{
        width: size,
        height: size,
        // Soft glow behind the button
        filter: "drop-shadow(0 0 12px rgba(31,74,68,0.35))",
      }}
    >
      {/* ---------- Hover halo ---------- */}
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 rounded-full
          opacity-0 transition-opacity duration-300
          group-hover:opacity-100
        "
        style={{
          background:
            "radial-gradient(circle, rgba(217,169,78,0.35) 0%, transparent 65%)",
          filter: "blur(8px)",
        }}
      />

      {/* ---------- Click ripple ---------- */}
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 rounded-full
          transition-transform duration-700 ease-out
          group-active:scale-125
        "
        style={{
          background: "rgba(246,243,236,0.08)",
        }}
      />

      {/* ---------- Progress ring SVG ---------- */}
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 -rotate-90"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(246,243,236,0.12)"
          strokeWidth={stroke}
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--public-gold)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: "stroke-dashoffset 150ms linear",
          }}
        />
      </svg>

      {/* ---------- Inner disc ---------- */}
      <span
        aria-hidden="true"
        className="
          absolute inset-[3px] rounded-full
          transition-colors duration-300
          group-hover:bg-[var(--public-teal)]
        "
        style={{
          background: "var(--public-ink)",
        }}
      />

      {/* ---------- Arrow ---------- */}
      <span
        aria-hidden="true"
        className="
          relative z-10 flex items-center justify-center
          text-[var(--public-gold)] transition-transform duration-300
          group-hover:-translate-y-0.5 group-hover:text-[var(--public-paper)]
        "
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M12 19V5" />
          <path d="m5 12 7-7 7 7" />
        </svg>
      </span>
    </button>
  );
}