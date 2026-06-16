import { redirect } from "next/navigation"
import { getCurrentProfile } from "@/lib/auth"
import { getConversationsForUser, getMessages } from "@/lib/queries"
import { MessagesClient } from "@/components/messages/messages-client"

export const metadata = { title: "Messages | PetMatch" }

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const profile = await getCurrentProfile()
  if (!profile) redirect("/login?redirect=/messages")

  const { c } = await searchParams
  const { conversations, userId } = await getConversationsForUser()

  const activeId = c ?? conversations[0]?.id ?? null
  const messages = activeId ? await getMessages(activeId) : []

  return (
    <MessagesClient
      conversations={conversations}
      initialActiveId={activeId}
      initialMessages={messages}
      userId={userId!}
      profile={profile}
    />
  )
}
