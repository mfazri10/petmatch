import { createClient } from "@/lib/supabase/server"
import type { Profile } from "@/lib/types"

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!data) {
    return {
      id: user.id,
      name: (user.user_metadata?.name as string) ?? user.email?.split("@")[0] ?? "Friend",
      email: user.email ?? "",
      avatar: (user.user_metadata?.avatar as string) ?? null,
      role: (user.user_metadata?.role as "adopter" | "shelter") ?? "adopter",
      quizCompleted: false,
      city: null,
      phone: null,
    }
  }

  return {
    id: data.id,
    name: data.name ?? "Friend",
    email: data.email ?? user.email ?? "",
    avatar: data.avatar,
    role: data.role,
    quizCompleted: data.quiz_completed,
    city: data.city,
    phone: data.phone,
  }
}

export async function getShelterForOwner(userId: string) {
  const supabase = await createClient()
  const { data } = await supabase.from("shelters").select("*").eq("owner_id", userId).maybeSingle()
  return data
}
