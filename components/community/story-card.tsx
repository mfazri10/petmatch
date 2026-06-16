"use client"

import { useState } from "react"
import Image from "next/image"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Heart, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Story } from "@/lib/types"

export function StoryCard({ story, priority }: { story: Story; priority?: boolean }) {
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(story.likes)

  function toggleLike() {
    setLiked((l) => {
      setLikes((n) => (l ? n - 1 : n + 1))
      return !l
    })
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-accent/40">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={story.photos[0] ?? "/placeholder.svg"}
          alt={story.title}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-1.5">
          {story.tags.slice(0, 2).map((t) => (
            <span key={t} className="font-mono text-xs text-accent">
              {t}
            </span>
          ))}
        </div>
        <h3 className="mt-2 font-serif text-xl text-foreground">{story.title}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">{story.content}</p>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <div className="flex items-center gap-2">
            <Avatar className="h-7 w-7">
              <AvatarImage src={story.authorAvatar ?? undefined} alt={story.authorName} />
              <AvatarFallback className="bg-accent/15 text-xs text-accent">
                {story.authorName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">{story.authorName}</span>
          </div>
          <div className="flex items-center gap-3 text-muted-foreground">
            <button onClick={toggleLike} className="flex items-center gap-1 text-sm transition-colors hover:text-accent">
              <Heart className={cn("h-4 w-4", liked && "fill-accent text-accent")} />
              {likes}
            </button>
            <span className="flex items-center gap-1 text-sm">
              <MessageCircle className="h-4 w-4" />
              {story.comments}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}
