"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Heart, MapPin, BadgeCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toggleFavorite } from "@/app/actions/favorites"
import type { Pet } from "@/lib/types"

export function PetCard({
  pet,
  initialFavorited = false,
  ctaLabel = "Meet Me",
  index = 0,
}: {
  pet: Pet
  initialFavorited?: boolean
  ctaLabel?: string
  index?: number
}) {
  const [favorited, setFavorited] = useState(initialFavorited)
  const [pending, setPending] = useState(false)

  const onFav = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setFavorited((f) => !f)
    setPending(true)
    try {
      await toggleFavorite(pet.id)
    } catch {
      setFavorited((f) => !f)
    } finally {
      setPending(false)
    }
  }

  return (
    <Link
      href={`/pets/${pet.id}`}
      className="group block animate-fade-in-up"
      style={{ animationDelay: `${Math.min(index * 0.06, 0.4)}s`, animationFillMode: "both" }}
    >
      <article className="overflow-hidden rounded-xl border border-border bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-accent/40 hover:warm-shadow-lg">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={pet.photos[0] || "/placeholder.svg"}
            alt={`${pet.name}, a ${pet.breed}`}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <button
            type="button"
            onClick={onFav}
            disabled={pending}
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={favorited}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#0d0d0d]/70 backdrop-blur transition-colors hover:bg-[#0d0d0d]"
          >
            <Heart className={cn("h-4 w-4 transition-colors", favorited ? "fill-terracotta text-terracotta" : "text-text-primary")} />
          </button>
          {typeof pet.matchScore === "number" && pet.matchScore > 0 && (
            <Badge className="absolute left-3 top-3 border-0 bg-accent text-[#0d0d0d]">{pet.matchScore}% Match</Badge>
          )}
          {pet.status !== "available" && (
            <Badge className="absolute bottom-3 left-3 border-0 bg-[#0d0d0d]/80 capitalize text-text-primary">{pet.status}</Badge>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-lg font-semibold leading-tight">{pet.name}</h3>
            <span className="shrink-0 text-xs text-muted-foreground">{pet.ageDisplay}</span>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {pet.breed} · {pet.size}
          </p>
          <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {pet.shelter.name}
            {pet.shelter.verified && <BadgeCheck className="h-3 w-3 text-sage" />}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {pet.personalityTags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-full bg-surface-hover px-2.5 py-0.5 text-xs text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
          <Button className="mt-4 w-full bg-accent text-[#0d0d0d] hover:bg-accent-hover" size="sm">
            {ctaLabel}
          </Button>
        </div>
      </article>
    </Link>
  )
}
