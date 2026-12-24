// components/apply/UpdateProfilePrompt.tsx
interface Props {
  open: boolean;
  submitting?: boolean;
  onUpdate: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export default function UpdateProfilePrompt({
  open,
  submitting = false,
  onUpdate,
  onDiscard,
  onCancel,
}: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-profile-title"
    >
      {/* Blurred backdrop */}
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        onClick={() => !submitting && onCancel()}
        aria-hidden="true"
      />

      {/* Card */}
      <div
        className="
          relative w-full max-w-sm overflow-hidden rounded-2xl
          p-6 text-center shadow-2xl
        "
        style={{
          background: "var(--public-paper-raised)",
          border: "1px solid var(--public-line)",
          animation: "promptIn 300ms cubic-bezier(.22,1,.36,1) both",
        }}
      >
        {/* Icon */}
        <span
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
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
            className="h-5 w-5"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </span>

        <h3
          id="update-profile-title"
          className="mt-4 text-[18px] leading-tight"
          style={{
            fontFamily: "'Fraunces', serif",
            color: "var(--public-ink)",
          }}
        >
          You already submitted a profile
        </h3>
        <p
          className="mx-auto mt-2 max-w-[36ch] text-[13px] leading-relaxed"
          style={{ color: "rgba(24,26,22,0.65)" }}
        >
          We found an existing profile for this email. Do you want to{" "}
          <strong style={{ color: "rgba(24,26,22,0.85)" }}>update</strong>{" "}
          it with this new information, or{" "}
          <strong style={{ color: "rgba(24,26,22,0.85)" }}>discard</strong>{" "}
          these changes?
        </p>

        <div className="mt-6 flex flex-col gap-2">
          {/* Primary action — update */}
          <button
            type="button"
            onClick={onUpdate}
            disabled={submitting}
            className="
              inline-flex items-center justify-center gap-2 rounded-full
              px-5 py-2.5 text-[13px] font-semibold
              transition-all duration-200 hover:-translate-y-0.5
              disabled:cursor-not-allowed disabled:opacity-60
            "
            style={{
              background: "var(--public-teal)",
              color: "var(--public-paper)",
            }}
          >
            {submitting ? "Updating…" : "Update my profile →"}
          </button>

          {/* Secondary — discard (closes modal, no save) */}
          <button
            type="button"
            onClick={onDiscard}
            disabled={submitting}
            className="
              rounded-full border px-5 py-2.5 text-[13px] font-semibold
              transition-colors disabled:cursor-not-allowed disabled:opacity-60
            "
            style={{
              borderColor: "var(--public-line)",
              color: "rgba(24,26,22,0.75)",
            }}
          >
            Discard changes
          </button>

          {/* Tertiary — cancel (just close the prompt) */}
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="
              text-[12px] underline underline-offset-2
              disabled:cursor-not-allowed disabled:opacity-60
            "
            style={{ color: "rgba(24,26,22,0.5)" }}
          >
            Cancel
          </button>
        </div>

        <style>{`
          @keyframes promptIn {
            from { opacity: 0; transform: translateY(10px) scale(0.98); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
          }
          @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation: none !important; }
          }
        `}</style>
      </div>
    </div>
  );
}