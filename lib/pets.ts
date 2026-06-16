import type { Pet, Shelter, QuizAnswers } from "@/lib/types"

export function ageFromMonths(months: number): string {
  if (months < 12) return `${months} month${months === 1 ? "" : "s"}`
  const years = Math.floor(months / 12)
  const rem = months % 12
  if (rem === 0) return `${years} year${years === 1 ? "" : "s"}`
  return `${years} yr ${rem} mo`
}

export function ageGroup(months: number): "baby" | "young" | "adult" | "senior" {
  if (months <= 8) return "baby"
  if (months <= 24) return "young"
  if (months <= 84) return "adult"
  return "senior"
}

/* Map a DB row (snake_case) + joined shelter into a Pet object */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapPet(row: any): Pet {
  const shelterRow = row.shelters ?? row.shelter ?? {}
  const shelter: Shelter = {
    id: shelterRow.id ?? "",
    name: shelterRow.name ?? "Unknown Shelter",
    verified: shelterRow.verified ?? false,
    city: shelterRow.city ?? "",
    rating: Number(shelterRow.rating ?? 4.5),
    totalPets: shelterRow.total_pets ?? 0,
    responseTime: shelterRow.response_time ?? "Usually responds within a day",
  }
  return {
    id: row.id,
    name: row.name,
    species: row.species,
    breed: row.breed ?? "",
    ageMonths: row.age_months ?? 0,
    ageDisplay: ageFromMonths(row.age_months ?? 0),
    gender: row.gender ?? "Male",
    size: row.size ?? "Medium",
    weight: row.weight ?? "",
    color: row.color ?? "",
    photos: row.photos?.length ? row.photos : ["/placeholder.svg"],
    shelter,
    personalityTags: row.personality_tags ?? [],
    goodWith: row.good_with ?? [],
    medical: {
      vaccinated: row.vaccinated ?? false,
      neutered: row.neutered ?? false,
      specialNeeds: row.special_needs ?? false,
      specialNeedsNote: row.special_needs_note ?? undefined,
    },
    description: row.description ?? "",
    status: row.status ?? "available",
    views: row.views ?? 0,
    applicationCount: row.application_count ?? 0,
    createdAt: row.created_at ?? new Date().toISOString(),
  }
}

/* Compute a compatibility score (0-100) from quiz answers */
export function computeMatch(pet: Pet, answers: QuizAnswers | null | undefined): {
  score: number
  reasons: string[]
  considerations: string[]
} {
  if (!answers) return { score: 0, reasons: [], considerations: [] }
  let score = 60
  const reasons: string[] = []
  const considerations: string[] = []

  // Species
  if (answers.species && answers.species !== "any") {
    if (answers.species === pet.species) {
      score += 18
      reasons.push(`You were looking for a ${pet.species}, and ${pet.name} is one`)
    } else {
      score -= 25
      considerations.push(`You preferred a ${answers.species}, ${pet.name} is a ${pet.species}`)
    }
  } else if (answers.species === "any") {
    score += 6
    reasons.push("You're open to any species — more great options for you")
  }

  // Activity vs size/energy
  const energetic = pet.personalityTags.some((t) => ["Energetic", "Playful", "Smart"].includes(t))
  if (answers.activity === "very-active" || answers.activity === "active") {
    if (energetic) {
      score += 12
      reasons.push(`You're active and ${pet.name} loves to stay busy`)
    }
  } else if (answers.activity === "relaxed" && energetic) {
    score -= 8
    considerations.push(`${pet.name} is energetic and may need more activity than a relaxed routine`)
  }

  // Living space
  if (answers.space?.includes("apartment") && pet.goodWith.includes("Apartment")) {
    score += 10
    reasons.push("Apartment-friendly — a great fit for your space")
  }
  if (answers.space?.includes("apartment") && pet.size === "Large") {
    score -= 6
    considerations.push(`${pet.name} is a larger pet and may prefer more room`)
  }
  if (answers.space?.includes("yard") && pet.size !== "Small") {
    score += 6
    reasons.push("Your yard gives this pet room to roam")
  }

  // Preferences
  if (answers.preferences?.includes("good-with-kids") && pet.goodWith.includes("Kids")) {
    score += 6
    reasons.push("Good with kids, just like you wanted")
  }
  if (answers.preferences?.includes("good-with-pets") && (pet.goodWith.includes("Dogs") || pet.goodWith.includes("Cats"))) {
    score += 5
    reasons.push("Gets along with other pets")
  }
  if (answers.preferences?.includes("special-needs-ok") && pet.medical.specialNeeds) {
    score += 8
    reasons.push("You're open to special-needs pets — this one needs a little extra love")
  }

  // Medical considerations
  if (pet.medical.specialNeeds && !answers.preferences?.includes("special-needs-ok")) {
    considerations.push(pet.medical.specialNeedsNote ?? `${pet.name} has special needs to consider`)
    score -= 4
  }

  // Experience
  if (answers.experience === "first-time" && pet.personalityTags.includes("Protective")) {
    considerations.push("May do best with more experienced owners")
    score -= 5
  }

  score = Math.max(35, Math.min(99, Math.round(score)))
  if (reasons.length === 0) reasons.push(`${pet.name} is a wonderful companion looking for a home`)
  return { score, reasons: reasons.slice(0, 4), considerations: considerations.slice(0, 3) }
}

export function statusColor(status: string): string {
  switch (status) {
    case "available":
    case "approved":
      return "bg-sage/15 text-sage border-sage/30"
    case "pending":
    case "reviewing":
      return "bg-warning/15 text-warning border-warning/30"
    case "adopted":
      return "bg-accent/15 text-accent border-accent/30"
    case "rejected":
    case "withdrawn":
      return "bg-danger/15 text-danger border-danger/30"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}
