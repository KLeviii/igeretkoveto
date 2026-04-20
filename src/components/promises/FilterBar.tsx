"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { statusLabel } from "./StatusBadge";

type PromiseStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "failed"
  | "delayed"
  | "partial";

const ALL_STATUSES: PromiseStatus[] = [
  "not_started",
  "in_progress",
  "completed",
  "failed",
  "delayed",
  "partial",
];

const ALL_CATEGORIES = [
  "Gazdaság",
  "Oktatás",
  "Egészségügy",
  "Jogállamiság",
  "Környezet",
  "Infrastruktúra",
  "Európai Unió",
  "Sajtószabadság",
];

export function FilterBar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get("status") as PromiseStatus | null;
  const currentCategory = searchParams.get("category");
  const currentSourceType = searchParams.get("sourceType") as
    | "program"
    | "statement"
    | null;
  const currentSearch = searchParams.get("q") ?? "";

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.replace(`/?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const toggleStatus = (status: PromiseStatus) => {
    updateParam("status", currentStatus === status ? null : status);
  };

  const toggleSourceType = (type: "program" | "statement") => {
    updateParam("sourceType", currentSourceType === type ? null : type);
  };

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          placeholder="Keresés az ígéretek között…"
          defaultValue={currentSearch}
          onChange={(e) => updateParam("q", e.target.value || null)}
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Status filter chips */}
      <div className="flex flex-wrap gap-2">
        {ALL_STATUSES.map((status) => (
          <button
            key={status}
            onClick={() => toggleStatus(status)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              currentStatus === status
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {statusLabel(status)}
          </button>
        ))}
      </div>

      {/* Category + source type row */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={currentCategory ?? ""}
          onChange={(e) => updateParam("category", e.target.value || null)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="">Minden témakör</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="flex rounded-lg border border-slate-200 bg-white overflow-hidden text-xs font-medium">
          {(["program", "statement"] as const).map((type) => (
            <button
              key={type}
              onClick={() => toggleSourceType(type)}
              className={`px-3 py-1.5 transition-colors ${
                currentSourceType === type
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {type === "program" ? "Pártprogram" : "Nyilatkozat"}
            </button>
          ))}
        </div>

        {(currentStatus || currentCategory || currentSourceType || currentSearch) && (
          <button
            onClick={() => router.replace("/", { scroll: false })}
            className="text-xs text-slate-400 hover:text-slate-700 transition-colors"
          >
            Szűrők törlése ✕
          </button>
        )}
      </div>
    </div>
  );
}
