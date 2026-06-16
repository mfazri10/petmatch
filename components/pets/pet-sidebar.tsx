"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { BadgeCheck, Check, AlertCircle, MapPin, Star, Clock, MessageCircle, Loader2, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MatchRing } from "@/components/match-ring"
import { startConversation } from "@/app/actions/messages"
import type { Pet } from "@/lib/types"

export function PetSidebar({ pet, isAuthed }: { pet: Pet; isAuthed: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const hasMatch = typeof pet.matchScore === "number" && pet.matchScore > 0

  async function handleMessage() {
    if (!isAuthed) {
      router.push(`/login?next=/pets/${pet.id}`)
      return
    }
    setLoading(true)
    const res = await startConversation(pet.id, pet.shelter.id)
    if (res.ok) {
      router.push(`/messages?c=${res.conversationId}`)
    } else if (res.error === "not-authenticated") {
      router.push(`/login?next=/pets/${pet.id}`)
    } else {
      setLoading(false)
    }
  }

  return (
    <div className="lg:sticky lg:top-24 lg:self-start">
      <div className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 warm-shadow">
        {hasMatch ? (
          <div className="flex items-center gap-4">
            <MatchRing score={pet.matchScore ?? 0} size={80} />
            <div>
              <p className="font-medium">Great compatibility</p>
              <p className="text-sm text-muted-foreground">Based on your quiz answers</p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm">
            <Link href="/quiz" className="font-medium text-accent hover:underline">
              Take the quiz
            </Link>{" "}
            to see how well you and {pet.name} match.
          </div>
        )}

        {hasMatch && pet.matchReasons && pet.matchReasons.length > 0 && (
          <ul className="flex flex-col gap-2">
            {pet.matchReasons.slice(0, 3).map((r) => (
              <li key={r} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                <span>{r}</span>
              </li>
            ))}
            {pet.matchConsiderations?.slice(0, 1).map((c) => (
              <li key={c} className="flex items-start gap-2 text-sm text-muted-foreground">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-col gap-3">
          <Button asChild size="lg" className="rounded-pill font-medium" disabled={pet.status !== "available"}>
            <Link href={`/pets/${pet.id}/apply`}>
              <FileText className="h-4 w-4" />
              {pet.status === "available" ? `Apply to adopt ${pet.name}` : "Not available"}
            </Link>
          </Button>
          <Button
            onClick={handleMessage}
            disabled={loading}
            size="lg"
            variant="outline"
            className="rounded-pill border-border bg-transparent font-medium"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
            Message shelter
          </Button>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Listed by</p>
        <div className="flex items-center gap-2">
          <h3 className="font-serif text-lg font-semibold">{pet.shelter.name}</h3>
          {pet.shelter.verified && <BadgeCheck className="h-5 w-5 text-sage" />}
        </div>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {pet.shelter.city}
          </span>
          <span className="flex items-center gap-2">
            <Star className="h-4 w-4 text-accent" />
            {pet.shelter.rating.toFixed(1)} rating
          </span>
          <span className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            {pet.shelter.responseTime}
          </span>
        </div>
      </div>
    </div>
  )
}
