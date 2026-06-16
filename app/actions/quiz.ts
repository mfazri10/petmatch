"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { QuizAnswers } from "@/lib/types"

export async function saveQuizAnswers(answers: QuizAnswers) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "not-authenticated" as const }

  const { error } = await supabase
    .from("profiles")
    .update({ quiz_answers: answers, quiz_completed: true })
    .eq("id", user.id)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/dashboard")
  revalidatePath("/pets")
  return { ok: true as const }
}
