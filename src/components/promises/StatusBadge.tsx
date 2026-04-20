type PromiseStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "failed"
  | "delayed"
  | "partial";

const STATUS_CONFIG: Record<
  PromiseStatus,
  { label: string; className: string }
> = {
  not_started: {
    label: "Nem kezdett el",
    className: "bg-gray-100 text-gray-600 border border-gray-200",
  },
  in_progress: {
    label: "Folyamatban",
    className: "bg-blue-50 text-blue-700 border border-blue-200",
  },
  completed: {
    label: "Teljesítve",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  failed: {
    label: "Sikertelen",
    className: "bg-red-50 text-red-700 border border-red-200",
  },
  delayed: {
    label: "Késik",
    className: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  partial: {
    label: "Részben teljesítve",
    className: "bg-orange-50 text-orange-700 border border-orange-200",
  },
};

export const STATUS_BORDER: Record<PromiseStatus, string> = {
  not_started: "border-l-gray-300",
  in_progress: "border-l-blue-500",
  completed: "border-l-emerald-500",
  failed: "border-l-red-500",
  delayed: "border-l-amber-500",
  partial: "border-l-orange-400",
};

export function StatusBadge({ status }: { status: PromiseStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

export function statusLabel(status: PromiseStatus): string {
  return STATUS_CONFIG[status]?.label ?? status;
}
