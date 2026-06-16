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

export async function getFavoritePets(): Promise<Pet[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []
  const { data } = await supabase
    .from("favorites")
    .select(`pet:pets(${PET_SELECT})`)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
  const pets = (data ?? []).map((r: any) => mapPet(r.pet)).filter(Boolean)
  const answers = await getQuizAnswers()
  return withMatch(pets, answers)
}

export async function getMyApplications() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []
  const { data } = await supabase
    .from("applications")
    .select("*, pets(*), shelters(*)")
    .eq("applicant_id", user.id)
    .order("submitted_at", { ascending: false })
  return data ?? []
}

export async function getMyConversations() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []
  const { data } = await supabase
    .from("conversations")
    .select("*, pets(*), shelters(*)")
    .or(`adopter_id.eq.${user.id}`)
    .order("last_message_at", { ascending: false })
  return data ?? []
}

export async function getShelterPets(shelterId: string): Promise<Pet[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("pets")
    .select(PET_SELECT)
    .eq("shelter_id", shelterId)
    .order("created_at", { ascending: false })
  return (data ?? []).map(mapPet)
}

export async function getShelterApplications(shelterId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("applications")
    .select("*, pets(*)")
    .eq("shelter_id", shelterId)
    .order("submitted_at", { ascending: false })
  const apps = data ?? []
  const applicantIds = [...new Set(apps.map((a: any) => a.applicant_id))]
  const profileMap = await getProfileMap(applicantIds)
  return apps.map((a: any) => ({ ...a, applicant: profileMap[a.applicant_id] ?? null }))
}

export async function getShelterConversations(shelterId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("conversations")
    .select("*, pets(*)")
    .eq("shelter_id", shelterId)
    .order("last_message_at", { ascending: false })
  const convs = data ?? []
  const adopterIds = [...new Set(convs.map((c: any) => c.adopter_id))]
  const profileMap = await getProfileMap(adopterIds)
  return convs.map((c: any) => ({ ...c, adopter: profileMap[c.adopter_id] ?? null }))
}

async function getProfileMap(ids: string[]): Promise<Record<string, { name: string; email: string; city: string | null }>> {
  if (!ids.length) return {}
  const supabase = await createClient()
  const { data } = await supabase.from("profiles").select("id, name, email, city").in("id", ids)
  const map: Record<string, any> = {}
  for (const p of data ?? []) map[p.id] = { name: p.name, email: p.email, city: p.city }
  return map
}

export async function getConversationsForUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { conversations: [], userId: null }

  // owned shelters
  const { data: shelters } = await supabase.from("shelters").select("id").eq("owner_id", user.id)
  const shelterIds = (shelters ?? []).map((s) => s.id)

  let query = supabase.from("conversations").select("*, pets(*), shelters(*)")
  if (shelterIds.length) {
    query = query.or(`adopter_id.eq.${user.id},shelter_id.in.(${shelterIds.join(",")})`)
  } else {
    query = query.eq("adopter_id", user.id)
  }
  const { data } = await query.order("last_message_at", { ascending: false })
  const convs = data ?? []
  const adopterIds = [...new Set(convs.map((c: any) => c.adopter_id))]
  const profileMap = await getProfileMap(adopterIds)
  const conversations = convs.map((c: any) => ({ ...c, adopter: profileMap[c.adopter_id] ?? null }))
  return { conversations, userId: user.id }
}

export async function getMessages(conversationId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })
  return data ?? []
}

export async function getConversation(conversationId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("conversations")
    .select("*, pets(*), shelters(*)")
    .eq("id", conversationId)
    .maybeSingle()
  if (!data) return null
  const profileMap = await getProfileMap([data.adopter_id])
  return { ...data, adopter: profileMap[data.adopter_id] ?? null }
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
