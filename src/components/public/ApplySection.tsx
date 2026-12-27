import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { Link } from "react-router-dom";

import Reveal from "./Reveal";
import { endpoints } from "../../api/endpoints";
import { useCreate } from "../../hooks/useCreate";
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

const STEPS = ["Identity", "Sector", "Links & CV", "About you"] as const;

export default function ApplySection() {
  const { sectors, loading: taxonomyLoading } = useTaxonomy();

  /* ---------- Email-first entry ---------- */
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
  const [sector, setSector] = useState("");
  const [role, setRole] = useState("");
  const [link, setLink] = useState("");
  const [telegram, setTelegram] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [step, setStep] = useState(0);

  const {
    create,
    loading: submitting,
    error: serverError,
    status: submitStatus,
    reset: resetCreate,
  } = useCreate<TalentPoolResponse>();

  const sectorRoles = sectors.find((s) => s.name === sector)?.roles ?? [];
  const noSectors = !taxonomyLoading && sectors.length === 0;

  const MAX_CV_BYTES = 5 * 1024 * 1024;
  const ACCEPTED_CV_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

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

  const validateAndSetCv = (file: File | null) => {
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

  const handleCvChange = (e: ChangeEvent<HTMLInputElement>) => {
    validateAndSetCv(e.target.files?.[0] ?? null);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    validateAndSetCv(e.dataTransfer.files?.[0] ?? null);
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
    const input = document.getElementById("profile-photo") as HTMLInputElement | null;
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
    if (!sector) next.sector = "Choose a sector.";
    if (!role) next.role = "Choose the closest role.";
    if (link && !/^https?:\/\/.+/.test(link))
      next.link = "Include https:// at the start of the link.";
    setErrors((prev) => ({ ...prev, ...next }));
    return Object.keys(next).length === 0;
  };

  const validateStep = (): boolean => {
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
      if (!sector) next.sector = "Choose a sector.";
      if (!role) next.role = "Choose the closest role.";
    }
    if (step === 2) {
      if (link && !/^https?:\/\/.+/.test(link))
        next.link = "Include https:// at the start of the link.";
    }

    setErrors((prev) => ({ ...prev, ...next }));
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleBack = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setConsentOpen(true);
  };

  /* ---------- Payload builder ---------- */
  const buildPayload = (forUpdate = false): FormData => {
    const formData = new FormData();
    formData.append("full_name", fullName.trim());
    formData.append("email", email.trim());
    formData.append("sector", sector);
    formData.append("role", role);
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
      return;
    }

    // Safety net — profile created between check and submit
    if (submitStatus === 409 && !confirmedUpdate) {
      setConsentOpen(false);
      setUpdatePromptOpen(true);
    }
  };

  const handleUpdateProfile = async () => {
    const result = await create(
      endpoints.accounts.publicTalentPool,
      buildPayload(true),
    );

    if (result) {
      setUpdatePromptOpen(false);
      setSubmitted(true);
    }
  };

  const handleDiscard = () => {
    setUpdatePromptOpen(false);
    // Back to email step
    setEntryEmail("");
    setEmailStepOpen(true);
    setConfirmedUpdate(false);
    resetCreate();
  };

  const handleCancelPrompt = () => {
    setUpdatePromptOpen(false);
    // Back to email step — let them try another email
    setEmailStepOpen(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setProfilePhoto(null);
    setPendingPhoto(null);
    setStep(0);
    setEmailStepOpen(true);
    setEntryEmail("");
    setEmail("");
    setConfirmedUpdate(false);
    resetCreate();
  };

  const labelClass = "text-[12px] font-medium sm:text-[12.5px]";
  const errorClass =
    "min-h-[14px] text-[11.5px] text-[var(--public-error)] sm:min-h-[15px] sm:text-[12px]";

  const isLast = step === STEPS.length - 1;

  /* ============================================================
     EMAIL CHECK SUBMIT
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

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <section
      id="apply"
      className="relative overflow-hidden px-3 py-10 sm:px-8 sm:py-24"
      style={{
        background:
          "linear-gradient(180deg, var(--public-paper) 0%, rgba(31,74,68,0.05) 100%)",
      }}
    >
      {/* Soft background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(24,26,22,0.14) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage:
            "radial-gradient(ellipse at center, black 25%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 25%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px]">
        {/* Page title */}
        <Reveal>
          <div className="mb-6 text-center sm:mb-10">
            <p
              className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.24em] sm:mb-3 sm:text-[11px]"
              style={{ color: "var(--public-teal)" }}
            >
              Join the bench
            </p>
            <h2
              className="text-[clamp(22px,5vw,44px)] leading-[1.05]"
              style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
            >
              Ready to be on our radar?
            </h2>
            <p
              className="mx-auto mt-2 max-w-[48ch] text-[13px] leading-relaxed sm:mt-3 sm:text-[14.5px]"
              style={{ color: "rgba(24,26,22,0.65)" }}
            >
              Fill this in and we'll create your account automatically —
              we'll email your login details so you can track your
              application.
            </p>
          </div>
        </Reveal>

        {submitted ? (
          <SuccessCard email={email} onReset={handleReset} />
        ) : emailStepOpen ? (
          /* =====================================================
             EMAIL-ONLY STEP
             ===================================================== */
          <Reveal>
            <div
              className="mx-auto max-w-md rounded-2xl p-6 sm:rounded-3xl sm:p-10"
              style={{
                background: "var(--public-paper-raised)",
                boxShadow: "0 24px 70px -32px rgba(31,74,68,0.5)",
                border: "1px solid var(--public-line)",
              }}
            >
              <p
                className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--public-teal)" }}
              >
                Step 0 · Email
              </p>
              <h3
                className="mb-2 text-[20px] leading-tight sm:text-[24px]"
                style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
              >
                Let's start with your email.
              </h3>
              <p
                className="mb-6 max-w-[42ch] text-[13px] leading-relaxed"
                style={{ color: "rgba(24,26,22,0.65)" }}
              >
                We'll check if you already have a profile — if you do, you
                can update it. Otherwise we'll create a new one.
              </p>

              <form onSubmit={handleCheckEmail} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="entry-email"
                    className={labelClass}
                    style={{ color: "rgba(24,26,22,0.85)" }}
                  >
                    Email address
                  </label>
                  <input
                    id="entry-email"
                    type="email"
                    value={entryEmail}
                    onChange={(e) => setEntryEmail(e.target.value)}
                    autoComplete="email"
                    autoFocus
                    placeholder="you@example.com"
                    disabled={checkingEmail}
                    className="mt-2 w-full rounded-full border px-3.5 py-2.5 text-[13.5px] outline-none transition-all duration-200 placeholder:text-[rgba(24,26,22,0.35)] focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)] disabled:opacity-60 sm:px-4 sm:py-3 sm:text-[14px]"
                    style={{
                      background: "var(--public-paper)",
                      color: "var(--public-ink)",
                      borderColor: entryError
                        ? "var(--public-error)"
                        : "rgba(24,26,22,0.2)",
                    }}
                  />
                  <div className={errorClass}>{entryError}</div>
                </div>

                <button
                  type="submit"
                  disabled={checkingEmail}
                  className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-2.5 text-[13.5px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:px-8 sm:py-3 sm:text-[14px]"
                  style={{
                    background: "var(--public-teal)",
                    boxShadow: "0 12px 28px -12px rgba(31,74,68,0.6)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <span className="relative inline-flex items-center gap-2">
                    {checkingEmail ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Checking…
                      </>
                    ) : (
                      <>
                        Continue
                        <span
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </>
                    )}
                  </span>
                </button>
              </form>
            </div>
          </Reveal>
        ) : (
          /* SPLIT CARD — 4-step form */
          <Reveal>
            <div
              className="grid overflow-hidden rounded-2xl sm:rounded-3xl md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
              style={{
                background: "var(--public-paper-raised)",
                boxShadow: "0 24px 70px -32px rgba(31,74,68,0.5)",
                border: "1px solid var(--public-line)",
              }}
            >
              {/* LEFT — form wizard */}
              <div className="relative p-4 sm:p-8 md:p-10">
                <h3
                  className="text-[18px] leading-tight sm:text-[22px]"
                  style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
                >
                  {confirmedUpdate
                    ? "Update your profile"
                    : "Send us your profile"}
                </h3>
                <p
                  className="mt-1.5 max-w-[52ch] text-[12.5px] leading-relaxed sm:mt-2 sm:text-[13.5px]"
                  style={{ color: "rgba(24,26,22,0.6)" }}
                >
                  {confirmedUpdate
                    ? "We'll update your existing profile with the new information below."
                    : "Do you have a role in mind, or just want to be considered when something opens? Feel free to tell us — we're here."}
                </p>

                {/* Step progress */}
                <div className="mt-5 sm:mt-7">
                  <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.16em] sm:text-[11px]">
                    {STEPS.map((label, i) => (
                      <span
                        key={label}
                        style={{
                          color:
                            i === step
                              ? "var(--public-teal)"
                              : i < step
                                ? "rgba(24,26,22,0.75)"
                                : "rgba(24,26,22,0.35)",
                        }}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                  <div
                    className="mt-2 h-1 w-full overflow-hidden rounded-full"
                    style={{ background: "rgba(24,26,22,0.1)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${((step + 1) / STEPS.length) * 100}%`,
                        background: "var(--public-teal)",
                      }}
                    />
                  </div>
                </div>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-5 sm:mt-8"
                >
                  {/* ---------- STEP 0 — Identity ---------- */}
                  {step === 0 && (
                    <div className="space-y-3.5 sm:space-y-5">
                      <PillField
                        label="Full name"
                        id="fullName"
                        value={fullName}
                        onChange={setFullName}
                        error={errors.fullName}
                        autoComplete="name"
                        placeholder="Enter your full name"
                      />

                      {/* Email — locked from step 0 */}
                      <div className="flex flex-col gap-1.5 sm:gap-2">
                        <label
                          htmlFor="email"
                          className={labelClass}
                          style={{ color: "rgba(24,26,22,0.85)" }}
                        >
                          Email address{" "}
                          <span
                            className="font-normal"
                            style={{ color: "rgba(24,26,22,0.45)" }}
                          >
                            (locked from step 0)
                          </span>
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={email}
                          readOnly
                          className="w-full cursor-not-allowed rounded-full border px-3.5 py-2.5 text-[13.5px] opacity-70 outline-none sm:px-4 sm:py-3 sm:text-[14px]"
                          style={{
                            background: "var(--public-paper)",
                            color: "var(--public-ink)",
                            borderColor: "rgba(24,26,22,0.2)",
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* ---------- STEP 1 — Sector / Role ---------- */}
                  {step === 1 && (
                    <div className="space-y-3.5 sm:space-y-5">
                      {noSectors && (
                        <div
                          className="rounded-xl border p-3 text-[12.5px] sm:text-[13px]"
                          style={{
                            background: "rgba(180,83,9,0.06)",
                            borderColor: "rgba(180,83,9,0.35)",
                            color: "rgb(146,64,14)",
                          }}
                        >
                          Sectors aren't available yet. Please try again later,
                          or contact us directly to apply.
                        </div>
                      )}

                      <div className="flex flex-col gap-1.5 sm:gap-2">
                        <label
                          htmlFor="sector"
                          className={labelClass}
                          style={{ color: "rgba(24,26,22,0.85)" }}
                        >
                          Sector
                        </label>
                        <select
                          id="sector"
                          value={sector}
                          onChange={(e) => {
                            setSector(e.target.value);
                            setRole("");
                          }}
                          disabled={taxonomyLoading || noSectors}
                          className="w-full rounded-full border px-3.5 py-2.5 text-[13.5px] outline-none transition-all duration-200 focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)] sm:px-4 sm:py-3 sm:text-[14px]"
                          style={{
                            background: "var(--public-paper)",
                            color: "var(--public-ink)",
                            borderColor: errors.sector
                              ? "var(--public-error)"
                              : "rgba(24,26,22,0.2)",
                            opacity: taxonomyLoading || noSectors ? 0.6 : 1,
                          }}
                        >
                          <option value="">
                            {taxonomyLoading
                              ? "Loading sectors…"
                              : noSectors
                                ? "No sectors available"
                                : "Select a sector"}
                          </option>
                          {sectors.map((s) => (
                            <option key={s.name} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <div className={errorClass}>
                          {errors.sector ?? ""}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 sm:gap-2">
                        <label
                          htmlFor="role"
                          className={labelClass}
                          style={{ color: "rgba(24,26,22,0.85)" }}
                        >
                          Closest role
                        </label>
                        <select
                          id="role"
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          disabled={!sector}
                          className="w-full rounded-full border px-3.5 py-2.5 text-[13.5px] outline-none transition-all duration-200 focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)] sm:px-4 sm:py-3 sm:text-[14px]"
                          style={{
                            background: "var(--public-paper)",
                            color: "var(--public-ink)",
                            borderColor: errors.role
                              ? "var(--public-error)"
                              : "rgba(24,26,22,0.2)",
                            opacity: sector ? 1 : 0.5,
                          }}
                        >
                          {!sector ? (
                            <option value="">Select a sector first</option>
                          ) : (
                            <>
                              <option value="">
                                {sectorRoles.length === 0
                                  ? "No roles listed for this sector yet"
                                  : "Select the closest role"}
                              </option>
                              {sectorRoles.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                              <option value="Other">
                                Other / not listed
                              </option>
                            </>
                          )}
                        </select>
                        <div className={errorClass}>{errors.role ?? ""}</div>
                      </div>
                    </div>
                  )}

                  {/* ---------- STEP 2 — Links & CV ---------- */}
                  {step === 2 && (
                    <div className="space-y-3.5 sm:space-y-5">
                      <PillField
                        label="LinkedIn or portfolio link"
                        id="link"
                        type="url"
                        value={link}
                        onChange={setLink}
                        error={errors.link}
                        autoComplete="url"
                        placeholder="https://"
                        optional
                      />

                      <PillField
                        label="Telegram"
                        id="telegram"
                        value={telegram}
                        onChange={setTelegram}
                        placeholder="@username"
                        optional
                      />

                      <div className="flex flex-col gap-1.5 sm:gap-2">
                        <label
                          className={labelClass}
                          style={{ color: "rgba(24,26,22,0.85)" }}
                        >
                          Upload your CV{" "}
                          <span
                            className="font-normal"
                            style={{ color: "rgba(24,26,22,0.45)" }}
                          >
                            (optional — PDF, DOC, DOCX, max 5 MB)
                          </span>
                        </label>

                        <label
                          htmlFor="cv"
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOver(true);
                          }}
                          onDragLeave={() => setDragOver(false)}
                          onDrop={handleDrop}
                          className="flex cursor-pointer items-center gap-2.5 rounded-xl border-2 border-dashed px-3 py-2.5 transition-all duration-200 sm:gap-3 sm:rounded-2xl sm:px-4 sm:py-3"
                          style={{
                            borderColor: dragOver
                              ? "var(--public-teal)"
                              : errors.cv
                                ? "var(--public-error)"
                                : "rgba(24,26,22,0.2)",
                            background: dragOver
                              ? "rgba(31,74,68,0.06)"
                              : "var(--public-paper)",
                          }}
                        >
                          <input
                            id="cv"
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleCvChange}
                            className="sr-only"
                          />
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9"
                            style={{
                              background: cvFile
                                ? "var(--public-teal)"
                                : "rgba(24,26,22,0.06)",
                              color: cvFile
                                ? "var(--public-paper)"
                                : "rgba(24,26,22,0.5)",
                            }}
                          >
                            {cvFile ? (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            ) : (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                              >
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                              </svg>
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p
                              className="truncate text-[12.5px] font-medium sm:text-[13.5px]"
                              style={{ color: "rgba(24,26,22,0.85)" }}
                            >
                              {cvFile
                                ? cvFile.name
                                : "Click to upload or drag and drop"}
                            </p>
                            <p
                              className="mt-0.5 text-[10.5px] sm:text-[11.5px]"
                              style={{ color: "rgba(24,26,22,0.5)" }}
                            >
                              {cvFile
                                ? `${(cvFile.size / 1024).toFixed(0)} KB — click to replace`
                                : "PDF, DOC, or DOCX · max 5 MB"}
                            </p>
                          </div>

                          {cvFile && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setCvFile(null);
                              }}
                              className="shrink-0 text-[11.5px] underline underline-offset-2 sm:text-[12px]"
                              style={{ color: "rgba(24,26,22,0.6)" }}
                            >
                              Remove
                            </button>
                          )}
                        </label>

                        <div className={errorClass}>{errors.cv ?? ""}</div>
                      </div>
                    </div>
                  )}

                  {/* ---------- STEP 3 — About you ---------- */}
                  {step === 3 && (
                    <div className="space-y-3.5 sm:space-y-5">
                      <div className="flex flex-col gap-1.5 sm:gap-2">
                        <label
                          htmlFor="message"
                          className={labelClass}
                          style={{ color: "rgba(24,26,22,0.85)" }}
                        >
                          Message{" "}
                          <span
                            className="font-normal"
                            style={{ color: "rgba(24,26,22,0.45)" }}
                          >
                            (optional)
                          </span>
                        </label>
                        <textarea
                          id="message"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Current role, notice period, what you're looking for next..."
                          className="w-full rounded-xl border px-3.5 py-2.5 text-[13.5px] outline-none transition-all duration-200 focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)] sm:rounded-2xl sm:px-4 sm:py-3 sm:text-[14px]"
                          style={{
                            background: "var(--public-paper)",
                            color: "var(--public-ink)",
                            borderColor: "rgba(24,26,22,0.2)",
                            resize: "vertical",
                            minHeight: 90,
                          }}
                        />
                      </div>

                      {/* Profile photo */}
                      <div
                        className="flex items-center gap-3 rounded-xl border p-2.5 sm:gap-4 sm:rounded-2xl sm:p-3"
                        style={{
                          background: "var(--public-paper)",
                          borderColor: "rgba(24,26,22,0.12)",
                        }}
                      >
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border sm:h-14 sm:w-14"
                          style={{
                            borderColor: "rgba(24,26,22,0.15)",
                            background: "rgba(24,26,22,0.06)",
                          }}
                        >
                          {profilePhotoPreview ? (
                            <img
                              src={profilePhotoPreview}
                              alt="Profile preview"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span
                              className="text-base font-semibold sm:text-lg"
                              style={{ color: "rgba(24,26,22,0.4)" }}
                            >
                              {fullName.trim()
                                ? fullName.trim().charAt(0).toUpperCase()
                                : "?"}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className="text-[12.5px] font-medium sm:text-[13px]"
                            style={{ color: "rgba(24,26,22,0.85)" }}
                          >
                            Profile photo{" "}
                            <span
                              className="font-normal"
                              style={{ color: "rgba(24,26,22,0.45)" }}
                            >
                              (optional)
                            </span>
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <label
                              htmlFor="profile-photo"
                              className="cursor-pointer text-[12px] font-medium underline underline-offset-2 sm:text-[12.5px]"
                              style={{ color: "var(--public-teal)" }}
                            >
                              {profilePhoto ? "Change" : "Upload"}
                            </label>
                            {profilePhoto && (
                              <button
                                type="button"
                                onClick={removeProfilePhoto}
                                className="text-[12px] underline underline-offset-2 sm:text-[12.5px]"
                                style={{ color: "rgba(24,26,22,0.5)" }}
                              >
                                Remove
                              </button>
                            )}
                            <input
                              id="profile-photo"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleProfilePhotoChange}
                              className="sr-only"
                            />
                          </div>
                          <div className="min-h-[14px] text-[11px] text-[var(--public-error)] sm:min-h-[15px] sm:text-[11.5px]">
                            {errors.profilePhoto ?? ""}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Server error — hide raw message when 409 */}
                  {serverError && submitStatus !== 409 && (
                    <div
                      className="mt-4 rounded-xl border p-3 text-[12.5px] sm:mt-5 sm:text-[13px]"
                      style={{
                        background: "rgba(220,38,38,0.06)",
                        borderColor: "rgba(220,38,38,0.35)",
                        color: "rgb(185,28,28)",
                      }}
                    >
                      {serverError}
                    </div>
                  )}

                  {/* Nav buttons */}
                  <div className="mt-5 flex items-center gap-2.5 sm:mt-7 sm:gap-3">
                    {step > 0 && (
                      <button
                        type="button"
                        onClick={handleBack}
                        disabled={submitting}
                        className="rounded-full border px-5 py-2.5 text-[13px] font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 sm:px-6 sm:py-3 sm:text-[13.5px]"
                        style={{
                          borderColor: "rgba(24,26,22,0.2)",
                          color: "rgba(24,26,22,0.8)",
                          background: "var(--public-paper)",
                        }}
                      >
                        Back
                      </button>
                    )}

                    {!isLast ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="group relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-2.5 text-[13.5px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 sm:px-8 sm:py-3 sm:text-[14px]"
                        style={{
                          background: "var(--public-teal)",
                          boxShadow: "0 12px 28px -12px rgba(31,74,68,0.6)",
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                        />
                        <span className="relative inline-flex items-center gap-2">
                          Next
                          <span
                            aria-hidden="true"
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          >
                            →
                          </span>
                        </span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting || noSectors}
                        className="group relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-2.5 text-[13.5px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:px-8 sm:py-3 sm:text-[14px]"
                        style={{
                          background: "var(--public-teal)",
                          boxShadow: "0 12px 28px -12px rgba(31,74,68,0.6)",
                        }}
                        title={
                          noSectors ? "Sectors are not set up yet" : undefined
                        }
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                        />
                        <span className="relative inline-flex items-center gap-2">
                          {submitting ? (
                            <>
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                              Sending…
                            </>
                          ) : (
                            <>
                              {confirmedUpdate
                                ? "Update my profile"
                                : "Send my profile"}
                              <span
                                aria-hidden="true"
                                className="transition-transform duration-300 group-hover:translate-x-1"
                              >
                                →
                              </span>
                            </>
                          )}
                        </span>
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* RIGHT — info panel */}
              <aside
                className="relative overflow-hidden p-4 sm:p-8 md:p-10"
                style={{
                  background: "var(--public-ink)",
                  color: "var(--public-paper)",
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse 60% 50% at 80% 0%, rgba(31,74,68,0.5), transparent 65%), radial-gradient(ellipse 50% 40% at 10% 100%, rgba(217,169,78,0.12), transparent 70%)",
                  }}
                />

                <div className="relative flex h-full flex-col">
                  <h3
                    className="text-[17px] leading-tight sm:text-[20px]"
                    style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
                  >
                    Hi! We are always here
                    <br />
                    to help you.
                  </h3>

                  <p
                    className="mt-1.5 text-[12px] leading-relaxed sm:mt-2 sm:text-[13px]"
                    style={{ color: "rgba(246,243,236,0.65)" }}
                  >
                    Questions about vetting, timelines, or whether your profile
                    is a fit? Reach out — the Our team reads every message.
                  </p>

                  <div className="mt-4 space-y-2 sm:mt-8 sm:space-y-3">
                    <InfoChip
                      icon={
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4"
                        >
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                      }
                      label="Hotline"
                      value="+251 90 000 0000"
                      href="tel:+251900000000"
                    />

                    <InfoChip
                      icon={
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4"
                        >
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                      }
                      label="SMS / WhatsApp"
                      value="+251 90 000 0000"
                      href="https://wa.me/251900000000"
                    />

                    <InfoChip
                      icon={
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4"
                        >
                          <rect x="2" y="4" width="20" height="16" rx="2" />
                          <path d="m22 7-10 6L2 7" />
                        </svg>
                      }
                      label="Email"
                      value="talent@vethabesha.com"
                      href="mailto:talent@vethabesha.com"
                    />
                  </div>

                  <div
                    className="mt-4 border-t pt-4 sm:mt-8 sm:pt-6"
                    style={{ borderColor: "rgba(246,243,236,0.12)" }}
                  >
                    <p
                      className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] sm:mb-3 sm:text-[11px]"
                      style={{ color: "rgba(246,243,236,0.5)" }}
                    >
                      Connect with us
                    </p>
                    <div className="flex items-center gap-2">
                      {["facebook", "instagram", "tiktok", "twitter"].map(
                        (net) => (
                          <a
                            key={net}
                            href="#"
                            aria-label={net}
                            className="flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--public-gold)] hover:text-[var(--public-ink)] sm:h-9 sm:w-9"
                            style={{
                              background: "rgba(246,243,236,0.08)",
                              color: "rgba(246,243,236,0.75)",
                            }}
                          >
                            <SocialIcon name={net} />
                          </a>
                        ),
                      )}
                    </div>
                  </div>

                  <p
                    className="mt-auto pt-4 text-[10.5px] sm:pt-8 sm:text-[11px]"
                    style={{ color: "rgba(246,243,236,0.45)" }}
                  >
                    Responses within 48 hours. Your details stay confidential.
                  </p>
                </div>
              </aside>
            </div>
          </Reveal>
        )}
      </div>

      <ConsentDialog
        open={consentOpen}
        submitting={submitting}
        onAgree={proceedWithSubmit}
        onCancel={() => setConsentOpen(false)}
      />

      <UpdateProfilePrompt
        open={updatePromptOpen}
        submitting={checkingEmail || submitting}
        onUpdate={
          // If the prompt is triggered from the email check (emailStepOpen is true),
          // confirm we're updating. If from the 409 safety net, call handleUpdateProfile.
          emailStepOpen ? handleConfirmUpdate : handleUpdateProfile
        }
        onDiscard={handleDiscard}
        onCancel={handleCancelPrompt}
      />

      {pendingPhoto && (
        <ImageCropDialog
          file={pendingPhoto}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      )}
    </section>
  );
}

/* PillField — unchanged */
function PillField({
  label,
  id,
  type = "text",
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
  optional,
}: {
  label: string;
  id: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5 sm:gap-2">
      <label
        htmlFor={id}
        className="text-[12px] font-medium sm:text-[12.5px]"
        style={{ color: "rgba(24,26,22,0.85)" }}
      >
        {label}
        {optional && (
          <span
            className="ml-1 font-normal"
            style={{ color: "rgba(24,26,22,0.45)" }}
          >
            (optional)
          </span>
        )}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="w-full rounded-full border px-3.5 py-2.5 text-[13.5px] outline-none transition-all duration-200 placeholder:text-[rgba(24,26,22,0.35)] focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)] sm:px-4 sm:py-3 sm:text-[14px]"
        style={{
          background: "var(--public-paper)",
          color: "var(--public-ink)",
          borderColor: error ? "var(--public-error)" : "rgba(24,26,22,0.2)",
        }}
      />
      <div className="min-h-[14px] text-[11.5px] text-[var(--public-error)] sm:min-h-[15px] sm:text-[12px]">
        {error ?? ""}
      </div>
    </div>
  );
}

/* InfoChip — unchanged */
function InfoChip({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      className="group flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all duration-200 hover:-translate-y-0.5 sm:gap-3 sm:px-3.5 sm:py-3"
      style={{
        background: "rgba(246,243,236,0.06)",
        border: "1px solid rgba(246,243,236,0.1)",
      }}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9"
        style={{
          background: "rgba(246,243,236,0.1)",
          color: "rgba(246,243,236,0.9)",
        }}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p
          className="text-[10px] font-medium uppercase tracking-[0.14em] sm:text-[10.5px]"
          style={{ color: "rgba(246,243,236,0.55)" }}
        >
          {label}
        </p>
        <p
          className="text-[12.5px] font-medium transition-colors duration-200 group-hover:text-[var(--public-gold)] sm:text-[13px]"
          style={{ color: "rgba(246,243,236,0.9)" }}
        >
          {value}
        </p>
      </div>
    </a>
  );
}

/* SocialIcon — unchanged */
function SocialIcon({ name }: { name: string }) {
  const common = "h-4 w-4";
  switch (name) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={common}>
          <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z" />
        </svg>
      );
    case "instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={common}
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={common}>
          <path d="M20 8.5a6.5 6.5 0 0 1-4-1.4V15a5.5 5.5 0 1 1-5.5-5.5c.4 0 .8 0 1.2.1v3a2.5 2.5 0 1 0 2.8 2.4V2h3a4 4 0 0 0 4 4v2.5z" />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={common}>
          <path d="M18.9 2H22l-7.6 8.7L23 22h-7l-5.5-7.2L4.2 22H1l8.1-9.3L1 2h7.2l5 6.6L18.9 2zm-1.2 18h1.7L7.4 3.8H5.6L17.7 20z" />
        </svg>
      );
    default:
      return null;
  }
}

/* SuccessCard — unchanged */
function SuccessCard({
  email,
  onReset,
}: {
  email: string;
  onReset: () => void;
}) {
  return (
    <div
      className="relative mx-auto max-w-xl overflow-hidden rounded-3xl px-6 py-8 text-center sm:px-8 sm:py-10"
      style={{
        background: "var(--public-teal)",
        color: "var(--public-paper)",
        animation: "successIn 700ms cubic-bezier(.22,1,.36,1) both",
        boxShadow: "0 24px 70px -32px rgba(31,74,68,0.6)",
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-8 top-8 h-3 w-3 rounded-full"
        style={{
          background: "var(--public-gold)",
          animation: "confettiBurst 1.4s ease-out 200ms both",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-20 top-14 h-2 w-2 rounded-full"
        style={{
          background: "var(--public-gold)",
          animation: "confettiBurst 1.4s ease-out 400ms both",
        }}
      />

      <span
        className="mx-auto flex h-12 w-12 items-center justify-center rounded-full sm:h-14 sm:w-14"
        style={{
          background: "rgba(246,243,236,0.15)",
          animation: "checkPop 500ms cubic-bezier(.34,1.56,.64,1) 200ms both",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6 sm:h-7 sm:w-7"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>

      <h3
        className="mt-5 text-[20px] sm:mt-6 sm:text-[24px]"
        style={{ fontFamily: "'Fraunces', serif" }}
      >
        You're on our radar.
      </h3>
      <p
        className="mx-auto mt-2.5 max-w-[44ch] text-[13px] leading-relaxed sm:mt-3 sm:text-[14px]"
        style={{ color: "rgba(246,243,236,0.85)" }}
      >
        Your details were saved and we've emailed your login credentials to{" "}
        <strong>{email}</strong>. You can now log in to track your
        application and update your profile.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6">
        <Link
          to="/login"
          className="rounded-full px-5 py-2.5 text-[13px] font-semibold transition-transform hover:-translate-y-0.5 sm:text-[13.5px]"
          style={{
            background: "var(--public-paper)",
            color: "var(--public-teal)",
          }}
        >
          Log in →
        </Link>
        <button
          type="button"
          onClick={onReset}
          className="text-[13px] underline underline-offset-4 sm:text-[13.5px]"
          style={{ color: "rgba(246,243,236,0.85)" }}
        >
          Submit another
        </button>
      </div>

      <style>{`
        @keyframes successIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes checkPop {
          0%   { opacity: 0; transform: scale(0.5); }
          60%  { opacity: 1; transform: scale(1.2); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes confettiBurst {
          0%   { opacity: 0; transform: translate(0, 0) scale(0.6); }
          40%  { opacity: 1; transform: translate(-20px, -30px) scale(1.2); }
          100% { opacity: 0; transform: translate(-30px, -50px) scale(0.4); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </div>
  );
}