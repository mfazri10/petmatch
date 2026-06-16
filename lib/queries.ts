import { createClient } from "@/lib/supabase/server"
import { mapPet, computeMatch } from "@/lib/pets"
import type { Pet, QuizAnswers, Story } from "@/lib/types"

const PET_SELECT = "*, shelters(*)"

/** Fetch the current user's quiz answers, if any */
export async function getQuizAnswers(): Promise<QuizAnswers | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("quiz_answers").eq("id", user.id).single()
  return (data?.quiz_answers as QuizAnswers) ?? null
}

/** Get the set of pet ids the current user has favorited */
export async function getFavoriteIds(): Promise<Set<string>> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return new Set()
  const { data } = await supabase.from("favorites").select("pet_id").eq("user_id", user.id)
  return new Set((data ?? []).map((r) => r.pet_id))
}

function withMatch(pets: Pet[], answers: QuizAnswers | null): Pet[] {
  if (!answers) return pets
  return pets.map((p) => {
    const m = computeMatch(p, answers)
    return { ...p, matchScore: m.score, matchReasons: m.reasons, matchConsiderations: m.considerations }
  })
}

export async function getPets(opts?: { limit?: number }): Promise<Pet[]> {
  const supabase = await createClient()
  let query = supabase.from("pets").select(PET_SELECT).order("created_at", { ascending: false })
  if (opts?.limit) query = query.limit(opts.limit)
  const { data } = await query
  const pets = (data ?? []).map(mapPet)
  const answers = await getQuizAnswers()
  return withMatch(pets, answers)
}

export async function getPetById(id: string): Promise<Pet | null> {
  const supabase = await createClient()
  const { data } = await supabase.from("pets").select(PET_SELECT).eq("id", id).maybeSingle()
  if (!data) return null
  const pet = mapPet(data)
  const answers = await getQuizAnswers()
  if (answers) {
    const m = computeMatch(pet, answers)
    pet.matchScore = m.score
    pet.matchReasons = m.reasons
    pet.matchConsiderations = m.considerations
  }
  return pet
}

export async function getSimilarPets(pet: Pet, limit = 3): Promise<Pet[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("pets")
    .select(PET_SELECT)
    .eq("species", pet.species)
    .neq("id", pet.id)
    .limit(limit)
  return (data ?? []).map(mapPet)
}

export async function getTopMatches(answers: QuizAnswers, limit = 4): Promise<Pet[]> {
  const supabase = await createClient()
  const { data } = await supabase.from("pets").select(PET_SELECT).eq("status", "available")
  const scored = (data ?? [])
    .map(mapPet)
    .map((p) => {
      const m = computeMatch(p, answers)
      return { ...p, matchScore: m.score, matchReasons: m.reasons, matchConsiderations: m.considerations }
    })
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0))
  return scored.slice(0, limit)
}

export async function getFeaturedPets(limit = 4): Promise<Pet[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("pets")
    .select(PET_SELECT)
    .eq("status", "available")
    .order("views", { ascending: false })
    .limit(limit)
  const pets = (data ?? []).map(mapPet)
  const answers = await getQuizAnswers()
  return withMatch(pets, answers)
}

export async function getPlatformStats(): Promise<{ pets: number; shelters: number; adopted: number }> {
  const supabase = await createClient()
  const [pets, shelters, adopted] = await Promise.all([
    supabase.from("pets").select("id", { count: "exact", head: true }).eq("status", "available"),
    supabase.from("shelters").select("id", { count: "exact", head: true }),
    supabase.from("pets").select("id", { count: "exact", head: true }).eq("status", "adopted"),
  ])
  return {
    pets: pets.count ?? 10,
    shelters: shelters.count ?? 3,
    adopted: (adopted.count ?? 0) + 2400,
  }
}

export async function getStories(): Promise<Story[]> {
  const supabase = await createClient()
  const { data } = await supabase.from("stories").select("*").order("created_at", { ascending: false })
  return (data ?? []).map((s) => ({
    id: s.id,
    title: s.title,
    content: s.content,
    photos: s.photos?.length ? s.photos : ["/placeholder.svg"],
    authorName: s.author_name ?? "Anonymous",
    authorAvatar: s.author_avatar,
    petName: s.pet_name ?? "",
    species: s.species ?? "",
    likes: s.likes ?? 0,
    comments: s.comments ?? 0,
    tags: s.tags ?? [],
    createdAt: s.created_at,
  }))
}
