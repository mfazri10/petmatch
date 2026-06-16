import { getPets, getFavoriteIds, getQuizAnswers } from "@/lib/queries"
import { PetBrowser } from "@/components/pets/pet-browser"

export const metadata = { title: "Browse Pets · PetMatch" }

export default async function PetsPage() {
  const [pets, favIds, answers] = await Promise.all([getPets(), getFavoriteIds(), getQuizAnswers()])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-balance text-3xl font-semibold md:text-4xl">Find your companion</h1>
        <p className="text-pretty leading-relaxed text-muted-foreground">
          {answers
            ? "Sorted by your match score. Adjust the filters to refine."
            : "Browse adoptable pets. Take the quiz to see your match scores."}
        </p>
      </div>
      <PetBrowser
        pets={pets}
        favoriteIds={Array.from(favIds)}
        hasQuiz={Boolean(answers)}
      />
    </div>
  )
}
