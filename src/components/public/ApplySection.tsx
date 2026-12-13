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
  /* ---------- Dynamic taxonomy (API only) ---------- */
  const {
    sectors,
    loading: taxonomyLoading,
  } = useTaxonomy();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [sector, setSector] = useState("");
  const [role, setRole] = useState("");
  const [link, setLink] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  // Profile photo
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);

  const {
    create,
    loading: submitting,
    error: serverError,
    reset: resetCreate,
  } = useCreate<TalentPoolResponse>();

  /* Cascade derived from API */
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

  /* Profile photo preview — deferred revoke to survive Strict Mode */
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
    if (!file) {
      setCvFile(null);
      setErrors((prev) => ({ ...prev, cv: "" }));
      return;
    }
    if (!ACCEPTED_CV_TYPES.includes(file.type)) {
      setCvFile(null);
      setErrors((prev) => ({
        ...prev,
        cv: "Upload a PDF, DOC, or DOCX file.",
      }));
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setCvFile(null);
      setErrors((prev) => ({
        ...prev,
        cv: "File is too large (max 5 MB).",
      }));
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

  const handleCropCancel = () => {
    setPendingPhoto(null);
  };

  const removeProfilePhoto = () => {
    setProfilePhoto(null);
    setPendingPhoto(null);
    const input = document.getElementById(
      "profile-photo",
    ) as HTMLInputElement | null;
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

  /* Validate, then open the consent dialog — do NOT submit yet */
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setConsentOpen(true);
  };

  /* Actual submission — only invoked after the user agrees */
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

    const result = await create(
      endpoints.accounts.publicTalentPool,
      formData,
    );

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

  const inputClass =
    "w-full rounded-sm border px-3.5 py-3 text-[15px] outline-none transition focus:border-[var(--public-teal)] focus:ring-[3px] focus:ring-[rgba(31,74,68,0.14)]";

  const inputStyle = {
    background: "var(--public-paper)",
    color: "var(--public-ink)",
    borderColor: "rgba(24,26,22,0.25)",
  };

  const labelClass =
    "text-[13px] font-medium text-[rgba(24,26,22,0.85)]";

  return (
    <section id="apply" className="px-4 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1120px]">
        <Reveal className="mb-8 sm:mb-12">
          <h2
            className="mb-3 max-w-[18ch] text-[clamp(26px,6vw,46px)] leading-tight sm:mb-4"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
          >
            Ready to be on our radar?
          </h2>
          <p
            className="max-w-[48ch] text-[15px] leading-relaxed sm:text-[16px]"
            style={{ color: "rgba(24,26,22,0.75)" }}
          >
            Fill this in and we'll create your account automatically — we'll
            email your login details so you can track your application.
          </p>
        </Reveal>

        {submitted ? (
          <div
            className="rounded-sm p-6 sm:p-10"
            style={{
              background: "var(--public-teal)",
              color: "var(--public-paper)",
            }}
          >
            <h3
              className="mb-2.5 text-[20px] sm:text-[22px]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              You're on our radar.
            </h3>
            <p
              className="text-[14px] leading-relaxed sm:text-[14.5px]"
              style={{ color: "rgba(246,243,236,0.85)" }}
            >
              Your details were saved and we've emailed your login
              credentials to <strong>{email}</strong>. You can now log in
              to track your application and update your profile. Didn't get
              the email? Check your spam folder, or use the{" "}
              <Link to="/forgot-password" className="underline">
                forgot password
              </Link>{" "}
              flow.{" "}
              <button
                type="button"
                onClick={handleReset}
                className="underline"
              >
                Submit another
              </button>
              .
            </p>
          </div>
        ) : (
          <Reveal className="rounded-sm border p-4 sm:p-6 md:p-10">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid gap-4 sm:gap-6"
            >
              <div
                className="grid gap-4 rounded-sm border p-4 sm:gap-6 sm:p-6 md:p-8 md:grid-cols-2"
                style={{
                  background: "var(--public-paper-raised)",
                  borderColor: "var(--public-line)",
                }}
              >
                <Field
                  label="Full name"
                  id="fullName"
                  value={fullName}
                  onChange={setFullName}
                  error={errors.fullName}
                  autoComplete="name"
                  inputClass={inputClass}
                  inputStyle={inputStyle}
                  labelClass={labelClass}
                />

                <Field
                  label="Email address"
                  id="email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  error={errors.email}
                  autoComplete="email"
                  inputClass={inputClass}
                  inputStyle={inputStyle}
                  labelClass={labelClass}
                />

                {/* Profile photo with crop */}
                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className={labelClass}>
                    Profile photo{" "}
                    <span
                      className="font-normal"
                      style={{ color: "rgba(24,26,22,0.45)" }}
                    >
                      (optional — JPG, PNG, WEBP, max 5 MB)
                    </span>
                  </label>

                  <div
                    className="flex flex-wrap items-center gap-4 rounded-sm border p-4"
                    style={{
                      background: "var(--public-paper)",
                      borderColor: errors.profilePhoto
                        ? "var(--public-error)"
                        : "rgba(24,26,22,0.25)",
                    }}
                  >
                    <div
                      className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border"
                      style={{
                        borderColor: "rgba(24,26,22,0.25)",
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
                          style={{ color: "rgba(24,26,22,0.45)" }}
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
                          className="cursor-pointer rounded-sm px-4 py-2 text-[13px] font-medium"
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
                            className="rounded-sm border px-4 py-2 text-[13px] font-medium"
                            style={{
                              borderColor: "rgba(24,26,22,0.25)",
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
                        className="text-[12.5px]"
                        style={{ color: "rgba(24,26,22,0.6)" }}
                      >
                        {profilePhoto
                          ? `${profilePhoto.name} (${(
                              profilePhoto.size / 1024
                            ).toFixed(0)} KB — cropped)`
                          : "Upload a professional photo. You'll crop it to a square; it's compressed automatically."}
                      </p>
                    </div>
                  </div>

                  <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
                    {errors.profilePhoto ?? ""}
                  </div>
                </div>

                {/* ---------- Sector → Role cascade (API only) ---------- */}

                {noSectors && (
                  <div
                    className="rounded-sm border p-3 text-[13px] md:col-span-2"
                    style={{
                      background: "rgba(180,83,9,0.06)",
                      borderColor: "rgba(180,83,9,0.35)",
                      color: "rgb(146,64,14)",
                    }}
                  >
                    Sectors aren't available yet. Please try again later, or
                    contact us directly to apply.
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <label htmlFor="sector" className={labelClass}>
                    Sector
                  </label>
                  <select
                    id="sector"
                    value={sector}
                    onChange={(e) => {
                      setSector(e.target.value);
                      setRole("");
                    }}
                    className={inputClass}
                    style={{
                      ...inputStyle,
                      opacity: taxonomyLoading || noSectors ? 0.6 : 1,
                    }}
                    disabled={taxonomyLoading || noSectors}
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
                  <label htmlFor="role" className={labelClass}>
                    Closest role
                  </label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    disabled={!sector}
                    className={inputClass}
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

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label htmlFor="link" className={labelClass}>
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
                    className={inputClass}
                    style={inputStyle}
                  />
                  <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
                    {errors.link ?? ""}
                  </div>
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label htmlFor="cv" className={labelClass}>
                    Upload your CV{" "}
                    <span
                      className="font-normal"
                      style={{ color: "rgba(24,26,22,0.45)" }}
                    >
                      (optional — PDF, DOC, or DOCX, max 5 MB)
                    </span>
                  </label>

                  <div
                    className="flex flex-wrap items-center gap-3 rounded-sm border px-3.5 py-3"
                    style={{
                      background: "var(--public-paper)",
                      borderColor: errors.cv
                        ? "var(--public-error)"
                        : "rgba(24,26,22,0.25)",
                    }}
                  >
                    <label
                      htmlFor="cv"
                      className="cursor-pointer rounded-sm px-4 py-2 text-[13.5px] font-medium"
                      style={{
                        background: "var(--public-teal)",
                        color: "var(--public-paper)",
                      }}
                    >
                      Choose file
                    </label>
                    <input
                      id="cv"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleCvChange}
                      className="sr-only"
                    />
                    <span
                      className="min-w-0 flex-1 truncate text-[13px] sm:text-[13.5px]"
                      style={{ color: "rgba(24,26,22,0.75)" }}
                    >
                      {cvFile
                        ? `${cvFile.name} (${(cvFile.size / 1024).toFixed(0)} KB)`
                        : "No file selected"}
                    </span>
                    {cvFile && (
                      <button
                        type="button"
                        onClick={() => setCvFile(null)}
                        className="text-[12.5px] underline"
                        style={{ color: "rgba(24,26,22,0.65)" }}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="min-h-[15px] text-[12.5px] text-[var(--public-error)]">
                    {errors.cv ?? ""}
                  </div>
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label htmlFor="message" className={labelClass}>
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
                    className={inputClass}
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                      minHeight: 96,
                    }}
                  />
                </div>

                {serverError && (
                  <div
                    className="rounded-sm border p-3 text-[13px] md:col-span-2"
                    style={{
                      background: "rgba(220,38,38,0.06)",
                      borderColor: "rgba(220,38,38,0.35)",
                      color: "rgb(185,28,28)",
                    }}
                  >
                    {serverError}
                  </div>
                )}

                <div className="flex flex-col gap-4 md:col-span-2 md:mt-2 md:flex-row md:items-center md:justify-between">
                  <div
                    className="max-w-[36ch] text-[12.5px]"
                    style={{ color: "rgba(24,26,22,0.55)" }}
                  >
                    We'll only use this to consider you for future roles in
                    your sector — see the privacy note above.
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || noSectors}
                    className="w-full rounded-sm px-7 py-3.5 text-[15px] font-medium transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
                    style={{
                      background: "var(--public-teal)",
                      color: "var(--public-paper)",
                    }}
                    title={
                      noSectors
                        ? "Sectors are not set up yet"
                        : undefined
                    }
                  >
                    {submitting ? "Sending..." : "Send my profile"}
                  </button>
                </div>
              </div>
            </form>
          </Reveal>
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

interface FieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  inputClass: string;
  inputStyle: React.CSSProperties;
  labelClass: string;
}

function Field({
  label,
  id,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  inputClass,
  inputStyle,
  labelClass,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className={inputClass}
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