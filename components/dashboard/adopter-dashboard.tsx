"use client"

import Link from "next/link"
import Image from "next/image"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PetCard } from "@/components/pet-card"
import { StatusBadge } from "@/components/status-badge"
import { Heart, FileText, MessageCircle, Sparkles, PawPrint } from "lucide-react"
import type { Pet, Profile } from "@/lib/types"

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  if (days < 30) return `${days} days ago`
  return new Date(date).toLocaleDateString()
}

export function AdopterDashboard({
  profile,
  favorites,
  applications,
  conversations,
  hasQuiz,
}: {
  profile: Profile
  favorites: Pet[]
  applications: any[]
  conversations: any[]
  hasQuiz: boolean
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-accent/30">
            <AvatarImage src={profile.avatar ?? undefined} alt={profile.name} />
            <AvatarFallback className="bg-accent/15 text-accent text-lg font-semibold">
              {profile.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Welcome back</p>
            <h1 className="font-serif text-3xl text-foreground">{profile.name}</h1>
          </div>
        </div>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent-hover">
          <Link href={hasQuiz ? "/quiz/results" : "/quiz"}>
            <Sparkles className="mr-2 h-4 w-4" />
            {hasQuiz ? "View My Matches" : "Take the Quiz"}
          </Link>
        </Button>
      </div>

      {/* Stat cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: Heart, label: "Saved Pets", value: favorites.length },
          { icon: FileText, label: "Applications", value: applications.length },
          { icon: MessageCircle, label: "Conversations", value: conversations.length },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-serif text-2xl text-foreground">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="favorites" className="mt-10">
        <TabsList className="bg-card">
          <TabsTrigger value="favorites">Saved</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
        </TabsList>

        {/* Favorites */}
        <TabsContent value="favorites" className="mt-6">
          {favorites.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No saved pets yet"
              body="Browse pets and tap the heart to save your favorites here."
              cta={{ href: "/pets", label: "Browse Pets" }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((pet, i) => (
                <PetCard key={pet.id} pet={pet} initialFavorited index={i} />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Applications */}
        <TabsContent value="applications" className="mt-6">
          {applications.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No applications yet"
              body="When you apply to adopt a pet, you can track its status here."
              cta={{ href: "/pets", label: "Find a Pet" }}
            />
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <Link
                  key={app.id}
                  href={`/pets/${app.pet_id}`}
                  className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-surface-hover"
                >
                  <Image
                    src={app.pets?.photos?.[0] ?? "/placeholder.svg"}
                    alt={app.pets?.name ?? "Pet"}
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-serif text-lg text-foreground">{app.pets?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {app.shelters?.name} · Applied {timeAgo(app.submitted_at)}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Messages */}
        <TabsContent value="messages" className="mt-6">
          {conversations.length === 0 ? (
            <EmptyState
              icon={MessageCircle}
              title="No conversations yet"
              body="Start a conversation with a shelter from any pet's profile."
              cta={{ href: "/pets", label: "Browse Pets" }}
            />
          ) : (
            <div className="space-y-3">
              {conversations.map((c) => (
                <Link
                  key={c.id}
                  href={`/messages?c=${c.id}`}
                  className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-surface-hover"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                    <PawPrint className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{c.shelters?.name ?? "Shelter"}</p>
                    <p className="line-clamp-1 text-sm text-muted-foreground">
                      {c.last_message ?? "Start the conversation"}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{timeAgo(c.last_message_at)}</span>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function EmptyState({
  icon: Icon,
  title,
  body,
  cta,
}: {
  icon: any
  title: string
  body: string
  cta: { href: string; label: string }
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-serif text-xl text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      <Button asChild className="mt-5 bg-accent text-accent-foreground hover:bg-accent-hover">
        <Link href={cta.href}>{cta.label}</Link>
      </Button>
    </div>
  )
}
