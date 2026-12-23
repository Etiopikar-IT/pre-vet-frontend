import { useEffect } from "react";
import { createPortal } from "react-dom";

import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";
import type { VetHabeshaProfile } from "../../types";

interface PromoVideoModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PromoVideoModal({
  open,
  onClose,
}: PromoVideoModalProps) {
  const { data: profile, loading, error } = useData<VetHabeshaProfile>(
    endpoints.aboutus.vetHabeshaProfile,
  );

  /* ---------- Esc to close ---------- */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  /* ---------- Lock scroll while open ---------- */
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-video-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0a1a1f]/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Card */}
      <div className="relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl bg-[#12333c] shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black"
        >
          ✕
        </button>

        {/* Header */}
        <div className="px-6 pb-2 pt-5">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f6d9ac]">
            Vet-Habesha
          </p>
          <h2
            id="promo-video-title"
            className="mt-1 font-serif text-[22px] font-normal leading-tight text-[#eef3f4]"
          >
            {profile?.about_title || "How vetting works"}
          </h2>
          {profile?.promo_video_caption && (
            <p className="mt-1 text-[13px] text-[#cfdbde]">
              {profile.promo_video_caption}
            </p>
          )}
        </div>

        {/* Video */}
        <div className="relative aspect-video w-full bg-black">
          {loading && (
            <div className="absolute inset-0 grid place-items-center text-[13px] text-[#8ba3a8]">
              Loading video…
            </div>
          )}

          {!loading && error && (
            <div className="absolute inset-0 grid place-items-center px-6 text-center text-[13px] text-[#ffb4a8]">
              Couldn't load the promotion video.
            </div>
          )}

          {!loading && !error && profile?.promo_video_url && (
            <video
              key={profile.promo_video_url}
              src={profile.promo_video_url}
              poster={profile.promo_video_poster_url ?? undefined}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
            />
          )}

          {!loading && !error && !profile?.promo_video_url && (
            <div className="absolute inset-0 grid place-items-center text-[13px] text-[#8ba3a8]">
              No promo video uploaded yet.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4">
          <p className="text-[12px] text-[#7e979c]">
            {profile?.about_text
              ? profile.about_text.slice(0, 120) +
                (profile.about_text.length > 120 ? "…" : "")
              : "A quick look at how we vet and prepare candidates."}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="h-10 shrink-0 rounded-xl bg-[#f6d9ac] px-5 text-sm font-medium text-[#1b2a2f] transition hover:bg-[#f2cf97]"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}