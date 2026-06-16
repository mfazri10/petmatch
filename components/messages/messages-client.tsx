"use client"

import { useState, useRef, useEffect, useTransition } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Send, MessageCircle, ArrowLeft } from "lucide-react"
import { sendMessage } from "@/app/actions/messages"
import { createClient } from "@/lib/supabase/client"
import type { Profile } from "@/lib/types"

type Conversation = any

function partnerName(c: Conversation, userId: string) {
  // if I'm the adopter, partner is the shelter; otherwise the adopter
  if (c.adopter_id === userId) return c.shelters?.name ?? "Shelter"
  return c.adopter?.name ?? "Adopter"
}

export function MessagesClient({
  conversations,
  initialActiveId,
  initialMessages,
  userId,
  profile,
}: {
  conversations: Conversation[]
  initialActiveId: string | null
  initialMessages: any[]
  userId: string
  profile: Profile
}) {
  const router = useRouter()
  const [activeId, setActiveId] = useState<string | null>(initialActiveId)
  const [messages, setMessages] = useState<any[]>(initialMessages)
  const [draft, setDraft] = useState("")
  const [isPending, startTransition] = useTransition()
  const [showThreadMobile, setShowThreadMobile] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const active = conversations.find((c) => c.id === activeId)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [messages])

  // realtime subscription for active conversation
  useEffect(() => {
    if (!activeId) return
    const supabase = createClient()
    const channel = supabase
      .channel(`messages:${activeId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${activeId}` },
        (payload) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === (payload.new as any).id)) return prev
            return [...prev, payload.new]
          })
        },
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [activeId])

  async function selectConversation(id: string) {
    setActiveId(id)
    setShowThreadMobile(true)
    const supabase = createClient()
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true })
    setMessages(data ?? [])
    router.replace(`/messages?c=${id}`)
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const content = draft.trim()
    if (!content || !activeId) return
    setDraft("")
    // optimistic
    const optimistic = {
      id: `tmp-${Date.now()}`,
      conversation_id: activeId,
      sender_id: userId,
      content,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, optimistic])
    startTransition(async () => {
      await sendMessage(activeId, content)
    })
  }

  return (
    <div className="mx-auto flex h-full max-w-6xl">
      {/* Conversation list */}
      <aside
        className={cn(
          "w-full border-r border-border md:block md:w-80",
          showThreadMobile ? "hidden" : "block",
        )}
      >
        <div className="border-b border-border px-4 py-4">
          <h1 className="font-serif text-xl text-foreground">Messages</h1>
        </div>
        <div className="overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No conversations yet. Start one from a pet&apos;s profile.
            </p>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => selectConversation(c.id)}
                className={cn(
                  "flex w-full items-center gap-3 border-b border-border/50 px-4 py-3 text-left transition-colors hover:bg-surface-hover",
                  activeId === c.id && "bg-surface-hover",
                )}
              >
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-accent/15 text-accent">
                    {partnerName(c, userId).charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-foreground">{partnerName(c, userId)}</p>
                  <p className="truncate text-sm text-muted-foreground">{c.last_message ?? "New conversation"}</p>
                </div>
                {c.pets?.photos?.[0] && (
                  <Image
                    src={c.pets.photos[0]}
                    alt={c.pets.name}
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded-md object-cover"
                  />
                )}
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Thread */}
      <section
        className={cn(
          "flex flex-1 flex-col",
          showThreadMobile ? "flex" : "hidden md:flex",
        )}
      >
        {active ? (
          <>
            <header className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setShowThreadMobile(false)}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-accent/15 text-accent">
                  {partnerName(active, userId).charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">{partnerName(active, userId)}</p>
                {active.pets?.name && (
                  <p className="text-xs text-muted-foreground">About {active.pets.name}</p>
                )}
              </div>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-6">
              {messages.map((m) => {
                const mine = m.sender_id === userId
                return (
                  <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[75%] rounded-2xl px-4 py-2 text-sm",
                        mine
                          ? "rounded-br-sm bg-accent text-accent-foreground"
                          : "rounded-bl-sm bg-card text-foreground",
                      )}
                    >
                      {m.content}
                    </div>
                  </div>
                )
              })}
            </div>

            <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-border px-4 py-3">
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type a message..."
                className="flex-1"
              />
              <Button
                type="submit"
                size="icon"
                disabled={isPending || !draft.trim()}
                className="bg-accent text-accent-foreground hover:bg-accent-hover"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
              <MessageCircle className="h-6 w-6" />
            </div>
            <p className="mt-4 font-serif text-xl text-foreground">Select a conversation</p>
            <p className="mt-1 text-sm text-muted-foreground">Choose a conversation to start chatting.</p>
          </div>
        )}
      </section>
    </div>
  )
}
