export default function StatusBadge({ status }: { status: string }) {
  const color =
    status === "active" || status === "accepted"
      ? "bg-success/10 text-green-700 dark:text-success"
      : status === "suspended"
        ? "bg-danger/10 text-danger"
        : status === "pending"
          ? "bg-warning/10 text-amber-700 dark:text-warning"
          : "bg-muted/10 text-muted";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${color}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
