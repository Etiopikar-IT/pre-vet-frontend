// pages/company/ShortlistedApplicantsPage.tsx
import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useData } from "../../hooks/useData";
import { endpoints } from "../../api/endpoints";

import LoadingSpinner from "../../components/common/LoadingSpinner";
import StatusBanner from "../../components/common/StatusBanner";

/* ---------- Types (matches ShortlistedApplicantSerializer) ---------- */
interface ShortlistedApplicant {
  id: string;
  candidate_ref: string;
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
  cover_letter: string;
  status: string;
  applied_at: string;
}

/* ---------- Skill chip parsing ---------- */
function parseSkills(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[,;•\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
}

/* ---------- Relative time ---------- */
function formatRelative(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";

  const diff = Date.now() - d.getTime();
  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);

  if (sec < 60) return "just now";
  if (min < 60) return `${min}m ago`;
  if (hr < 24) return `${hr}h ago`;
  if (day < 7) return `${day}d ago`;

  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

/* ---------- Applicant card ---------- */
function ApplicantCard({ applicant }: { applicant: ShortlistedApplicant }) {
  const [expanded, setExpanded] = useState(false);
  const skills = parseSkills(applicant.skills);

  return (
    <article className="rounded-2xl border border-line bg-surface p-6 transition hover:shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
              {applicant.candidate_ref}
            </span>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              {applicant.status}
            </span>
          </div>

          <h3 className="mt-2 text-lg font-semibold text-ink-800">
            {applicant.professional_title || applicant.role || "Candidate"}
          </h3>

          <p className="mt-1 text-xs text-ink-500">
            {[applicant.category, applicant.sector, applicant.role]
              .filter(Boolean)
              .join(" · ") || "Uncategorized"}
          </p>
        </div>

        <span className="shrink-0 text-xs text-ink-500">
          Applied {formatRelative(applicant.applied_at)}
        </span>
      </div>

      {/* Meta pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {applicant.experience_level && (
          <Pill>{applicant.experience_level}</Pill>
        )}
        {applicant.career_status && <Pill>{applicant.career_status}</Pill>}
        {applicant.work_mode && <Pill>{applicant.work_mode}</Pill>}
      </div>

      {/* About */}
      {applicant.about && (
        <p
          className={`mt-4 text-sm leading-relaxed text-ink-600 ${
            expanded ? "" : "line-clamp-2"
          }`}
        >
          {applicant.about}
        </p>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-block rounded-md border border-line bg-page/60 px-2 py-0.5 text-[11px] font-medium text-ink-700"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Expanded detail */}
      {expanded && (
        <div className="mt-5 space-y-4 border-t border-line pt-4">
          {applicant.experience && (
            <Block title="Experience" body={applicant.experience} />
          )}
          {applicant.education && (
            <Block title="Education" body={applicant.education} />
          )}
          {applicant.cover_letter && (
            <Block title="Cover letter" body={applicant.cover_letter} />
          )}
        </div>
      )}

      {/* Footer actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          {expanded ? "Show less" : "View full qualifications"}
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-page"
          >
            Request intro
          </button>
          <button
            type="button"
            className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
          >
            Move to interview
          </button>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
        Contact details are hidden. Use{" "}
        <strong className="text-ink-500">Request intro</strong> to have
        the platform connect you with this candidate.
      </p>
    </article>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full bg-ink-50 px-2.5 py-0.5 text-[11px] font-medium text-ink-700">
      {children}
    </span>
  );
}

function Block({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
        {title}
      </p>
      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
        {body}
      </p>
    </div>
  );
}

/* ---------- Page ---------- */
export default function ShortlistedApplicantsPage() {
  const { user, loading: authLoading } = useAuth();
  const isCompany = user?.user_type === "COMPANY";

  const {
    data: applicants,
    loading,
    error,
    refetch,
  } = useData<ShortlistedApplicant[]>(
    isCompany ? endpoints.applications.shortlisted : "",
  );

  const [query, setQuery] = useState("");
  const [experienceFilter, setExperienceFilter] = useState<string>("all");

  const experienceOptions = useMemo(() => {
    const set = new Set<string>();
    (applicants ?? []).forEach((a) => {
      if (a.experience_level) set.add(a.experience_level);
    });
    return ["all", ...Array.from(set)];
  }, [applicants]);

  const filtered = useMemo(() => {
    const list = applicants ?? [];
    const q = query.trim().toLowerCase();

    return list.filter((a) => {
      if (
        experienceFilter !== "all" &&
        a.experience_level !== experienceFilter
      ) {
        return false;
      }
      if (!q) return true;

      return [
        a.professional_title,
        a.role,
        a.sector,
        a.category,
        a.skills,
        a.about,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [applicants, query, experienceFilter]);

  if (authLoading) return <LoadingSpinner label="Loading…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isCompany)
    return <Navigate to="/dashboard" replace />;

  const isEmpty = !loading && !error && (applicants?.length ?? 0) === 0;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink-800">
            Shortlisted applicants
          </h1>
          <p className="mt-1.5 text-sm text-ink-500">
            Review qualifications only. Contact details are kept private —
            we'll connect you on request.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          ← Back to dashboard
        </Link>
      </div>

      {/* Privacy notice */}
      <StatusBanner variant="info" className="mb-6">
        For fairness and privacy, candidate names, photos, emails and phone
        numbers are hidden. Use the <strong>Request intro</strong> button to
        ask us to introduce you.
      </StatusBanner>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, skill, sector…"
          className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 sm:max-w-sm"
        />

        <select
          value={experienceFilter}
          onChange={(e) => setExperienceFilter(e.target.value)}
          className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink-800 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          {experienceOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt === "all" ? "All experience levels" : opt}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-page"
        >
          Refresh
        </button>

        <span className="text-xs text-ink-500 sm:ml-auto">
          {loading ? "Loading…" : `${filtered.length} of ${applicants?.length ?? 0}`}
        </span>
      </div>

      {/* States */}
      {loading && <LoadingSpinner label="Loading shortlisted applicants…" />}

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

      {isEmpty && (
        <div className="rounded-2xl border border-dashed border-line bg-surface/50 p-12 text-center">
          <h2 className="text-lg font-semibold text-ink-800">
            No shortlisted applicants yet
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Shortlist applicants from a job's applicant list and they'll
            appear here.
          </p>
          <Link
            to="/company/jobs"
            className="mt-4 inline-block rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Go to jobs
          </Link>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((applicant) => (
            <ApplicantCard key={applicant.id} applicant={applicant} />
          ))}
        </div>
      )}

      {!loading &&
        !error &&
        !isEmpty &&
        filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-surface/50 p-10 text-center">
            <p className="text-sm text-ink-500">
              No applicants match your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setExperienceFilter("all");
              }}
              className="mt-3 text-sm font-medium text-brand-600 hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
    </div>
  );
}