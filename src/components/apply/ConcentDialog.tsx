interface ConsentDialogProps {
  open: boolean;
  submitting: boolean;
  onAgree: () => void;
  onCancel: () => void;
}

export default function ConsentDialog({
  open,
  submitting,
  onAgree,
  onCancel,
}: ConsentDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
    >
      <div
        className="fixed inset-0 bg-black/60"
        onClick={() => {
          if (!submitting) onCancel();
        }}
      />

      <div className="relative w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl">
        <h3
          id="consent-title"
          className="mb-2 text-lg font-semibold text-ink-900"
        >
          Data consent
        </h3>
        <p className="mb-5 text-sm text-ink-600">
          By submitting, you agree to let the company store and use the
          information you've provided (including your CV and profile photo)
          to evaluate your profile and contact you about relevant
          opportunities. You can request removal at any time.
        </p>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onAgree}
            disabled={submitting}
            className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Agree & Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}