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

interface TalentPoolResponse {
  detail: string;
  created: boolean;
}

export default function ApplySection() {
  const { sectors, loading: taxonomyLoading } = useTaxonomy();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [sector, setSector] = useState("");
  const [role, setRole] = useState("");
  const [link, setLink] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const {
    create,
    loading: submitting,
    error: serverError,
    reset: resetCreate,
  } = useCreate<TalentPoolResponse>();

  const sectorRoles =
    sectors.find((s) => s.name === sector)?.roles ?? [];

  const noSectors = !taxonomyLoading && sectors.length === 0;

  const MAX_CV_BYTES = 5 * 1024 * 1024;
  const ACCEPTED_CV_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

  /* ---------- Progress calculation ---------- */
  const requiredFilled = [fullName, email, sector, role].filter(
    (v) => v.trim() !== "",
  ).length;
  const requiredTotal = 4;
  const progress = Math.round((requiredFilled / requiredTotal) * 100);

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

  const handleCvChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    validateAndSetCv(file);
  };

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

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    validateAndSetCv(file);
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setConsentOpen(true);
  };

  const proceedWithSubmit = async () => {
    const formData = new FormData();
    formData.append("full_name", fullName.trim());
    formData.append("email", email.trim());
    formData.append("sector", sector);
    formData.append("role", role);
    if (link) formData.append("link", link.trim());
    if (message) formData.append("message", message.trim());
    if (profilePhoto) formData.append("profile_photo", profilePhoto);
    if (cvFile) formData.append("cv", cvFile);

    const result = await create(endpoints.accounts.publicTalentPool, formData);
    if (result) {
      setConsentOpen(false);
      setSubmitted(true);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setProfilePhoto(null);
    setPendingPhoto(null);
    resetCreate();
  };

  const inputStyle: React.CSSProperties = {
    background: "var(--public-paper)",
    color: "var(--public-ink)",
    borderColor: "rgba(24,26,22,0.2)",
  };

  return (
    <section
      id="apply"
      className="relative overflow-hidden px-4 py-16 sm:px-8 sm:py-24"
    >
      {/* Soft halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 0%, rgba(31,74,68,0.06), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-[1120px]">
        {/* ============ Hero heading ============ */}
        <Reveal className="mb-10 sm:mb-14">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="max-w-[20ch] text-[clamp(28px,6vw,48px)] leading-[1.05]"
                style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
              >
                Ready to be on our radar?
              </h2>
              <p
                className="mt-3 max-w-[48ch] text-[15px] leading-relaxed sm:text-[16px]"
                style={{ color: "rgba(24,26,22,0.72)" }}
              >
                Fill this in and we'll create your account automatically —
                we'll email your login details so you can track your
                application.
              </p>
            </div>

            {/* Already have an account? */}
            <Link
              to="/login"
              className="shrink-0 text-[13.5px] font-medium underline-offset-4 transition-colors hover:underline"
              style={{ color: "var(--public-teal)" }}
            >
              Already registered? Log in →
            </Link>
          </div>
        </Reveal>

        {submitted ? (
          <SuccessCard email={email} onReset={handleReset} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
            {/* ============ LEFT: form ============ */}
            <Reveal>
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* ---------- Progress bar ---------- */}
                <div>
                  <div className="mb-2 flex items-center justify-between text-[12px]">
                    <span
                      className="font-medium uppercase tracking-[0.12em]"
                      style={{ color: "rgba(24,26,22,0.5)" }}
                    >
                      Your progress
                    </span>
                    <span
                      className="font-semibold tabular-nums"
                      style={{ color: "var(--public-teal)" }}
                    >
                      {progress}%
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ background: "rgba(24,26,22,0.08)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        background: "var(--public-teal)",
                        width: `${progress}%`,
                      }}
                    />
                  </div>
                </div>

                {/* ============ Section 1: Identity ============ */}
                <FormSection
                  num="1"
                  title="Who are you?"
                  subtitle="We'll use this to create your profile."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Full name"
                      id="fullName"
                      value={fullName}
                      onChange={setFullName}
                      error={errors.fullName}
                      autoComplete="name"
                      inputStyle={inputStyle}
                    />
                    <Field
                      label="Email address"
                      id="email"
                      type="email"
                      value={email}
                      onChange={setEmail}
                      error={errors.email}
                      autoComplete="email"
                      inputStyle={inputStyle}
                    />
                  </div>

                  {/* ---------- Profile photo ---------- */}
                  <div className="flex flex-col gap-2">
                    <label
                      className="text-[13px] font-medium"
                      style={{ color: "rgba(24,26,22,0.85)" }}
                    >
                      Profile photo{" "}
                      <span
                        className="font-normal"
                        style={{ color: "rgba(24,26,22,0.45)" }}
                      >
                        (optional — JPG, PNG, WEBP, max 5 MB)
                      </span>
                    </label>

                    <div
                      className="flex flex-wrap items-center gap-4 rounded-xl border p-4"
                      style={{
                        background: "var(--public-paper)",
                        borderColor: errors.profilePhoto
                          ? "var(--public-error)"
                          : "rgba(24,26,22,0.2)",
                      }}
                    >
                      <div
                        className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border"
                        style={{
                          borderColor: "rgba(24,26,22,0.2)",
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
                            className="text-2xl font-semibold"
                            style={{ color: "rgba(24,26,22,0.4)" }}
                          >
                            {fullName.trim()
                              ? fullName.trim().charAt(0).toUpperCase()
                              : "?"}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            htmlFor="profile-photo"
                            className="cursor-pointer rounded-lg px-4 py-2 text-[13px] font-medium transition-all hover:-translate-y-0.5"
                            style={{
                              background: "var(--public-teal)",
                              color: "var(--public-paper)",
                            }}
                          >
                            {profilePhoto ? "Change photo" : "Upload photo"}
                          </label>

                          {profilePhoto && (
                            <button
                              type="button"
                              onClick={removeProfilePhoto}
                              className="rounded-lg border px-4 py-2 text-[13px] font-medium"
                              style={{
                                borderColor: "rgba(24,26,22,0.2)",
                                color: "rgba(24,26,22,0.75)",
                                background: "var(--public-paper)",
                              }}
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <input
                          id="profile-photo"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleProfilePhotoChange}
                          className="sr-only"
                        />

                        <p
                          className="text-[12px]"
                          style={{ color: "rgba(24,26,22,0.55)" }}
                        >
                          {profilePhoto
                            ? `${profilePhoto.name} (${(
                                profilePhoto.size / 1024
                              ).toFixed(0)} KB — cropped)`
                            : "You'll crop it to a square; compressed automatically."}
                        </p>
                      </div>
                    </div>

                    <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
                      {errors.profilePhoto ?? ""}
                    </div>
                  </div>
                </FormSection>

                {/* ============ Section 2: Professional ============ */}
                <FormSection
                  num="2"
                  title="What do you do?"
                  subtitle="We match you to roles in your sector."
                >
                  {noSectors && (
                    <div
                      className="rounded-lg border p-3 text-[13px]"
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

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="sector"
                        className="text-[13px] font-medium"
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
                        className="w-full rounded-lg border px-3.5 py-3 text-[15px] outline-none transition focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]"
                        style={{
                          ...inputStyle,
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
                      <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
                        {errors.sector ?? ""}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="role"
                        className="text-[13px] font-medium"
                        style={{ color: "rgba(24,26,22,0.85)" }}
                      >
                        Closest role
                      </label>
                      <select
                        id="role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        disabled={!sector}
                        className="w-full rounded-lg border px-3.5 py-3 text-[15px] outline-none transition focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]"
                        style={{
                          ...inputStyle,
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
                            <option value="Other">Other / not listed</option>
                          </>
                        )}
                      </select>
                      <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
                        {errors.role ?? ""}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="link"
                      className="text-[13px] font-medium"
                      style={{ color: "rgba(24,26,22,0.85)" }}
                    >
                      LinkedIn or portfolio link{" "}
                      <span
                        className="font-normal"
                        style={{ color: "rgba(24,26,22,0.45)" }}
                      >
                        (optional)
                      </span>
                    </label>
                    <input
                      id="link"
                      type="url"
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      placeholder="https://"
                      autoComplete="url"
                      className="w-full rounded-lg border px-3.5 py-3 text-[15px] outline-none transition focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]"
                      style={{
                        ...inputStyle,
                        borderColor: errors.link
                          ? "var(--public-error)"
                          : inputStyle.borderColor,
                      }}
                    />
                    <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
                      {errors.link ?? ""}
                    </div>
                  </div>
                </FormSection>

                {/* ============ Section 3: Extras ============ */}
                <FormSection
                  num="3"
                  title="Want to share more?"
                  subtitle="Optional — helps us get to know you better."
                >
                  {/* ---------- CV upload with drag-drop ---------- */}
                  <div className="flex flex-col gap-2">
                    <label
                      className="text-[13px] font-medium"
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
                      className={`
                        flex cursor-pointer flex-col items-center justify-center
                        gap-2 rounded-xl border-2 border-dashed p-6
                        text-center transition-all duration-200
                      `}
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

                      {cvFile ? (
                        <>
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-full"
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
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                          <p
                            className="text-[14px] font-medium"
                            style={{ color: "var(--public-ink)" }}
                          >
                            {cvFile.name}
                          </p>
                          <p
                            className="text-[12px]"
                            style={{ color: "rgba(24,26,22,0.55)" }}
                          >
                            {(cvFile.size / 1024).toFixed(0)} KB — click to
                            replace
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setCvFile(null);
                            }}
                            className="mt-1 text-[12.5px] underline"
                            style={{ color: "rgba(24,26,22,0.65)" }}
                          >
                            Remove file
                          </button>
                        </>
                      ) : (
                        <>
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-full"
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
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-5 w-5"
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="17 8 12 3 7 8" />
                              <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                          </div>
                          <p
                            className="text-[14px] font-medium"
                            style={{ color: "rgba(24,26,22,0.85)" }}
                          >
                            Click to upload or drag and drop
                          </p>
                          <p
                            className="text-[12px]"
                            style={{ color: "rgba(24,26,22,0.5)" }}
                          >
                            PDF, DOC, or DOCX · max 5 MB
                          </p>
                        </>
                      )}
                    </label>

                    <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
                      {errors.cv ?? ""}
                    </div>
                  </div>

                  {/* ---------- Message ---------- */}
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="message"
                      className="text-[13px] font-medium"
                      style={{ color: "rgba(24,26,22,0.85)" }}
                    >
                      Anything you'd like us to know{" "}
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
                      className="w-full rounded-lg border px-3.5 py-3 text-[15px] outline-none transition focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]"
                      style={{
                        ...inputStyle,
                        resize: "vertical",
                        minHeight: 100,
                      }}
                    />
                  </div>
                </FormSection>

                {/* ---------- Server error ---------- */}
                {serverError && (
                  <div
                    className="rounded-lg border p-3 text-[13px]"
                    style={{
                      background: "rgba(220,38,38,0.06)",
                      borderColor: "rgba(220,38,38,0.35)",
                      color: "rgb(185,28,28)",
                    }}
                  >
                    {serverError}
                  </div>
                )}

                {/* ---------- Footer with submit ---------- */}
                <div className="flex flex-col gap-4 pt-2 md:flex-row md:items-center md:justify-between">
                  <div
                    className="max-w-[40ch] text-[12.5px]"
                    style={{ color: "rgba(24,26,22,0.55)" }}
                  >
                    We'll only use this to consider you for future roles in
                    your sector — see the privacy note above.
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || noSectors}
                    className="
                      group relative w-full overflow-hidden rounded-lg px-7 py-3.5
                      text-[15px] font-medium
                      transition-all duration-300
                      hover:-translate-y-0.5 active:translate-y-0
                      disabled:cursor-not-allowed disabled:opacity-60
                      md:w-auto
                    "
                    style={{
                      background: "var(--public-teal)",
                      color: "var(--public-paper)",
                      boxShadow: "0 10px 26px -14px rgba(31,74,68,0.6)",
                    }}
                    title={
                      noSectors ? "Sectors are not set up yet" : undefined
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="
                        pointer-events-none absolute inset-0 -translate-x-full
                        bg-gradient-to-r from-transparent via-white/20 to-transparent
                        transition-transform duration-700
                        group-hover:translate-x-full
                      "
                    />
                    <span className="relative inline-flex items-center gap-2">
                      {submitting ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Sending…
                        </>
                      ) : (
                        <>
                          Send my profile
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
                </div>
              </form>
            </Reveal>

            {/* ============ RIGHT: sidebar ============ */}
            <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
              <Reveal>
                <BenefitCard />
              </Reveal>
              <Reveal>
                <TrustCard />
              </Reveal>
            </aside>
          </div>
        )}
      </div>

      <ConsentDialog
        open={consentOpen}
        submitting={submitting}
        onAgree={proceedWithSubmit}
        onCancel={() => setConsentOpen(false)}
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

/* ============================================================
   Form section wrapper — numbered, titled, with divider
   ============================================================ */
function FormSection({
  num,
  title,
  subtitle,
  children,
}: {
  num: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-2xl border p-5 sm:p-6"
      style={{
        borderColor: "var(--public-line)",
        background: "var(--public-paper-raised)",
      }}
    >
      <div className="mb-4 flex items-start gap-3">
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums"
          style={{
            background: "var(--public-teal)",
            color: "var(--public-paper)",
            fontFamily: "'Fraunces', serif",
          }}
        >
          {num}
        </span>
        <div>
          <h3
            className="text-[16px] leading-tight"
            style={{
              fontFamily: "'Fraunces', serif",
              fontWeight: 500,
            }}
          >
            {title}
          </h3>
          <p
            className="mt-0.5 text-[12.5px]"
            style={{ color: "rgba(24,26,22,0.55)" }}
          >
            {subtitle}
          </p>
        </div>
      </div>

      <div className="space-y-4">{children}</div>
    </div>
  );
}

/* ============================================================
   Benefit card — sidebar left
   ============================================================ */
function BenefitCard() {
  const items = [
    {
      title: "Priority consideration",
      body: "We call you first when a matching role opens.",
    },
    {
      title: "Real relationship",
      body: "Periodic check-ins keep your profile fresh.",
    },
    {
      title: "Exclusive events",
      body: "Invitations to networking and culture sessions.",
    },
  ];

  return (
    <div
      className="rounded-2xl border p-5"
      style={{
        borderColor: "var(--public-line)",
        background: "var(--public-paper-raised)",
      }}
    >
      <p
        className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em]"
        style={{ color: "var(--public-teal)" }}
      >
        What you get
      </p>

      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.title} className="flex gap-3">
            <span
              aria-hidden="true"
              className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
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
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-2.5 w-2.5"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <div className="min-w-0">
              <p
                className="text-[13px] font-semibold leading-tight"
                style={{ color: "rgba(24,26,22,0.9)" }}
              >
                {item.title}
              </p>
              <p
                className="mt-0.5 text-[12.5px] leading-relaxed"
                style={{ color: "rgba(24,26,22,0.6)" }}
              >
                {item.body}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================================================
   Trust card — privacy note, sidebar right
   ============================================================ */
function TrustCard() {
  return (
    <div
      className="rounded-2xl border p-5"
      style={{
        borderColor: "var(--public-line)",
        background: "var(--public-paper-raised)",
      }}
    >
      <div className="mb-3 flex items-center gap-2">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full"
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
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </span>
        <p
          className="text-[13px] font-semibold"
          style={{ color: "var(--public-ink)" }}
        >
          Your privacy is protected
        </p>
      </div>

      <p
        className="text-[12.5px] leading-relaxed"
        style={{ color: "rgba(24,26,22,0.6)" }}
      >
        Your profile is handled under our data privacy and confidentiality
        policies. Access is limited to hiring managers with a genuine
        reason to see it.
      </p>
    </div>
  );
}

/* ============================================================
   Success card — celebratory state
   ============================================================ */
function SuccessCard({
  email,
  onReset,
}: {
  email: string;
  onReset: () => void;
}) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl p-8 sm:p-10"
      style={{
        background: "var(--public-teal)",
        color: "var(--public-paper)",
        animation: "successIn 700ms cubic-bezier(.22,1,.36,1) both",
      }}
    >
      {/* Confetti dots */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-6 h-3 w-3 rounded-full"
        style={{
          background: "var(--public-gold)",
          animation: "confettiBurst 1.4s ease-out 200ms both",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-16 top-12 h-2 w-2 rounded-full"
        style={{
          background: "var(--public-gold)",
          animation: "confettiBurst 1.4s ease-out 400ms both",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-10 bottom-10 h-2.5 w-2.5 rounded-full"
        style={{
          background: "var(--public-gold)",
          animation: "confettiBurst 1.4s ease-out 600ms both",
        }}
      />

      <div className="relative flex items-start gap-4">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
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
            className="h-6 w-6"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>

        <div>
          <h3
            className="text-[22px] sm:text-[24px]"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            You're on our radar.
          </h3>
          <p
            className="mt-2 text-[14.5px] leading-relaxed"
            style={{ color: "rgba(246,243,236,0.88)" }}
          >
            Your details were saved and we've emailed your login
            credentials to <strong>{email}</strong>. You can now log in to
            track your application and update your profile. Didn't get the
            email? Check your spam folder, or use the{" "}
            <Link to="/forgot-password" className="underline">
              forgot password
            </Link>{" "}
            flow.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-[13.5px] font-semibold transition-transform hover:-translate-y-0.5"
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
              className="text-[13.5px] underline underline-offset-4"
              style={{ color: "rgba(246,243,236,0.85)" }}
            >
              Submit another
            </button>
          </div>
        </div>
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

/* ============================================================
   Field — input with label, error, focus ring
   ============================================================ */
interface FieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  inputStyle: React.CSSProperties;
}

function Field({
  label,
  id,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  inputStyle,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-[13px] font-medium"
        style={{ color: "rgba(24,26,22,0.85)" }}
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="w-full rounded-lg border px-3.5 py-3 text-[15px] outline-none transition focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]"
        style={{
          ...inputStyle,
          borderColor: error ? "var(--public-error)" : inputStyle.borderColor,
        }}
      />
      <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
        {error ?? ""}
      </div>
    </div>
  );
}