import { Doc } from "@convex/_generated/dataModel";
import { StatusBadge } from "./StatusBadge";

type StatusUpdate = Doc<"statusUpdates">;

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("hu-HU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(timestamp));
}

export function StatusTimeline({ updates }: { updates: StatusUpdate[] }) {
  if (updates.length === 0) {
    return (
      <p className="text-sm text-slate-400 italic">
        Még nem rögzítettek státuszváltozást ehhez az ígérethez.
      </p>
    );
  }

  return (
    <ol className="relative space-y-0">
      {updates.map((update, index) => {
        const isLast = index === updates.length - 1;
        return (
          <li key={update._id} className="relative flex gap-4">
            {/* Vertical line + node */}
            <div className="flex flex-col items-center">
              <div className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-blue-500 bg-white ring-4 ring-white" />
              {!isLast && (
                <div className="mt-1 w-px flex-1 bg-slate-200" />
              )}
            </div>

            {/* Content */}
            <div className={`pb-8 ${isLast ? "pb-0" : ""}`}>
              <time className="mb-1 block text-xs font-medium text-slate-400">
                {formatDate(update.updatedAt)}
              </time>

              <div className="mb-2 flex flex-wrap items-center gap-2">
                <StatusBadge status={update.previousStatus} />
                <span className="text-xs text-slate-400">→</span>
                <StatusBadge status={update.newStatus} />
              </div>

              {update.note && (
                <p className="text-sm leading-relaxed text-slate-700">
                  {update.note}
                </p>
              )}

              {update.evidenceUrl && (
                <a
                  href={update.evidenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Forrás megtekintése
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
