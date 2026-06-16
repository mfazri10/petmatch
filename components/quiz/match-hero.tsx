import Image from "next/image"
import Link from "next/link"
import { Check, AlertCircle, ArrowRight, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MatchRing } from "@/components/match-ring"
import { FavoriteButton } from "@/components/favorite-button"
import type { Pet } from "@/lib/types"

export function MatchHero({ pet, isFavorite }: { pet: Pet; isFavorite: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-0 overflow-hidden rounded-2xl border border-border bg-surface warm-shadow-lg lg:grid-cols-2">
      <div className="relative aspect-[4/3] lg:aspect-auto">
        <Image src={pet.photos[0] || "/placeholder.svg"} alt={pet.name} fill className="object-cover" />
        <div className="absolute left-4 top-4">
          <FavoriteButton petId={pet.id} initial={isFavorite} />
        </div>
        <span className="absolute bottom-4 left-4 rounded-pill bg-accent px-4 py-1.5 text-sm font-semibold text-primary-foreground">
          Top match
        </span>
      </div>

      <div className="flex flex-col gap-5 p-6 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-semibold">{pet.name}</h2>
            <p className="mt-1 text-muted-foreground">
              {pet.breed} · {pet.ageDisplay} · {pet.gender}
            </p>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              {pet.shelter.name}, {pet.shelter.city}
            </p>
          </div>
          <MatchRing score={pet.matchScore ?? 0} size={88} />
        </div>

        {pet.matchReasons && pet.matchReasons.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Why you match</p>
            <ul className="flex flex-col gap-2">
              {pet.matchReasons.map((r) => (
                <li key={r} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {pet.matchConsiderations && pet.matchConsiderations.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Things to consider</p>
            <ul className="flex flex-col gap-2">
              {pet.matchConsiderations.map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button asChild size="lg" className="mt-auto w-fit rounded-pill font-medium">
          <Link href={`/pets/${pet.id}`}>
            Meet {pet.name}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  )
}
