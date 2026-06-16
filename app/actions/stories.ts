"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createStory(form: {
  title: string
  content: string
  petName: string
  species: string
  tags: string[]
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "You must be signed in to share a story." }

  const { data: profile } = await supabase.from("profiles").select("name, avatar").eq("id", user.id).single()

  const { error } = await supabase.from("stories").insert({
    author_id: user.id,
    author_name: profile?.name ?? "Anonymous",
    author_avatar: profile?.avatar ?? null,
    title: form.title,
    content: form.content,
    pet_name: form.petName,
    species: form.species,
    tags: form.tags,
  })
  if (error) return { error: error.message }
  revalidatePath("/community")
  return { success: true }
}
