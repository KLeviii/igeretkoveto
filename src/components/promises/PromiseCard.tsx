import Link from "next/link";
import { Doc } from "@convex/_generated/dataModel";
import { StatusBadge, STATUS_BORDER } from "./StatusBadge";

type PromiseDoc = Doc<"promises">;

const SOURCE_CONFIG = {
  program: { label: "Pártprogram", className: "text-slate-500" },
  statement: { label: "Nyilatkozat", className: "text-violet-600" },
};

export function PromiseCard({ promise }: { promise: PromiseDoc }) {
  const source = SOURCE_CONFIG[promise.sourceType];
  const borderColor = STATUS_BORDER[promise.status];

  return (
    <Link href={`/promise/${promise._id}`} className="group block">
      <article
        className={`relative h-full rounded-lg border border-slate-200 bg-white border-l-4 ${borderColor} px-5 py-4 shadow-sm transition-shadow duration-150 hover:shadow-md`}
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={promise.status} />
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {promise.category}
          </span>
          {promise.sourceType === "statement" && promise.politician && (
            <span className="text-xs text-violet-600">{promise.politician}</span>
          )}
        </div>

        <h2 className="font-display mb-2 text-[0.9375rem] font-semibold leading-snug text-slate-900 group-hover:text-blue-700 transition-colors" style={{ fontVariationSettings: "'opsz' 14, 'SOFT' 10" }}>
          {promise.title}
        </h2>

        <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">
          {promise.description}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <span className={`text-xs font-medium ${source.className}`}>
            {source.label}
          </span>
          {promise.tags.length > 0 && (
            <div className="flex gap-1">
              {promise.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-slate-50 px-1.5 py-0.5 text-xs text-slate-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
