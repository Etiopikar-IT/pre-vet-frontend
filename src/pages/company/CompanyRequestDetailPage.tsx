import { Link, Navigate, useParams } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";
import { useState } from "react";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import StatusBanner from "../../components/common/StatusBanner";

interface Applicant {
  id: string;
  candidate_ref: string;

  // Personal (now included)
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  location: string;
  profile_photo: string | null;
  banner: string | null;

  // Professional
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
interface PackageShape {
  id: string;
  name: string;
  price: string;
  currency: string;
  applicant_count: number;
  description: string;
}

interface PaymentMethodShape {
  id: string;
  kind: string;
  kind_display: string;
  label: string;
  account_name: string;
  account_number: string;
  instructions: string;
}

interface RequestDetail {
  id: string;
  reference: string;
  job: string | null;
  package: PackageShape;
  price_paid: string;
  currency: string;
  applicant_count: number;
  payment_method: PaymentMethodShape | null;
  receipt: string | null;
  status: string;
  status_display: string;
  rejection_reason: string;
  requirements: string;
  required_category: string;
  required_sector: string;
  required_role: string;
  min_experience_level: string;
  required_work_mode: string;
  required_career_status: string;
  required_location: string;
  required_skills: string;
  applicants: Applicant[];
  created_at: string;
  updated_at: string;
}

const STATUS_TONE: Record<string, string> = {
  DRAFT: "bg-ink-50 text-ink-600",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  PENDING_REVIEW: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
  CANCELLED: "bg-ink-50 text-ink-600",
};

export default function CompanyRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const isCompany = user?.user_type === "COMPANY";

  const { data: req, loading, error, refetch } = useData<RequestDetail>(
    isCompany && id ? endpoints.billing.requestDetail(id) : "",
  );

  if (authLoading) return <LoadingSpinner label="Loading…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isCompany) return <Navigate to="/dashboard" replace />;
  if (!id) return <Navigate to="/company/requests" replace />;

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <LoadingSpinner label="Loading request…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <StatusBanner variant="error" className="mb-4">
          {error}
          <button
            type="button"
            onClick={() => refetch()}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </StatusBanner>
        <Link
          to="/company/requests"
          className="text-sm text-brand-600 hover:underline"
        >
          ← Back to requests
        </Link>
      </div>
    );
  }

  if (!req) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <StatusBanner variant="warning" className="mb-4">
          Request not found.
        </StatusBanner>
        <Link
          to="/company/requests"
          className="text-sm text-brand-600 hover:underline"
        >
          ← Back to requests
        </Link>
      </div>
    );
  }

  const isApproved = req.status === "APPROVED";
  const tone = STATUS_TONE[req.status] ?? STATUS_TONE.DRAFT;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6">
        <Link
          to="/company/requests"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          ← Back to requests
        </Link>
      </div>

      {/* Header */}
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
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
          <h1 className="mt-2 text-2xl font-bold text-ink-800">
            {req.applicant_count} qualified applicant
            {req.applicant_count === 1 ? "" : "s"}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {req.package.name} · {req.price_paid} {req.currency} ·{" "}
            {new Date(req.created_at).toLocaleDateString()}
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-page"
        >
          Refresh
        </button>
      </header>

      {/* Status banners */}
      {!isApproved && req.status !== "REJECTED" && (
        <StatusBanner variant="warning" className="mb-6">
          {req.status === "PENDING_REVIEW"
            ? "Receipt is under review. Candidates will appear here once approved."
            : req.status === "PENDING_PAYMENT"
              ? "Waiting for payment. Upload a receipt to move forward."
              : "Awaiting admin approval."}
        </StatusBanner>
      )}

      {req.status === "REJECTED" && (
        <StatusBanner variant="error" className="mb-6">
          Rejected: {req.rejection_reason || "Contact support for details."}
        </StatusBanner>
      )}

      {isApproved && req.applicants.length === 0 && (
        <StatusBanner variant="warning" className="mb-6">
          No applicants were attached to this request yet. Contact support if
          this persists.
        </StatusBanner>
      )}

      {/* Requirements summary */}
      {!isApproved && <RequirementsSummary req={req} />}

      {/* Applicants */}
      {isApproved && req.applicants.length > 0 && (
        <>
          <p className="mb-4 text-sm text-ink-500">
            Showing {req.applicants.length} anonymized candidate
            {req.applicants.length === 1 ? "" : "s"}. Names, photos, and
            contact details are hidden — refer to the{" "}
            <span className="font-medium text-ink-700">candidate reference</span>{" "}
            when contacting us for an introduction.
          </p>

          <div className="space-y-4">
            {req.applicants.map((a) => (
              <CandidateCard key={a.id} a={a} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- CandidateCard ---------- */
function CandidateCard({ a }: { a: Applicant }) {
  const [expanded, setExpanded] = useState(false);

  const skills = a.skills
    ? a.skills
        .split(/[,;•\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const hasLongContent =
    skills.length > 6 ||
    (a.about && a.about.length > 200) ||
    (a.experience && a.experience.length > 200) ||
    (a.education && a.education.length > 200);

  const visibleSkills = expanded ? skills : skills.slice(0, 6);
  const fullName = [a.first_name, a.last_name].filter(Boolean).join(" ");

  return (
    <article className="rounded-2xl border border-line bg-surface overflow-hidden">
      {/* Banner (optional) */}
      {a.banner && (
        <img
          src={a.banner}
          alt=""
          className="h-24 w-full object-cover"
        />
      )}

      <div className="p-6">
        {/* ---------- Header: photo + name + title ---------- */}
        <div className="flex flex-wrap items-start gap-4">
          {/* Profile photo */}
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-ink-100">
            {a.profile_photo ? (
              <img
                src={a.profile_photo}
                alt={fullName || "Candidate"}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xl font-semibold text-ink-400">
                {fullName
                  ? fullName.charAt(0).toUpperCase()
                  : "?"}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold text-ink-800">
              {fullName ||
                a.professional_title ||
                a.role ||
                "Candidate"}
            </h3>
            {a.professional_title && (
              <p className="mt-0.5 text-sm text-ink-600">
                {a.professional_title}
              </p>
            )}
            <p className="mt-1 text-sm text-ink-500">
              {[a.category, a.sector, a.role]
                .filter(Boolean)
                .join(" · ") || "—"}
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
            {a.candidate_ref}
          </span>
        </div>

        {/* ---------- Contact details ---------- */}
        {(a.email || a.phone || a.location) && (
          <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-line bg-page/40 p-4 sm:grid-cols-3">
            {a.email && (
              <ContactItem label="Email" value={a.email} href={`mailto:${a.email}`} />
            )}
            {a.phone && (
              <ContactItem label="Phone" value={a.phone} href={`tel:${a.phone}`} />
            )}
            {a.location && (
              <ContactItem label="Location" value={a.location} />
            )}
          </div>
        )}

        {/* ---------- Meta pills ---------- */}
        <div className="mt-4 flex flex-wrap gap-2">
          {a.experience_level && (
            <Pill tone="brand">{a.experience_level}</Pill>
          )}
          {a.career_status && <Pill>{a.career_status}</Pill>}
          {a.work_mode && <Pill>{a.work_mode}</Pill>}
        </div>

        {/* ---------- About ---------- */}
        {a.about && (
          <div className="mt-5">
            <SectionLabel>About</SectionLabel>
            <p
              className={`mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700 ${
                expanded ? "" : "line-clamp-4"
              }`}
            >
              {a.about}
            </p>
          </div>
        )}

        {/* ---------- Skills ---------- */}
        {skills.length > 0 && (
          <div className="mt-5">
            <SectionLabel>
              Skills <span className="text-ink-400">({skills.length})</span>
            </SectionLabel>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {visibleSkills.map((s) => (
                <span
                  key={s}
                  className="rounded-md border border-line bg-page/60 px-2 py-0.5 text-[11px] font-medium text-ink-700"
                >
                  {s}
                </span>
              ))}
              {!expanded && skills.length > 6 && (
                <span className="px-2 py-0.5 text-[11px] font-medium text-ink-500">
                  +{skills.length - 6} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* ---------- Experience ---------- */}
        {a.experience && (
          <div className="mt-5">
            <SectionLabel>Experience</SectionLabel>
            <p
              className={`mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700 ${
                expanded ? "" : "line-clamp-5"
              }`}
            >
              {a.experience}
            </p>
          </div>
        )}

        {/* ---------- Education ---------- */}
        {a.education && (
          <div className="mt-5">
            <SectionLabel>Education</SectionLabel>
            <p
              className={`mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700 ${
                expanded ? "" : "line-clamp-4"
              }`}
            >
              {a.education}
            </p>
          </div>
        )}

        {/* ---------- Footer actions ---------- */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          {hasLongContent ? (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-sm font-medium text-brand-600 hover:underline"
            >
              {expanded ? "Show less" : "Show full profile"}
            </button>
          ) : (
            <span />
          )}

          <div className="flex flex-wrap gap-2">
            {a.cv && (
              <a
                href={a.cv}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-page"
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
        </div>
      </div>
    </article>
  );
}

function ContactItem({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
        {label}
      </span>
      {href ? (
        <a
          href={href}
          className="text-sm font-medium text-brand-600 hover:underline break-all"
        >
          {value}
        </a>
      ) : (
        <span className="text-sm text-ink-700 break-words">{value}</span>
      )}
    </div>
  );
}

/* ---------- Requirements summary ---------- */

function RequirementsSummary({ req }: { req: RequestDetail }) {
  const rows: { label: string; value: string }[] = [];
  if (req.required_category)
    rows.push({ label: "Category", value: req.required_category });
  if (req.required_sector)
    rows.push({ label: "Sector", value: req.required_sector });
  if (req.required_role) rows.push({ label: "Role", value: req.required_role });
  if (req.min_experience_level)
    rows.push({ label: "Experience", value: req.min_experience_level });
  if (req.required_work_mode)
    rows.push({ label: "Work mode", value: req.required_work_mode });
  if (req.required_career_status)
    rows.push({ label: "Career status", value: req.required_career_status });
  if (req.required_location)
    rows.push({ label: "Location", value: req.required_location });
  if (req.required_skills)
    rows.push({ label: "Skills", value: req.required_skills });

  if (rows.length === 0 && !req.requirements) return null;

  return (
    <div className="mb-6 rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-sm font-semibold text-ink-800">
        Your requirements
      </h2>
      {rows.length > 0 && (
        <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                {r.label}
              </dt>
              <dd className="text-sm text-ink-700">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {req.requirements && (
        <div className="mt-3">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
            Notes
          </dt>
          <dd className="mt-1 whitespace-pre-line text-sm text-ink-700">
            {req.requirements}
          </dd>
        </div>
      )}
    </div>
  );
}

/* ---------- Small primitives ---------- */

function Pill({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "brand";
}) {
  const cls =
    tone === "brand"
      ? "bg-brand-50 text-brand-700"
      : "bg-ink-50 text-ink-700";
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cls}`}
    >
      {children}
    </span>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
      {children}
    </p>
  );
}