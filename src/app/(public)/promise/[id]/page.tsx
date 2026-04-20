"use client";

import { useQuery } from "convex/react";
import { use } from "react";
import Link from "next/link";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { PromiseDetail } from "@/components/promises/PromiseDetail";

function PromiseDetailPage({ id }: { id: Id<"promises"> }) {
  const promise = useQuery(api.promises.getPromiseById, { id });
  const updates = useQuery(api.statusUpdates.getStatusUpdatesByPromiseId, { promiseId: id });

  // Loading state
  if (promise === undefined || updates === undefined) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-slate-900 px-4 py-4">
          <div className="mx-auto max-w-5xl">
            <div className="h-4 w-40 animate-pulse rounded bg-slate-700" />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-10 space-y-6">
          <div className="space-y-3">
            <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
            <div className="space-y-4">
              <div className="h-40 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-60 animate-pulse rounded-xl bg-slate-200" />
            </div>
            <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
          </div>
        </main>
      </div>
    );
  }

  // 404 state
  if (promise === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4 text-center px-4">
        <p className="text-5xl">🔍</p>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Ez az ígéret nem található
        </h1>
        <p className="text-sm text-slate-500">
          Lehet, hogy törölték, vagy az azonosító helytelen.
        </p>
        <Link
          href="/"
          className="mt-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-700 transition-colors"
        >
          Vissza a főoldalra
        </Link>
      </div>
    );
  }

  return <PromiseDetail promise={promise} updates={updates} />;
}

export default function PromisePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <PromiseDetailPage id={id as Id<"promises">} />;
}
