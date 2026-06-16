"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function toggleFavorite(petId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data: existing } = await supabase
    .from("favorites")
    .select("pet_id")
    .eq("user_id", user.id)
    .eq("pet_id", petId)
    .maybeSingle()

  if (existing) {
    await supabase.from("favorites").delete().eq("user_id", user.id).eq("pet_id", petId)
  } else {
    await supabase.from("favorites").insert({ user_id: user.id, pet_id: petId })
  }

  revalidatePath("/dashboard/favorites")
  return { favorited: !existing }
}
