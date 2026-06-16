"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { cn } from "@/lib/utils"
import { toggleFavorite } from "@/app/actions/favorites"

export function FavoriteButton({
  petId,
  initial = false,
  className,
}: {
  petId: string
  initial?: boolean
  className?: string
}) {
  const [favorited, setFavorited] = useState(initial)
  const [pending, setPending] = useState(false)

  async function onClick() {
    setFavorited((f) => !f)
    setPending(true)
    try {
      await toggleFavorite(petId)
    } catch {
      setFavorited((f) => !f)
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={favorited}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full bg-bg/70 backdrop-blur transition-colors hover:bg-bg",
        className,
      )}
    >
      <Heart className={cn("h-5 w-5 transition-colors", favorited ? "fill-terracotta text-terracotta" : "text-foreground")} />
    </button>
  )
}
