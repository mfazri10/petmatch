"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createShelter(form: { name: string; city: string }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { error } = await supabase.from("shelters").insert({
    owner_id: user.id,
    name: form.name,
    city: form.city,
  })
  if (error) return { error: error.message }
  revalidatePath("/shelter")
  return { success: true }
}

export async function createPet(form: {
  shelterId: string
  name: string
  species: string
  breed: string
  ageMonths: number
  gender: string
  size: string
  description: string
  photo: string
  personalityTags: string[]
  goodWith: string[]
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { error } = await supabase.from("pets").insert({
    shelter_id: form.shelterId,
    name: form.name,
    species: form.species,
    breed: form.breed,
    age_months: form.ageMonths,
    gender: form.gender,
    size: form.size,
    description: form.description,
    photos: form.photo ? [form.photo] : [],
    personality_tags: form.personalityTags,
    good_with: form.goodWith,
  })
  if (error) return { error: error.message }
  revalidatePath("/shelter")
  return { success: true }
}

export async function updatePetStatus(petId: string, status: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("pets").update({ status }).eq("id", petId)
  if (error) return { error: error.message }
  revalidatePath("/shelter")
  return { success: true }
}
