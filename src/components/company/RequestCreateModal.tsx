import { useState, useEffect } from "react";

import { api } from "../../api/api";
import { endpoints } from "../../api/endpoints";
import { useData } from "../../hooks/useData";
import { useCreate } from "../../hooks/useCreate";
import { useTaxonomy } from "../../hooks/useTaxonomy";

import StatusBanner from "../common/StatusBanner";

/* ---------- Types ---------- */

interface PackageItem {
  id: string;
  name: string;
  price: string;
  currency: string;
  applicant_count: number;
  description: string;
}

interface MethodItem {
  id: string;
  kind: string;
  kind_display: string;
  label: string;
  account_name: string;
  account_number: string;
  instructions: string;
}

interface JobItem {
  id: string;
  title: string;
}

interface CreatedRequest {
  id: string;
  reference: string;
  price_paid: string;
  currency: string;
  applicant_count: number;
  payment_method: MethodItem | null;
}

const EXPERIENCE_LEVELS = [
  { value: "INTERN", label: "Intern" },
  { value: "JUNIOR", label: "Junior (0–2 yrs)" },
  { value: "MID", label: "Mid-level (3–5 yrs)" },
  { value: "SENIOR", label: "Senior (5–8 yrs)" },
  { value: "LEAD", label: "Lead / Staff (8+ yrs)" },
  { value: "PRINCIPAL", label: "Principal / Head" },
];

const WORK_MODES = [
  { value: "ON_SITE", label: "On-site" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "REMOTE", label: "Remote" },
];

const CAREER_STATUSES = [
  { value: "ACTIVELY_LOOKING", label: "Actively looking" },
  { value: "OPEN", label: "Open to opportunities" },
  { value: "EXPLORING", label: "Exploring options" },
  { value: "NOT_LOOKING", label: "Not looking right now" },
  { value: "LAID_OFF", label: "Recently laid off" },
  { value: "RETURNING", label: "Returning to the workforce" },
];

const LOCATIONS = [
  "Addis Ababa",
  "Adama",
  "Bahir Dar",
  "Dire Dawa",
  "Gondar",
  "Hawassa",
  "Jimma",
  "Mekelle",
  "Dessie",
  "Jijiga",
  "Remote — Ethiopia",
];

type Step =
  | "requirements"
  | "job"
  | "package"
  | "payment-method"
  | "payment";

/* ---------- Friendly error translation ---------- */

/**
 * Convert a backend error string into a human-friendly message.
 * Hides the raw DRF wording behind clearer copy.
 */
function friendlyError(raw: string): string {
  const s = raw.toLowerCase();

  if (s.includes("no approved candidates") || s.includes("pool")) {
    return "No approved candidates are available right now. Our team is adding new talent every week — please check back soon, or contact support.";
  }

  if (s.includes("only 0 qualified") || s.includes("no candidates match")) {
    return "No approved candidates match these requirements yet. Try loosening a filter, or wait — new candidates are reviewed weekly.";
  }

  if (s.includes("qualified applicants match")) {
    // e.g. "Only 3 qualified applicants match…"
    const match = raw.match(/only\s+(\d+)/i);
    const n = match ? match[1] : "a few";
    return `Only ${n} approved candidate${n === "1" ? "" : "s"} match this filter. Choose a smaller package or relax the filters.`;
  }

  if (s.includes("payment method not found")) {
    return "That payment method is no longer available. Please refresh and try again.";
  }

  if (s.includes("package not found")) {
    return "That package is no longer available. Please refresh and pick another.";
  }

  if (s.includes("job not found")) {
    return "That job could not be found for your company.";
  }

  if (s.includes("this field may not be null")) {
    return "Some information is missing. Please review the form and try again.";
  }

  if (s.includes("this field is required")) {
    return "Some information is missing. Please review the form and try again.";
  }

  if (s.includes("must be a valid uuid")) {
    return "One of the selections was invalid. Please go back and re-select.";
  }

  if (s.includes("unauthorized") || s.includes("401")) {
    return "Your session has expired. Please refresh the page and log in again.";
  }

  // Fallback — show the raw message but without the technical field prefix
  return raw.replace(/^[a-z_]+:\s*/i, "").replace(/\.$/, "");
}

/* ---------- Component ---------- */

export default function RequestCreateModal({
  onClose,
  onCreated,
  defaultJobId,
}: {
  onClose: () => void;
  onCreated: () => void;
  defaultJobId?: string;
}) {
  const { categories, sectors } = useTaxonomy();

  const { data: packages } = useData<PackageItem[]>(endpoints.billing.packages);
  const { data: methods } = useData<MethodItem[]>(endpoints.billing.paymentMethods);
  const { data: jobs } = useData<JobItem[]>(
    defaultJobId ? "" : endpoints.jobs.list,
  );

  const [jobId, setJobId] = useState(defaultJobId ?? "");
  const [packageId, setPackageId] = useState("");
  const [methodId, setMethodId] = useState("");

  const [requirements, setRequirements] = useState("");
  const [reqCategory, setReqCategory] = useState("");
  const [reqSector, setReqSector] = useState("");
  const [reqRole, setReqRole] = useState("");
  const [reqExperience, setReqExperience] = useState("");
  const [reqWorkMode, setReqWorkMode] = useState("");
  const [reqCareerStatus, setReqCareerStatus] = useState("");
  const [reqLocation, setReqLocation] = useState("");
  const [reqSkills, setReqSkills] = useState("");

  const [created, setCreated] = useState<CreatedRequest | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const steps: { key: Step; label: string }[] = [
    { key: "requirements", label: "Requirements" },
    ...(defaultJobId ? [] : [{ key: "job" as Step, label: "Job (optional)" }]),
    { key: "package", label: "Package" },
    { key: "payment-method", label: "Payment method" },
    { key: "payment", label: "Payment" },
  ];

  const initialStep: Step = "requirements";
  const [step, setStep] = useState<Step>(initialStep);

  const {
    create,
    loading: creating,
    error: createError,
    reset: resetCreate,
  } = useCreate<CreatedRequest>();

  const categorySectors =
    categories.find((c) => c.name === reqCategory)?.sectors ?? [];
  const sectorRoles =
    sectors.find((s) => s.name === reqSector)?.roles ?? [];

  const currentIndex = steps.findIndex((s) => s.key === step);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (defaultJobId) setJobId(defaultJobId);
  }, [defaultJobId]);

  useEffect(() => {
    if (createError) resetCreate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packageId, methodId, jobId, reqCategory, reqSector, reqRole]);

  const nextStep = (): Step | null => {
    const idx = steps.findIndex((s) => s.key === step);
    if (idx < 0 || idx === steps.length - 1) return null;
    return steps[idx + 1].key;
  };

  const prevStep = (): Step | null => {
    const idx = steps.findIndex((s) => s.key === step);
    if (idx <= 0) return null;
    return steps[idx - 1].key;
  };

  const canContinue = (): boolean => {
    if (step === "requirements") return true;
    if (step === "job") return true;
    if (step === "package") return Boolean(packageId);
    if (step === "payment-method") return Boolean(methodId);
    return true;
  };

  const submitCreateAndGoToPayment = async () => {
    if (!packageId || !methodId) {
      console.warn("[RequestCreateModal] blocked — missing selections:", {
        packageId,
        methodId,
      });
      return;
    }

    const payload = {
      job: jobId || null,
      package: packageId,
      payment_method: methodId,
      requirements,
      required_category: reqCategory,
      required_sector: reqSector,
      required_role: reqRole,
      min_experience_level: reqExperience,
      required_work_mode: reqWorkMode,
      required_career_status: reqCareerStatus,
      required_location: reqLocation,
      required_skills: reqSkills,
    };

    const req = await create(endpoints.billing.requests, payload);

    if (req) {
      setCreated(req);
      setStep("payment");
    }
  };

  const continueNext = () => {
    if (!canContinue()) return;
    const next = nextStep();
    if (!next) return;
    if (next === "payment") {
      submitCreateAndGoToPayment();
      return;
    }
    setStep(next);
  };

  const goBack = () => {
    const prev = prevStep();
    if (!prev) return;
    setStep(prev);
  };

  const submitReceipt = async () => {
    if (!created || !receiptFile) return;
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("receipt", receiptFile);
      await api.post(endpoints.billing.uploadReceipt(created.id), fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onCreated();
    } catch (e: unknown) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  /* Pre-computed friendly error — used by the banner */
  const friendlyCreateError = createError ? friendlyError(createError) : null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 md:p-8"
      role="dialog"
      aria-modal="true"
    >
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      <div className="relative my-8 w-full max-w-2xl rounded-2xl border border-line bg-surface shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line p-6">
          <div>
            <h2 className="text-xl font-semibold text-ink-800">
              {step === "payment"
                ? "Complete your payment"
                : "Request qualified applicants"}
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              {step === "payment"
                ? "Send the amount using any method below, then upload the receipt."
                : "Tell us who you need first — then choose a package and payment method."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-lg p-2 text-lg text-ink-600 hover:bg-ink-100"
          >
            ✕
          </button>
        </div>

        {/* Step indicator */}
        {step !== "payment" && steps.length > 1 && (
          <div className="border-b border-line bg-page/30 px-6 py-3">
            <ol className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
              {steps.map((s, i) => {
                const isCurrent = s.key === step;
                const isDone = i < currentIndex;
                return (
                  <li key={s.key} className="flex items-center gap-2">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                        isCurrent
                          ? "bg-brand-500 text-white"
                          : isDone
                            ? "bg-emerald-500 text-white"
                            : "bg-ink-100 text-ink-500"
                      }`}
                    >
                      {isDone ? "✓" : i + 1}
                    </span>
                    <span
                      className={
                        isCurrent
                          ? "text-ink-800"
                          : isDone
                            ? "text-ink-600"
                            : "text-ink-400"
                      }
                    >
                      {s.label}
                    </span>
                    {i < steps.length - 1 && (
                      <span aria-hidden="true" className="text-ink-300">
                        →
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* Body */}
        <div className="grid gap-4 p-6">
          {/* ---------- STEP: Requirements ---------- */}
          {step === "requirements" && (
            <>
              <p className="text-sm text-ink-600">
                <strong>Optional.</strong> Leave blank to accept any
                approved candidate. Any field you set will filter the pool
                — if too few match, we'll tell you before we charge you.
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                <SelectField
                  label="Category"
                  value={reqCategory}
                  onChange={(v) => {
                    setReqCategory(v);
                    setReqSector("");
                    setReqRole("");
                  }}
                  options={categories.map((c) => ({
                    value: c.name,
                    label: c.name,
                  }))}
                  placeholder="Any category"
                />
                <SelectField
                  label="Sector"
                  value={reqSector}
                  onChange={(v) => {
                    setReqSector(v);
                    setReqRole("");
                  }}
                  options={categorySectors.map((s) => ({
                    value: s,
                    label: s,
                  }))}
                  placeholder="Any sector"
                  disabled={!reqCategory}
                />
                <SelectField
                  label="Role"
                  value={reqRole}
                  onChange={setReqRole}
                  options={sectorRoles.map((r) => ({
                    value: r,
                    label: r,
                  }))}
                  placeholder="Any role"
                  disabled={!reqSector}
                />
                <SelectField
                  label="Minimum experience"
                  value={reqExperience}
                  onChange={setReqExperience}
                  options={EXPERIENCE_LEVELS}
                  placeholder="Any level"
                />
                <SelectField
                  label="Work mode"
                  value={reqWorkMode}
                  onChange={setReqWorkMode}
                  options={WORK_MODES}
                  placeholder="Any work mode"
                />
                <SelectField
                  label="Career status"
                  value={reqCareerStatus}
                  onChange={setReqCareerStatus}
                  options={CAREER_STATUSES}
                  placeholder="Any status"
                />
                <SelectField
                  label="Location"
                  value={reqLocation}
                  onChange={setReqLocation}
                  options={LOCATIONS.map((l) => ({ value: l, label: l }))}
                  placeholder="Any location"
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-ink-700">
                    Required skills
                    <span className="ml-1 font-normal text-ink-400">
                      (comma-separated)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={reqSkills}
                    onChange={(e) => setReqSkills(e.target.value)}
                    placeholder="e.g. Python, Django, PostgreSQL"
                    className="rounded-lg border border-line bg-surface px-3.5 py-2 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-sm font-medium text-ink-700">
                    Describe the ideal candidate
                    <span className="ml-1 font-normal text-ink-400">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="Any specific context — industry, seniority, must-haves."
                    rows={3}
                    className="rounded-lg border border-line bg-surface px-3.5 py-2 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>
            </>
          )}

          {/* ---------- STEP: Job ---------- */}
          {step === "job" && (
            <>
              <SelectField
                label="Which job is this request for? (optional)"
                value={jobId}
                onChange={setJobId}
                options={(jobs ?? []).map((j) => ({
                  value: j.id,
                  label: j.title,
                }))}
                placeholder="No specific job — general candidate request"
              />
              <p className="text-xs text-ink-500">
                You can order candidates without posting a job. Pick a job
                if you have one open — it helps us organize your requests.
              </p>
            </>
          )}

          {/* ---------- STEP: Package ---------- */}
          {step === "package" && (
            <>
              <p className="text-sm text-ink-600">
                How many qualified applicants do you want?
              </p>
              <div className="grid gap-3">
                {(packages ?? []).map((p) => {
                  const active = packageId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPackageId(p.id)}
                      className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-brand-500 bg-brand-50"
                          : "border-line bg-surface hover:border-brand-300"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink-800">
                          {p.name}
                        </p>
                        <p className="mt-1 text-xs text-ink-500">
                          {p.description || "—"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-lg font-semibold text-ink-800">
                          {p.price} {p.currency}
                        </p>
                        <p className="text-xs text-ink-500">
                          {p.applicant_count} applicant
                          {p.applicant_count === 1 ? "" : "s"}
                        </p>
                      </div>
                    </button>
                  );
                })}
                {(packages ?? []).length === 0 && (
                  <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-500">
                    No packages are configured yet.
                  </p>
                )}
              </div>
            </>
          )}

          {/* ---------- STEP: Payment method ---------- */}
          {step === "payment-method" && (
            <>
              <p className="text-sm text-ink-600">
                How will you pay? You'll get the exact account details
                after creating the request.
              </p>
              <div className="grid gap-3">
                {(methods ?? []).map((m) => {
                  const active = methodId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethodId(m.id)}
                      className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-brand-500 bg-brand-50"
                          : "border-line bg-surface hover:border-brand-300"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink-800">
                          {m.label}
                        </p>
                        <p className="mt-1 text-xs text-ink-500">
                          {m.kind_display}
                        </p>
                      </div>
                      <div className="shrink-0 text-right text-xs text-ink-500">
                        {m.account_name}
                        <br />
                        {m.account_number && (
                          <span className="font-mono">
                            {m.account_number}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
                {(methods ?? []).length === 0 && (
                  <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-500">
                    No payment methods are configured yet.
                  </p>
                )}
              </div>
            </>
          )}

          {/* ---------- STEP: Payment ---------- */}
          {step === "payment" && created && (
            <>
              <div className="rounded-xl bg-brand-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                  Transfer reference
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-brand-700">
                  {created.reference}
                </p>
                <p className="mt-2 text-xs text-brand-700/80">
                  Use this reference as the payment memo so we can match
                  your transfer.
                </p>
              </div>

              {created.payment_method && (
                <div className="rounded-xl border border-line p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    {created.payment_method.label}
                  </p>
                  <p className="mt-1 text-sm text-ink-700">
                    {created.payment_method.account_name}
                  </p>
                  {created.payment_method.account_number && (
                    <p className="mt-0.5 font-mono text-sm text-ink-700">
                      {created.payment_method.account_number}
                    </p>
                  )}
                  {created.payment_method.instructions && (
                    <p className="mt-2 whitespace-pre-line text-xs text-ink-500">
                      {created.payment_method.instructions}
                    </p>
                  )}
                </div>
              )}

              <div className="rounded-xl bg-ink-50 p-4">
                <p className="text-sm text-ink-700">
                  Amount due:{" "}
                  <strong>
                    {created.price_paid} {created.currency}
                  </strong>{" "}
                  for {created.applicant_count} applicants.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-ink-700">
                  Upload payment receipt
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) =>
                    setReceiptFile(e.target.files?.[0] ?? null)
                  }
                  className="text-sm text-ink-700"
                />
                {receiptFile && (
                  <p className="text-xs text-ink-500">
                    {receiptFile.name} —{" "}
                    {(receiptFile.size / 1024).toFixed(0)} KB
                  </p>
                )}
              </div>

              {uploadError && (
                <StatusBanner variant="error">{uploadError}</StatusBanner>
              )}
            </>
          )}

          {/* ---------- Friendly error banner ---------- */}
          {friendlyCreateError && step !== "payment" && (
            <StatusBanner variant="warning">
              <strong>Almost there:</strong> {friendlyCreateError}
            </StatusBanner>
          )}

          {/* ---------- Footer ---------- */}
          {step !== "payment" ? (
            <div className="mt-2 flex justify-between gap-3">
              <button
                type="button"
                onClick={step === initialStep ? onClose : goBack}
                disabled={creating}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100 disabled:opacity-60"
              >
                {step === initialStep ? "Cancel" : "← Back"}
              </button>
              <button
                type="button"
                onClick={continueNext}
                disabled={creating || !canContinue()}
                title={
                  !canContinue() && step === "payment-method"
                    ? "Select a payment method to continue"
                    : !canContinue() && step === "package"
                      ? "Select a package to continue"
                      : undefined
                }
                className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
              >
                {creating
                  ? "Creating…"
                  : nextStep() === "payment"
                    ? "Create request & continue"
                    : "Continue"}
              </button>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-3">
              <button
                type="button"
                disabled={uploading || !receiptFile}
                onClick={submitReceipt}
                className="w-full rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:opacity-60"
              >
                {uploading ? "Uploading…" : "Upload payment receipt"}
              </button>

              <button
                type="button"
                onClick={onClose}
                disabled={uploading}
                className="w-full rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-100 disabled:opacity-60"
              >
                Skip for now — I'll upload from my requests page
              </button>

              <p className="text-center text-[11px] text-ink-400">
                You can upload the receipt any time from{" "}
                <strong className="text-ink-600">Requests</strong>. The
                applicants are released once we verify the payment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- SelectField ---------- */

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-ink-700">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}