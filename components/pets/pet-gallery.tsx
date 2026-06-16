"use client"

import { useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { FavoriteButton } from "@/components/favorite-button"
import { Badge } from "@/components/ui/badge"
import type { Pet } from "@/lib/types"

export function PetGallery({ pet, isFavorite }: { pet: Pet; isFavorite: boolean }) {
  const photos = pet.photos.length ? pet.photos : ["/placeholder.svg"]
  const [active, setActive] = useState(0)

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border">
        <Image src={photos[active] || "/placeholder.svg"} alt={pet.name} fill priority className="object-cover" />
        <div className="absolute right-4 top-4">
          <FavoriteButton petId={pet.id} initial={isFavorite} />
        </div>
        {pet.status !== "available" && (
          <Badge className="absolute left-4 top-4 border-0 bg-bg/80 capitalize text-foreground">{pet.status}</Badge>
        )}
      </div>
      {photos.length > 1 && (
        <div className="flex gap-3">
          {photos.map((photo, i) => (
            <button
              key={photo}
              onClick={() => setActive(i)}
              className={cn(
                "relative h-20 w-20 overflow-hidden rounded-lg border transition-colors",
                active === i ? "border-accent" : "border-border opacity-70 hover:opacity-100",
              )}
            >
              <Image src={photo || "/placeholder.svg"} alt={`${pet.name} photo ${i + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
