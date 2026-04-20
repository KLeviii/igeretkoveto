import Link from "next/link";
import { Doc } from "@convex/_generated/dataModel";
import { StatusBadge } from "./StatusBadge";
import { StatusTimeline } from "./StatusTimeline";

type PromiseDoc = Doc<"promises">;
type StatusUpdate = Doc<"statusUpdates">;

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("hu-HU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(timestamp));
}

const SOURCE_LABELS = {
  program: "Pártprogram",
  statement: "Nyilatkozat",
};

export function PromiseDetail({
  promise,
  updates,
}: {
  promise: PromiseDoc;
  updates: StatusUpdate[];
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-slate-900 px-4 py-4 text-white">
        <div className="mx-auto max-w-5xl flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Vissza az ígéretekhez
          </Link>
          <span className="text-slate-700">·</span>
          <Link href="/" className="font-display text-base font-semibold text-white">
            Ígéret Követő
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        {/* Title block */}
        <div className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={promise.status} />
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {promise.category}
            </span>
            <span className="text-xs font-medium text-slate-400">
              {SOURCE_LABELS[promise.sourceType]}
            </span>
          </div>

          <h1
            className="font-display text-3xl font-bold leading-tight text-slate-900 sm:text-4xl"
            style={{ fontVariationSettings: "'opsz' 36, 'SOFT' 15" }}
          >
            {promise.title}
          </h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_280px] lg:items-start">
          {/* Left: description + timeline */}
          <div className="space-y-8">
            {/* Description */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Leírás
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                {promise.description}
              </p>
            </section>

            {/* Status timeline */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Státusztörténet
              </h2>
              <StatusTimeline updates={updates} />
            </section>
          </div>

          {/* Right: metadata sidebar */}
          <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 text-sm">
            <MetaRow label="Forrás" value={SOURCE_LABELS[promise.sourceType]} />
            {promise.politician && (
              <MetaRow label="Politikus" value={promise.politician} />
            )}
            {promise.programReference && (
              <MetaRow label="Hivatkozás" value={promise.programReference} />
            )}
            <MetaRow label="Témakör" value={promise.category} />
            <MetaRow label="Rögzítve" value={formatDate(promise.createdAt)} />
            <MetaRow label="Utolsó frissítés" value={formatDate(promise.updatedAt)} />
            {promise.tags.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-400">Címkék</p>
                <div className="flex flex-wrap gap-1">
                  {promise.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm text-slate-700">{value}</p>
    </div>
  );
}
