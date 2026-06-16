"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

/** Find or create a conversation between the current adopter and a pet's shelter */
export async function startConversation(petId: string, shelterId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, error: "not-authenticated" }

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("adopter_id", user.id)
    .eq("shelter_id", shelterId)
    .eq("pet_id", petId)
    .maybeSingle()

  if (existing) return { ok: true as const, conversationId: existing.id }

  const { data, error } = await supabase
    .from("conversations")
    .insert({
      adopter_id: user.id,
      shelter_id: shelterId,
      pet_id: petId,
      last_message: "Conversation started",
    })
    .select("id")
    .single()

  if (error) return { ok: false as const, error: error.message }
  revalidatePath("/messages")
  return { ok: true as const, conversationId: data.id }
}

export async function sendMessage(conversationId: string, content: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, error: "not-authenticated" }
  if (!content.trim()) return { ok: false as const, error: "empty" }

  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    content: content.trim(),
  })
  if (error) return { ok: false as const, error: error.message }

  await supabase
    .from("conversations")
    .update({ last_message: content.trim(), last_message_at: new Date().toISOString() })
    .eq("id", conversationId)

  revalidatePath(`/messages/${conversationId}`)
  revalidatePath("/messages")
  return { ok: true as const }
}
