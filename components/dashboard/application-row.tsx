"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { updateApplicationStatus } from "@/app/actions/applications"
import { toast } from "sonner"
import { Check, X } from "lucide-react"

export function ApplicationRow({ app }: { app: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const applicant = app.applicant ?? {}
  const answers = (app.answers ?? {}) as Record<string, string>

  async function setStatus(status: string) {
    setLoading(true)
    const res = await updateApplicationStatus(app.id, status)
    setLoading(false)
    if (res?.error) toast.error(res.error)
    else {
      toast.success(`Application ${status}`)
      router.refresh()
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Image
            src={app.pets?.photos?.[0] ?? "/placeholder.svg"}
            alt={app.pets?.name ?? "Pet"}
            width={56}
            height={56}
            className="h-14 w-14 rounded-lg object-cover"
          />
          <div>
            <p className="font-medium text-foreground">
              {applicant.name ?? "Applicant"} <span className="text-muted-foreground">→ {app.pets?.name}</span>
            </p>
            <p className="text-sm text-muted-foreground">{applicant.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={app.status} />
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="border-border">
                View
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">
                  Application for {app.pets?.name}
                </DialogTitle>
              </DialogHeader>
              <dl className="mt-2 divide-y divide-border">
                {Object.entries(answers).map(([k, v]) => (
                  <div key={k} className="flex gap-4 py-2 text-sm">
                    <dt className="w-32 shrink-0 capitalize text-muted-foreground">{k.replace(/([A-Z])/g, " $1")}</dt>
                    <dd className="text-foreground">{v || "—"}</dd>
                  </div>
                ))}
              </dl>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {(app.status === "pending" || app.status === "reviewing") && (
        <div className="mt-4 flex gap-2 border-t border-border pt-4">
          <Button
            size="sm"
            onClick={() => setStatus("approved")}
            disabled={loading}
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <Check className="mr-1 h-4 w-4" /> Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setStatus("reviewing")}
            disabled={loading}
            className="border-border"
          >
            Mark Reviewing
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setStatus("rejected")}
            disabled={loading}
            className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <X className="mr-1 h-4 w-4" /> Decline
          </Button>
        </div>
      )}
    </div>
  )
}
