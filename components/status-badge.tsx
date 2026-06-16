import { cn } from "@/lib/utils"
import type { ApplicationStatus } from "@/lib/types"

const STYLES: Record<ApplicationStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  reviewing: { label: "Under Review", className: "bg-sky-500/15 text-sky-400 border-sky-500/30" },
  approved: { label: "Approved", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  rejected: { label: "Not Selected", className: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
  withdrawn: { label: "Withdrawn", className: "bg-muted text-muted-foreground border-border" },
}

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  const s = STYLES[status] ?? STYLES.pending
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium font-mono uppercase tracking-wide",
        s.className,
        className,
      )}
    >
      {s.label}
    </span>
  )
}
