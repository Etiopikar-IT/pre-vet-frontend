import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";


import { useAuth } from "../../context/AuthContext";
import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";

import LoadingSpinner from "../../components/common/LoadingSpinner";
import StatusBanner from "../../components/common/StatusBanner";
import RequestCreateModal from "../../components/company/RequestCreateModal";
import { api } from "../../api/api";

/* ---------- Types ---------- */

export interface RequestItem {
  id: string;
  reference: string;
  job: string | null;
  package: {
    id: string;
    name: string;
    price: string;
    currency: string;
    applicant_count: number;
    description: string;
  };
  price_paid: string;
  currency: string;
  applicant_count: number;
  payment_method: {
    id: string;
    kind: string;
    kind_display: string;
    label: string;
    account_name: string;
    account_number: string;
    instructions: string;
  } | null;
  receipt: string | null;
  status: string;
  status_display: string;
  rejection_reason: string;
  applicants: Applicant[];
  created_at: string;
  updated_at: string;
}

export interface Applicant {
  id: string;
  candidate_ref: string;

  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  location: string;
  profile_photo: string | null;
  banner: string | null;

  professional_title: string;
  category: string;
  sector: string;
  role: string;
  career_status: string;
  experience_level: string;
  work_mode: string;
  skills: string;
  about: string;
  education: string;
  experience: string;

  cv: string | null;
}

const STATUS_TONE: Record<string, string> = {
  DRAFT: "bg-ink-50 text-ink-600",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  PENDING_REVIEW: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
  CANCELLED: "bg-ink-50 text-ink-600",
};

/* ---------- Page ---------- */

export default function CompanyRequestsPage() {
    const { user, loading: authLoading } = useAuth();
  const isCompany = user?.user_type === "COMPANY";

  const [searchParams, setSearchParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(
    searchParams.get("new") === "1",
  );

  // Guard: only fire when auth is settled AND user is a company
  const url =
    !authLoading && isCompany ? endpoints.billing.requests : "";

  const {
    data: requests,
    loading,
    error,
    refetch,
  } = useData<RequestItem[]>(url);

  if (authLoading) return <LoadingSpinner label="Loading…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isCompany) return <Navigate to="/dashboard" replace />;

  const closeCreate = () => {
    setCreateOpen(false);
    if (searchParams.get("new")) {
      searchParams.delete("new");
      setSearchParams(searchParams, { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink-800">
            Qualified applicant requests
          </h1>
          <p className="mt-1.5 text-sm text-ink-500">
            Order vetted candidates for a specific job. Each package releases
            a fixed number of qualified applicants.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 sm:self-auto"
        >
          New request <span aria-hidden="true">→</span>
        </button>
      </div>

      {loading && <LoadingSpinner label="Loading requests…" />}

      {!loading && error && (
        <StatusBanner variant="error" className="mb-6">
          {error}
          <button
            type="button"
            onClick={() => refetch()}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </StatusBanner>
      )}

      {!loading && !error && (requests?.length ?? 0) === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-surface/50 p-12 text-center">
          <h2 className="text-lg font-semibold text-ink-800">
            No requests yet
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Start by selecting a job and a package.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Create your first request
          </button>
        </div>
      )}

      {!loading && !error && (requests?.length ?? 0) > 0 && (
        <div className="space-y-4">
          {requests!.map((req) => (
            <RequestRow key={req.id} req={req} onChanged={refetch} />
          ))}
        </div>
      )}

      {createOpen && (
        <RequestCreateModal
          onClose={closeCreate}
          onCreated={() => {
            closeCreate();
            refetch();
          }}
        />
      )}
    </div>
  );
}

/* ---------- Request row ---------- */

function RequestRow({
  req,
  onChanged,
}: {
  req: RequestItem;
  onChanged: () => void;
}) {
  const tone = STATUS_TONE[req.status] ?? STATUS_TONE.DRAFT;

  return (
    <article className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
              {req.reference}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tone}`}
            >
              {req.status_display}
            </span>
          </div>

          <h2 className="mt-2 text-lg font-semibold text-ink-800">
            {req.package.name}
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            {req.applicant_count} applicants · {req.price_paid}{" "}
            {req.currency} · {new Date(req.created_at).toLocaleDateString()}
          </p>
        </div>

        <RequestActions req={req} onChanged={onChanged} />
      </div>

      {req.status === "PENDING_REVIEW" && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
          Receipt received. Our team will verify it shortly — you'll be
          notified once applicants are released.
        </p>
      )}

      {req.status === "REJECTED" && req.rejection_reason && (
        <p className="mt-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
          {req.rejection_reason}
        </p>
      )}

      {req.status === "APPROVED" && req.applicants.length > 0 && (
        <ApprovedApplicants req={req} />
      )}
    </article>
  );
}

/* ---------- Request actions ---------- */

function RequestActions({
  req,
  onChanged,
}: {
  req: RequestItem;
  onChanged: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadReceipt = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("receipt", file);
      const res = await api.post(
        endpoints.billing.uploadReceipt(req.id),
        fd,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      if (res.status < 400) onChanged();
    } catch (e: unknown) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (req.status === "PENDING_PAYMENT") {
    return (
      <div className="flex flex-col gap-2">
        <label className="cursor-pointer rounded-lg bg-brand-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600">
          {uploading ? "Uploading…" : "Upload receipt"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadReceipt(f);
            }}
            disabled={uploading}
          />
        </label>
        {uploadError && (
          <span className="text-[11px] text-rose-600">{uploadError}</span>
        )}
      </div>
    );
  }

  return null;
}

/* ---------- Approved applicants (collapsible list) ---------- */

function ApprovedApplicants({ req }: { req: RequestItem }) {
  return (
    <div className="mt-5 border-t border-line pt-4">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-ink-500">
        Released applicants ({req.applicants.length})
      </p>

      <div className="space-y-3">
        {req.applicants.map((a) => (
          <CollapsibleCandidateCard key={a.id} a={a} />
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-sm text-ink-600">
          <span className="font-semibold">{req.applicants.length}</span>{" "}
          candidate{req.applicants.length === 1 ? "" : "s"} released
        </p>
        <Link
          to={`/company/requests/${req.id}`}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          View full page →
        </Link>
      </div>
    </div>
  );
}

/* ---------- Collapsible candidate card ---------- */

function CollapsibleCandidateCard({ a }: { a: Applicant }) {
  const [open, setOpen] = useState(false);

  const fullName =
    [a.first_name, a.last_name].filter(Boolean).join(" ") ||
    a.professional_title ||
    a.role ||
    "Candidate";

  const skills = a.skills
    ? a.skills
        .split(/[,;•\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const hasDetails = Boolean(
    a.email ||
      a.phone ||
      a.location ||
      a.about ||
      a.experience ||
      a.education ||
      skills.length > 0 ||
      a.cv,
  );

  return (
    <article className="rounded-xl border border-line bg-page/40">
      {/* ---------- Summary (always visible) ---------- */}
      <div className="flex flex-wrap items-center gap-3 p-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-ink-100">
          {a.profile_photo ? (
            <img
              src={a.profile_photo}
              alt={fullName}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-base font-semibold text-ink-400">
              {fullName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-ink-800">
              {fullName}
            </h3>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
              {a.candidate_ref}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-ink-500">
            {[a.professional_title, a.category, a.sector, a.role]
              .filter(Boolean)
              .join(" · ") || "—"}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {a.experience_level && (
              <span className="inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
                {a.experience_level}
              </span>
            )}
            {a.career_status && (
              <span className="inline-block rounded-full bg-ink-50 px-2 py-0.5 text-[10px] font-medium text-ink-700">
                {a.career_status}
              </span>
            )}
            {a.work_mode && (
              <span className="inline-block rounded-full bg-ink-50 px-2 py-0.5 text-[10px] font-medium text-ink-700">
                {a.work_mode}
              </span>
            )}
          </div>
        </div>

        {hasDetails && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="shrink-0 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-page"
          >
            {open ? "Hide details" : "View details"}
            <span aria-hidden="true" className="ml-1">
              {open ? "▴" : "▾"}
            </span>
          </button>
        )}
      </div>

      {/* ---------- Expanded detail ---------- */}
      {open && (
        <div className="border-t border-line p-4 pt-4">
          {/* Contact */}
          {(a.email || a.phone || a.location) && (
            <div className="grid grid-cols-1 gap-2 rounded-lg border border-line bg-surface p-3 text-xs sm:grid-cols-3">
              {a.email && (
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-500">
                    Email
                  </p>
                  <a
                    href={`mailto:${a.email}`}
                    className="block truncate text-brand-600 hover:underline"
                  >
                    {a.email}
                  </a>
                </div>
              )}
              {a.phone && (
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-500">
                    Phone
                  </p>
                  <a
                    href={`tel:${a.phone}`}
                    className="block truncate text-brand-600 hover:underline"
                  >
                    {a.phone}
                  </a>
                </div>
              )}
              {a.location && (
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-500">
                    Location
                  </p>
                  <p className="truncate text-ink-700">{a.location}</p>
                </div>
              )}
            </div>
          )}

          {a.about && (
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                About
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                {a.about}
              </p>
            </div>
          )}

          {skills.length > 0 && (
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                Skills <span className="text-ink-400">({skills.length})</span>
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] text-ink-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {a.experience && (
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                Experience
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                {a.experience}
              </p>
            </div>
          )}

          {a.education && (
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                Education
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                {a.education}
              </p>
            </div>
          )}

          {/* Footer actions */}
          {(a.cv || a.email) && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-3">
              {a.cv && (
                <a
                  href={a.cv}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-page"
                >
                  Download CV
                </a>
              )}
              {a.email && (
                <a
                  href={`mailto:${a.email}`}
                  className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600"
                >
                  Contact via email
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}