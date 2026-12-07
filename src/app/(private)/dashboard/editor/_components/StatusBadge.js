import { STATUS_STYLES } from "@/constants/noteStatus";

// Status badge
export function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || {
    label: status || "Unknown",
    className: "bg-gray-100 text-gray-600 ring-gray-500/20",
    icon: AlertCircle,
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${config.className}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
}
