import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { CONFIG } from "../public/config";
import { endpoints } from "../../api/endpoints";
import { useCreate } from "../../hooks/useCreate";
import { useApplyModal } from "./ApplyModalContext";
import { useTaxonomy } from "../../hooks/useTaxonomy";
import ConsentDialog from "../../components/apply/ConcentDialog";
import ImageCropDialog from "../../components/apply/ImageCropDialog";
import UpdateProfilePrompt from "../../components/apply/UpdateProfilePrompt";

interface TalentPoolResponse {
  detail: string;
  created: boolean;
  exists?: boolean;
}

interface CheckResponse {
  exists: boolean;
}

const TOTAL_STEPS = 5;

export default function ApplyModal() {
  const { isOpen, close } = useApplyModal();

  /* ---------- Dynamic taxonomy (API only) ---------- */
  const {
    categories,
    sectors,
    loading: taxonomyLoading,
  } = useTaxonomy();

  /* ---------- Entry (email-first) ---------- */
  const [emailStepOpen, setEmailStepOpen] = useState(true);
  const [entryEmail, setEntryEmail] = useState("");
  const [entryError, setEntryError] = useState("");
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [confirmedUpdate, setConfirmedUpdate] = useState(false);
  const [updatePromptOpen, setUpdatePromptOpen] = useState(false);

  const { create: checkEmail } = useCreate<CheckResponse>();

  /* ---------- Full form state ---------- */
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [link, setLink] = useState("");
  const [telegram, setTelegram] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null);

  const [category, setCategory] = useState("");
  const [sector, setSector] = useState("");
  const [role, setRole] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [careerStatus, setCareerStatus] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [location, setLocation] = useState("");

  /* ---------- Work mode — MULTI-SELECT ---------- */
  const [workModes, setWorkModes] = useState<string[]>([]);

  const toggleWorkMode = (value: string) => {
    setWorkModes((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value],
    );
  };

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [step, setStep] = useState(0);

  const {
    create,
    loading: submitting,
    error: serverError,
    status: submitStatus,
  } = useCreate<TalentPoolResponse>();

  const categorySectors =
    categories.find((c) => c.name === category)?.sectors ?? [];

  const sectorRoles =
    sectors.find((s) => s.name === sector)?.roles ?? [];

  const MAX_CV_BYTES = 5 * 1024 * 1024;
  const ACCEPTED_CV_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

  /* ---------- Photo preview ---------- */
  useEffect(() => {
    if (!profilePhoto) {
      setProfilePhotoPreview("");
      return;
    }
    const url = URL.createObjectURL(profilePhoto);
    setProfilePhotoPreview(url);
    return () => {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  }, [profilePhoto]);

  /* ---------- Auto-select "Other" when sector has no roles ---------- */
  useEffect(() => {
    if (sector && sectorRoles.length === 0 && role !== "Other") {
      setRole("Other");
    }
  }, [sector, sectorRoles.length, role]);

  /* ---------- Escape handling ---------- */
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (pendingPhoto) setPendingPhoto(null);
        else if (updatePromptOpen) {
          if (!submitting) setUpdatePromptOpen(false);
        } else if (consentOpen) {
          if (!submitting) setConsentOpen(false);
        } else {
          close();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close, consentOpen, submitting, pendingPhoto, updatePromptOpen]);

  /* ---------- Reset on close ---------- */
  useEffect(() => {
    if (isOpen) return;
    setEmailStepOpen(true);
    setEntryEmail("");
    setEntryError("");
    setCheckingEmail(false);
    setConfirmedUpdate(false);
    setUpdatePromptOpen(false);
    setFullName("");
    setEmail("");
    setLink("");
    setTelegram("");
    setCvFile(null);
    setMessage("");
    setProfilePhoto(null);
    setPendingPhoto(null);
    setCategory("");
    setSector("");
    setRole("");
    setCustomRole("");
    setCareerStatus("");
    setExperienceLevel("");
    setLocation("");
    setWorkModes([]);
    setErrors({});
    setSubmitted(false);
    setConsentOpen(false);
    setStep(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  /* ============================================================
     STEP 0 — EMAIL ONLY
     ============================================================ */
  const handleCheckEmail = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = entryEmail.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmed) {
      setEntryError("Enter your email address.");
      return;
    }
    if (!emailPattern.test(trimmed)) {
      setEntryError("Enter a valid email address.");
      return;
    }
    setEntryError("");

    setCheckingEmail(true);
    const res = await checkEmail(
      endpoints.accounts.publicTalentPoolCheck,
      { email: trimmed },
    );
    setCheckingEmail(false);

    if (!res) {
      setEntryError("Couldn't verify that email. Please try again.");
      return;
    }

    setEmail(trimmed);

    if (res.exists) {
      setUpdatePromptOpen(true);
    } else {
      setConfirmedUpdate(false);
      setEmailStepOpen(false);
    }
  };

  const handleConfirmUpdate = () => {
    setConfirmedUpdate(true);
    setUpdatePromptOpen(false);
    setEmailStepOpen(false);
  };

  const handleDiscardUpdate = () => {
    setUpdatePromptOpen(false);
    setEmailStepOpen(false);
    close();
  };

  const handleCancelUpdatePrompt = () => {
    setUpdatePromptOpen(false);
  };

  /* ---------- Full form handlers ---------- */
  const handleCvChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setCvFile(null);
      setErrors((prev) => ({ ...prev, cv: "" }));
      return;
    }
    if (!ACCEPTED_CV_TYPES.includes(file.type)) {
      setCvFile(null);
      setErrors((prev) => ({ ...prev, cv: "Upload a PDF, DOC, or DOCX file." }));
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setCvFile(null);
      setErrors((prev) => ({ ...prev, cv: "File is too large (max 5 MB)." }));
      return;
    }
    setCvFile(file);
    setErrors((prev) => ({ ...prev, cv: "" }));
  };

  const handleProfilePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: "Upload a JPG, PNG, or WEBP image.",
      }));
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: "Image is too large. Maximum size is 5 MB.",
      }));
      e.target.value = "";
      return;
    }
    setErrors((prev) => ({ ...prev, profilePhoto: "" }));
    setPendingPhoto(file);
    e.target.value = "";
  };

  const handleCropConfirm = (cropped: File) => {
    setProfilePhoto(cropped);
    setPendingPhoto(null);
  };
  const handleCropCancel = () => setPendingPhoto(null);

  const removeProfilePhoto = () => {
    setProfilePhoto(null);
    setPendingPhoto(null);
    const input = document.getElementById("m-profile-photo") as HTMLInputElement | null;
    if (input) input.value = "";
  };

  const validate = () => {
    const next: Record<string, string> = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedEmail = email.trim();

    if (!fullName.trim()) next.fullName = "Enter your full name.";
    if (!trimmedEmail) next.email = "Enter your email address.";
    else if (!emailPattern.test(trimmedEmail))
      next.email = "Enter a valid email address.";
    if (!category) next.category = "Choose a category.";
    if (!sector) next.sector = "Choose a sector.";
    if (!role) next.role = "Choose the closest role.";
    if (role === "Other" && !customRole.trim())
      next.role = "Type the role you have in mind.";
    if (!experienceLevel) next.experienceLevel = "Pick your level.";
    if (!location) next.location = "Choose a location.";
    if (link && !/^https?:\/\/.+/.test(link))
      next.link = "Include https:// at the start of the link.";

    setErrors((prev) => ({ ...prev, ...next }));
    return Object.keys(next).length === 0;
  };

  const validateStep = () => {
    const next: Record<string, string> = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedEmail = email.trim();

    if (step === 0) {
      if (!fullName.trim()) next.fullName = "Enter your full name.";
      if (!trimmedEmail) next.email = "Enter your email address.";
      else if (!emailPattern.test(trimmedEmail))
        next.email = "Enter a valid email address.";
    }
    if (step === 1) {
      if (!category) next.category = "Choose a category.";
      if (!sector) next.sector = "Choose a sector.";
      if (!role) next.role = "Choose the closest role.";
      if (role === "Other" && !customRole.trim())
        next.role = "Type the role you have in mind.";
    }
    if (step === 2) {
      if (!experienceLevel) next.experienceLevel = "Pick your level.";
      if (!location) next.location = "Choose a location.";
    }
    if (step === 4) {
      if (link && !/^https?:\/\/.+/.test(link))
        next.link = "Include https:// at the start of the link.";
    }

    setErrors((prev) => ({ ...prev, ...next }));
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  };
  const handleBack = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setConsentOpen(true);
  };

  const buildPayload = (forUpdate = false): FormData => {
    const formData = new FormData();
    formData.append("full_name", fullName.trim());
    formData.append("email", email.trim());
    formData.append("category", category);
    formData.append("sector", sector);
    // Use custom role when "Other" is picked
    const finalRole = role === "Other" ? customRole.trim() : role;
    formData.append("role", finalRole);
    formData.append("career_status", careerStatus);
    formData.append("experience_level", experienceLevel);
    formData.append("location", location);
    // Multi-select work mode — comma-separated
    if (workModes.length > 0) {
      formData.append("work_mode", workModes.join(","));
    }
    if (telegram) formData.append("telegram", telegram.trim());
    if (link) formData.append("link", link.trim());
    if (message) formData.append("message", message.trim());
    if (profilePhoto) formData.append("profile_photo", profilePhoto);
    if (cvFile) formData.append("cv", cvFile);
    if (forUpdate) formData.append("update", "true");
    return formData;
  };

  const proceedWithSubmit = async () => {
    const result = await create(
      endpoints.accounts.publicTalentPool,
      buildPayload(confirmedUpdate),
    );

    if (result) {
      setConsentOpen(false);
      setSubmitted(true);
    }
  };

  const resetAll = () => {
    setSubmitted(false);
    setFullName("");
    setEmail("");
    setLink("");
    setTelegram("");
    setCvFile(null);
    setMessage("");
    setProfilePhoto(null);
    setPendingPhoto(null);
    setCategory("");
    setSector("");
    setRole("");
    setCustomRole("");
    setCareerStatus("");
    setExperienceLevel("");
    setLocation("");
    setWorkModes([]);
    setErrors({});
    setStep(0);
  };

  /* ---------- Style tokens ---------- */
  const fieldBase =
    "w-full rounded-lg border-0 border-b border-[#d8e9ec]/25 bg-white/[0.03] px-4 py-3 text-[15px] text-[#f4f8f9] outline-none transition placeholder:text-[#7e979c] focus:border-[#f6d9ac] focus:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50";
  const labelClass =
    "block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#8ba3a8]";
  const errorClass = "min-h-[14px] text-[11px] text-[#ffb4a8]";

  const noCategories = !taxonomyLoading && categories.length === 0;

  const stepHeading = [
    "Who are you?",
    "What kind of work?",
    "Your experience",
    "A little about you",
    "Almost there",
  ][step];

  const stepSub = [
    "Tell us your name and email — we'll create your account automatically.",
    "Pick the closest category, sector and role.",
    "Where you are and how you work.",
    "Photo, CV and anything else (all optional).",
    "Add a link or note, then send your profile.",
  ][step];

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#0a1a1f]/30 backdrop-blur-sm"
        onClick={close}
        aria-hidden="true"
      />

      {/* =========================================================
          EMAIL-ONLY STEP
          ========================================================= */}
      {emailStepOpen ? (
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-[#12333c] shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-[#0a0f12] text-base leading-none text-white transition hover:bg-black"
          >
            ✕
          </button>

          <form
            onSubmit={handleCheckEmail}
            className="p-7 text-[#e8eef0] sm:p-9"
            noValidate
          >
            <p className="mb-2 font-sans text-[11px] uppercase tracking-[0.2em] text-[#f6d9ac]">
              Join the talent pool
            </p>
            <h2
              id="apply-modal-title"
              className="mb-3 max-w-[18ch] font-serif text-[clamp(22px,3vw,30px)] font-normal leading-[1.15] text-[#eef3f4]"
            >
              Let's start with your email.
            </h2>
            <p className="mb-6 max-w-[42ch] text-[13.5px] leading-[1.5] text-[#cfdbde]">
              We'll check if you already have a profile — if you do, you can
              update it. Otherwise we'll create a new one.
            </p>

            <div>
              <label htmlFor="m-entry-email" className={labelClass}>
                Email address
              </label>
              <input
                id="m-entry-email"
                type="email"
                value={entryEmail}
                onChange={(e) => setEntryEmail(e.target.value)}
                autoComplete="email"
                autoFocus
                className={`mt-2 ${fieldBase} ${entryError ? "border-red-400" : ""}`}
                placeholder="you@example.com"
                disabled={checkingEmail}
              />
              <div className={errorClass}>{entryError}</div>
            </div>

            <button
              type="submit"
              disabled={checkingEmail}
              className="mt-4 h-11 w-full rounded-xl bg-[#f6d9ac] px-5 text-sm font-medium text-[#1b2a2f] transition hover:bg-[#f2cf97] disabled:opacity-60"
            >
              {checkingEmail ? "Checking…" : "Continue"}
            </button>
          </form>
        </div>
      ) : (
        /* =========================================================
           FULL FORM (multi-step) — email locked in
           ========================================================= */
        <div className="relative z-10 grid h-[min(760px,94vh)] w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl bg-[#12333c] shadow-[0_30px_80px_rgba(0,0,0,0.45)] md:grid-cols-[1.05fr_1fr]">
          {/* Left media */}
          <div className="relative hidden overflow-hidden md:block">
            <img
              src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
              alt="Team collaborating in a modern office"
              className="block h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a1a1f]/85 via-[#0a1a1f]/15 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-9 text-[#eef3f4]">
              <p className="mb-1 font-sans text-[11px] uppercase tracking-[0.2em] text-[#f6d9ac]">
                Talent Pool
              </p>
              <p className="max-w-[24ch] font-serif text-2xl leading-snug">
                Great roles start with great people.
              </p>
            </div>
          </div>

          {/* Right panel */}
          <div className="relative flex flex-col justify-center rounded-r-2xl bg-[#12333c] px-6 py-6 text-[#e8eef0] md:px-10 md:py-8">
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="absolute right-5 top-5 grid h-[34px] w-[34px] place-items-center rounded-full bg-[#0a0f12] text-base leading-none text-white transition hover:bg-black"
            >
              ✕
            </button>

            {!submitted && (
              <div className="mb-5 flex items-center gap-2">
                {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-[4px] flex-1 rounded-full transition-all duration-300 ${
                      i <= step ? "bg-[#f6d9ac]" : "bg-[#d8e9ec]/20"
                    }`}
                  />
                ))}
              </div>
            )}

            {submitted ? (
              <div className="flex flex-col items-start">
                <p className="mb-2 font-sans text-[11px] uppercase tracking-[0.2em] text-[#f6d9ac]">
                  Done
                </p>
                <h2
                  id="apply-modal-title"
                  className="mb-3 max-w-[15ch] font-serif text-[clamp(26px,3vw,38px)] font-normal leading-[1.12] text-[#eef3f4]"
                >
                  You're on our radar.
                </h2>
                <p className="mb-7 max-w-[40ch] text-[15px] leading-[1.5] text-[#cfdbde]">
                  {confirmedUpdate
                    ? `Your profile has been updated. We've emailed a confirmation to ${email}.`
                    : `Your details were saved and we've emailed your login credentials to ${email}.`}
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={close}
                    className="h-12 rounded-xl bg-[#f6d9ac] px-6 text-sm font-medium text-[#1b2a2f] transition hover:bg-[#f2cf97]"
                  >
                    Done
                  </button>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="h-12 rounded-xl border border-[#d8e9ec]/30 px-6 text-sm font-medium text-[#cfdbde] transition hover:bg-white/5"
                  >
                    Submit another
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex min-h-0 flex-1 flex-col"
              >
                <p className="mb-1.5 font-sans text-[11px] uppercase tracking-[0.2em] text-[#f6d9ac]">
                  Step {step + 1} of {TOTAL_STEPS}
                </p>
                <h2
                  id="apply-modal-title"
                  className="mb-1.5 max-w-[16ch] font-serif text-[clamp(24px,2.8vw,34px)] font-normal leading-[1.12] tracking-[-0.01em] text-[#eef3f4]"
                >
                  {stepHeading}
                </h2>
                <p className="mb-4 max-w-[42ch] text-[13.5px] leading-[1.45] text-[#cfdbde]">
                  {stepSub}
                </p>

                <div className="apply-step-scroll flex min-h-0 flex-1 flex-col justify-start overflow-y-auto pr-1">
                  {/* ===== STEP 0 — Identity ===== */}
                  {step === 0 && (
                    <div className="flex flex-col gap-4">
                      <div>
                        <label htmlFor="m-fullName" className={labelClass}>
                          Full name
                        </label>
                        <input
                          id="m-fullName"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          autoComplete="name"
                          className={`mt-2 ${fieldBase} ${errors.fullName ? "border-red-400" : ""}`}
                        />
                        <div className={errorClass}>
                          {errors.fullName ?? ""}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="m-email" className={labelClass}>
                          Email address
                          <span className="ml-2 normal-case tracking-normal text-[#7e979c]">
                            (locked from step 1)
                          </span>
                        </label>
                        <input
                          id="m-email"
                          type="email"
                          value={email}
                          readOnly
                          className={`mt-2 ${fieldBase} cursor-not-allowed opacity-70`}
                        />
                      </div>
                    </div>
                  )}

                  {/* ===== STEP 1 — Category / Sector / Role ===== */}
                  {step === 1 && (
                    <div className="flex flex-col gap-4">
                      {noCategories && (
                        <div className="rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
                          Categories aren't available yet. Please try again
                          later or contact us directly.
                        </div>
                      )}

                      <div>
                        <label htmlFor="m-category" className={labelClass}>
                          Category
                        </label>
                        <select
                          id="m-category"
                          value={category}
                          onChange={(e) => {
                            setCategory(e.target.value);
                            setSector("");
                            setRole("");
                            setCustomRole("");
                          }}
                          className={`mt-2 ${fieldBase}`}
                          disabled={taxonomyLoading || noCategories}
                        >
                          <option value="" className="text-[#12333c]">
                            {taxonomyLoading
                              ? "Loading categories…"
                              : noCategories
                                ? "No categories available"
                                : "Select a category"}
                          </option>
                          {categories.map((c) => (
                            <option
                              key={c.name}
                              value={c.name}
                              className="text-[#12333c]"
                            >
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <div className={errorClass}>
                          {errors.category ?? ""}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="m-sector" className={labelClass}>
                          Sector
                        </label>
                        <select
                          id="m-sector"
                          value={sector}
                          onChange={(e) => {
                            setSector(e.target.value);
                            setRole("");
                            setCustomRole("");
                          }}
                          disabled={!category || categorySectors.length === 0}
                          className={`mt-2 ${fieldBase}`}
                        >
                          {!category ? (
                            <option value="" className="text-[#12333c]">
                              Select a category first
                            </option>
                          ) : categorySectors.length === 0 ? (
                            <option value="" className="text-[#12333c]">
                              No sectors in this category yet
                            </option>
                          ) : (
                            <>
                              <option value="" className="text-[#12333c]">
                                Select a sector
                              </option>
                              {categorySectors.map((s) => (
                                <option
                                  key={s}
                                  value={s}
                                  className="text-[#12333c]"
                                >
                                  {s}
                                </option>
                              ))}
                            </>
                          )}
                        </select>
                        <div className={errorClass}>
                          {errors.sector ?? ""}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="m-role" className={labelClass}>
                          Closest role
                        </label>
                        <select
                          id="m-role"
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          disabled={!sector}
                          className={`mt-2 ${fieldBase}`}
                        >
                          {!sector ? (
                            <option value="" className="text-[#12333c]">
                              Select a sector first
                            </option>
                          ) : (
                            <>
                              <option value="" className="text-[#12333c]">
                                {sectorRoles.length === 0
                                  ? "No roles listed for this sector yet"
                                  : "Select the closest role"}
                              </option>
                              {sectorRoles.map((r) => (
                                <option key={r} value={r} className="text-[#12333c]">
                                  {r}
                                </option>
                              ))}
                              <option value="Other" className="text-[#12333c]">
                                Other / not listed
                              </option>
                            </>
                          )}
                        </select>

                        {/* Manual role input — always visible */}
                        <div className="mt-3">
                          <label
                            htmlFor="m-role-custom"
                            className="block font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#8ba3a8]"
                          >
                            Or type the role manually{" "}
                            <span className="normal-case tracking-normal text-[#7e979c]">
                              (optional — overrides the dropdown above)
                            </span>
                          </label>
                          <input
                            id="m-role-custom"
                            type="text"
                            value={customRole}
                            onChange={(e) => setCustomRole(e.target.value)}
                            placeholder="e.g. DevOps Engineer, Platform Architect…"
                            autoComplete="off"
                            maxLength={200}
                            className={`mt-1.5 ${fieldBase} ${errors.role ? "border-red-400" : ""}`}
                          />
                        </div>

                        <div className={errorClass}>{errors.role ?? ""}</div>
                      </div>
                    </div>
                  )}

                  {/* ===== STEP 2 — Experience ===== */}
                  {step === 2 && (
                    <div className="flex flex-col gap-4">
                      <div>
                        <label htmlFor="m-experience" className={labelClass}>
                          Experience level
                        </label>
                        <select
                          id="m-experience"
                          value={experienceLevel}
                          onChange={(e) => setExperienceLevel(e.target.value)}
                          className={`mt-2 ${fieldBase}`}
                        >
                          <option value="" className="text-[#12333c]">
                            Select your level
                          </option>
                          {CONFIG.experienceLevels.map((lvl) => (
                            <option
                              key={lvl.value}
                              value={lvl.value}
                              className="text-[#12333c]"
                            >
                              {lvl.label}
                            </option>
                          ))}
                        </select>
                        <div className={errorClass}>
                          {errors.experienceLevel ?? ""}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="m-career" className={labelClass}>
                          Career status{" "}
                          <span className="normal-case tracking-normal text-[#7e979c]">
                            (optional)
                          </span>
                        </label>
                        <select
                          id="m-career"
                          value={careerStatus}
                          onChange={(e) => setCareerStatus(e.target.value)}
                          className={`mt-2 ${fieldBase}`}
                        >
                          <option value="" className="text-[#12333c]">
                            Select your status
                          </option>
                          {CONFIG.careerStatuses.map((s) => (
                            <option
                              key={s.value}
                              value={s.value}
                              className="text-[#12333c]"
                            >
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="m-location" className={labelClass}>
                          Location
                        </label>
                        <select
                          id="m-location"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className={`mt-2 ${fieldBase}`}
                        >
                          <option value="" className="text-[#12333c]">
                            Select a location
                          </option>
                          {CONFIG.locations.map((l) => (
                            <option key={l} value={l} className="text-[#12333c]">
                              {l}
                            </option>
                          ))}
                        </select>
                        <div className={errorClass}>
                          {errors.location ?? ""}
                        </div>
                      </div>

                      {/* ===== WORK MODE — MULTI-SELECT ===== */}
                      <div>
                        <span className={labelClass}>
                          Work mode{" "}
                          <span className="normal-case tracking-normal text-[#7e979c]">
                            (select all that apply)
                          </span>
                        </span>
                        <div className="mt-2 flex flex-col gap-2">
                          {CONFIG.workModes.map((mode) => {
                            const active = workModes.includes(mode.value);
                            return (
                              <button
                                key={mode.value}
                                type="button"
                                onClick={() => toggleWorkMode(mode.value)}
                                className={`flex h-[56px] cursor-pointer items-center gap-4 rounded-xl px-4 transition-colors duration-150 ${
                                  active
                                    ? "bg-[#f6d9ac] text-[#1b2a2f] shadow-[0_6px_20px_rgba(246,217,172,0.18)]"
                                    : "text-[#b9ccd0] hover:bg-white/[0.05]"
                                }`}
                                aria-pressed={active}
                              >
                                <span
                                  className={`grid h-[22px] w-[22px] place-items-center rounded-md border ${
                                    active
                                      ? "border-[#1b2a2f] bg-[#1b2a2f]"
                                      : "border-[#d8e9ec]/35"
                                  }`}
                                >
                                  {active && (
                                    <span className="text-[11px] font-bold text-[#f6d9ac]">
                                      ✓
                                    </span>
                                  )}
                                </span>
                                <span className="text-[15px]">
                                  {mode.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {workModes.length > 0 && (
                          <p className="mt-2 text-[11px] text-[#8ba3a8]">
                            Selected:{" "}
                            {workModes
                              .map(
                                (v) =>
                                  CONFIG.workModes.find(
                                    (m) => m.value === v,
                                  )?.label ?? v,
                              )
                              .join(", ")}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ===== STEP 3 — Extras ===== */}
                  {step === 3 && (
                    <div className="flex flex-col gap-3">
                      <div>
                        <label className={labelClass}>
                          Profile photo{" "}
                          <span className="normal-case tracking-normal text-[#7e979c]">
                            (optional)
                          </span>
                        </label>
                        <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/[0.03] p-2.5">
                          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/10">
                            {profilePhotoPreview ? (
                              <img
                                src={profilePhotoPreview}
                                alt="Profile preview"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-lg font-semibold text-[#8ba3a8]">
                                {fullName.trim()
                                  ? fullName.trim().charAt(0).toUpperCase()
                                  : "?"}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <label
                              htmlFor="m-profile-photo"
                              className="cursor-pointer rounded-lg bg-[#f6d9ac] px-3.5 py-1.5 text-xs font-medium text-[#1b2a2f] transition hover:bg-[#f2cf97]"
                            >
                              {profilePhoto ? "Change photo" : "Upload photo"}
                            </label>
                            {profilePhoto && (
                              <button
                                type="button"
                                onClick={removeProfilePhoto}
                                className="rounded-lg border border-[#d8e9ec]/30 px-3.5 py-1.5 text-xs font-medium text-[#cfdbde] transition hover:bg-white/5"
                              >
                                Remove
                              </button>
                            )}
                            <input
                              id="m-profile-photo"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleProfilePhotoChange}
                              className="sr-only"
                            />
                          </div>
                        </div>
                        <div className={`${errorClass} mt-1`}>
                          {errors.profilePhoto ?? ""}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="m-cv" className={labelClass}>
                          Upload your CV{" "}
                          <span className="normal-case tracking-normal text-[#7e979c]">
                            (optional — PDF, DOC, DOCX, max 5 MB)
                          </span>
                        </label>
                        <div className="mt-2 flex flex-wrap items-center gap-2.5 rounded-xl bg-white/[0.03] p-2.5">
                          <label
                            htmlFor="m-cv"
                            className="cursor-pointer rounded-lg bg-[#f6d9ac] px-3.5 py-1.5 text-xs font-medium text-[#1b2a2f] hover:bg-[#f2cf97]"
                          >
                            Choose file
                          </label>
                          <input
                            id="m-cv"
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleCvChange}
                            className="sr-only"
                          />
                          <span className="truncate text-[13px] text-[#cfdbde]">
                            {cvFile
                              ? `${cvFile.name} (${(
                                  cvFile.size / 1024
                                ).toFixed(0)} KB)`
                              : "No file selected"}
                          </span>
                          {cvFile && (
                            <button
                              type="button"
                              onClick={() => setCvFile(null)}
                              className="ml-auto text-xs text-[#cfdbde] underline"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <div className={`${errorClass} mt-1`}>
                          {errors.cv ?? ""}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="m-telegram" className={labelClass}>
                          Telegram{" "}
                          <span className="normal-case tracking-normal text-[#7e979c]">
                            (optional)
                          </span>
                        </label>
                        <input
                          id="m-telegram"
                          type="text"
                          value={telegram}
                          onChange={(e) => setTelegram(e.target.value)}
                          placeholder="@username"
                          autoComplete="off"
                          className={`mt-1.5 ${fieldBase} py-2.5`}
                        />
                      </div>

                      <div>
                        <label htmlFor="m-message" className={labelClass}>
                          Anything you'd like us to know{" "}
                          <span className="normal-case tracking-normal text-[#7e979c]">
                            (optional)
                          </span>
                        </label>
                        <textarea
                          id="m-message"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Current role, notice period, what you're looking for next..."
                          className={`mt-1.5 min-h-[52px] resize-none ${fieldBase} py-2.5`}
                        />
                      </div>
                    </div>
                  )}

                  {/* ===== STEP 4 — Link + confirm ===== */}
                  {step === 4 && (
                    <div className="flex flex-col gap-4">
                      <div>
                        <label htmlFor="m-link" className={labelClass}>
                          LinkedIn or portfolio link{" "}
                          <span className="normal-case tracking-normal text-[#7e979c]">
                            (optional)
                          </span>
                        </label>
                        <input
                          id="m-link"
                          type="url"
                          value={link}
                          onChange={(e) => setLink(e.target.value)}
                          placeholder="https://"
                          autoComplete="url"
                          className={`mt-2 ${fieldBase} ${errors.link ? "border-red-400" : ""}`}
                        />
                        <div className={errorClass}>{errors.link ?? ""}</div>
                      </div>

                      {serverError && submitStatus !== 409 && (
                        <div className="rounded-xl bg-red-500/15 p-3 text-xs text-red-300">
                          {serverError}
                        </div>
                      )}

                      <p className="max-w-[42ch] text-sm leading-relaxed text-[#8ba3a8]">
                        {confirmedUpdate
                          ? "We'll update your existing profile with this information. Click Send my profile to confirm."
                          : "By sending your profile you agree to our talent pool terms. We'll show a short consent dialog before submitting."}
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer nav */}
                <div className="mt-4 flex items-center gap-3">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={submitting}
                      className="h-11 rounded-xl border border-[#d8e9ec]/30 px-5 text-sm font-medium text-[#cfdbde] transition hover:bg-white/5 disabled:opacity-60"
                    >
                      Back
                    </button>
                  )}

                  {step < TOTAL_STEPS - 1 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="h-11 flex-1 rounded-xl bg-[#f6d9ac] px-5 text-sm font-medium text-[#1b2a2f] transition hover:bg-[#f2cf97]"
                    >
                      Continue
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting || noCategories}
                      className="h-11 flex-1 rounded-xl bg-[#f6d9ac] px-5 text-sm font-medium text-[#1b2a2f] transition hover:bg-[#f2cf97] disabled:opacity-60"
                      title={
                        noCategories
                          ? "Categories are not set up yet"
                          : undefined
                      }
                    >
                      {submitting
                        ? "Sending..."
                        : confirmedUpdate
                          ? "Update my profile"
                          : "Send my profile"}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Existing dialogs */}
      <ConsentDialog
        open={consentOpen}
        submitting={submitting}
        onAgree={proceedWithSubmit}
        onCancel={() => setConsentOpen(false)}
      />

      <UpdateProfilePrompt
        open={updatePromptOpen}
        submitting={checkingEmail}
        onUpdate={handleConfirmUpdate}
        onDiscard={handleDiscardUpdate}
        onCancel={handleCancelUpdatePrompt}
      />

      {pendingPhoto && (
        <ImageCropDialog
          file={pendingPhoto}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      )}

      <style>{`
        .apply-step-scroll::-webkit-scrollbar { width: 6px; }
        .apply-step-scroll::-webkit-scrollbar-thumb {
          background: rgba(246,217,172,0.35);
          border-radius: 999px;
        }
        .apply-step-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(246,217,172,0.35) transparent;
        }
      `}</style>
    </div>
  );
}