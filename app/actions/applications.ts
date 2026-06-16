"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function submitApplication(petId: string, shelterId: string | null, answers: Record<string, string>) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "You must be signed in to apply." }

  const { error } = await supabase.from("applications").insert({
    pet_id: petId,
    shelter_id: shelterId,
    applicant_id: user.id,
    status: "pending",
    answers,
  })
  if (error) return { error: error.message }

  revalidatePath("/dashboard")
  return { success: true }
}

export async function updateApplicationStatus(applicationId: string, status: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { error } = await supabase.from("applications").update({ status, updated_at: new Date().toISOString() }).eq("id", applicationId)
  if (error) return { error: error.message }
  revalidatePath("/shelter")
  return { success: true }
}
