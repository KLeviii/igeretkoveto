"use client";

import { Suspense } from "react";
import { usePaginatedQuery } from "convex/react";
import { useSearchParams } from "next/navigation";
import { api } from "@convex/_generated/api";
import { PromiseCard } from "@/components/promises/PromiseCard";
import { FilterBar } from "@/components/promises/FilterBar";

const PAGE_SIZE = 20;

type PromiseStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "failed"
  | "delayed"
  | "partial";

function PromiseListInner() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") as PromiseStatus | undefined ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const sourceType = searchParams.get("sourceType") as "program" | "statement" | undefined ?? undefined;
  const searchQuery = searchParams.get("q") ?? undefined;

  const { results, status: queryStatus, loadMore } = usePaginatedQuery(
    api.promises.getPromises,
    { status, category, sourceType, searchQuery },
    { initialNumItems: PAGE_SIZE },
  );

  const isLoading = queryStatus === "LoadingFirstPage";

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-lg bg-slate-100"
          />
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-4xl mb-3">🔍</div>
        <p className="text-slate-600 font-medium">Nincs találat</p>
        <p className="text-sm text-slate-400 mt-1">
          Próbáld meg módosítani a szűrőfeltételeket
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">
        {results.length} ígéret{queryStatus === "CanLoadMore" ? "+" : ""} megjelenítve
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((promise) => (
          <PromiseCard key={promise._id} promise={promise} />
        ))}
      </div>

      {(queryStatus === "CanLoadMore" || queryStatus === "LoadingMore") && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => loadMore(PAGE_SIZE)}
            disabled={queryStatus === "LoadingMore"}
            className="rounded-lg border border-slate-200 bg-white px-6 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            {queryStatus === "LoadingMore" ? "Betöltés…" : "Több ígéret betöltése"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-slate-900 px-4 py-6 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-display text-3xl font-bold tracking-tight" style={{ fontVariationSettings: "'opsz' 48, 'SOFT' 20" }}>
            Ígéret Követő
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            A TISZA párt vállalásainak nyomon követése · 2026–2030
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* Filter bar */}
        <div className="mb-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Suspense fallback={<div className="h-24 animate-pulse rounded bg-slate-100" />}>
            <FilterBar />
          </Suspense>
        </div>

        {/* Promise list */}
        <Suspense
          fallback={
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          }
        >
          <PromiseListInner />
        </Suspense>
      </main>
    </div>
  );
}
