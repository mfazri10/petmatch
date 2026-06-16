import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getQuizAnswers, getTopMatches, getFavoriteIds } from "@/lib/queries"
import { MatchHero } from "@/components/quiz/match-hero"
import { PetCard } from "@/components/pet-card"

export const metadata = { title: "Your Matches · PetMatch" }

export default async function ResultsPage() {
  const answers = await getQuizAnswers()
  if (!answers) redirect("/quiz")

  const [matches, favIds] = await Promise.all([getTopMatches(answers, 8), getFavoriteIds()])
  const top = matches[0]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-4 py-1.5 text-xs uppercase tracking-widest text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          Your results are in
        </span>
        <h1 className="mt-4 text-balance text-3xl font-semibold md:text-4xl">
          We found {matches.length} great matches for you
        </h1>
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
          Ranked by how well each pet fits your lifestyle. Your top match is below.
        </p>
      </div>

      {top && <MatchHero pet={top} isFavorite={favIds.has(top.id)} />}

      <div className="mb-6 mt-14 flex items-center justify-between">
        <h2 className="text-2xl font-semibold">More great matches</h2>
        <Button asChild variant="ghost" className="rounded-pill">
          <Link href="/pets">
            Browse all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {matches.slice(1).map((pet) => (
          <PetCard key={pet.id} pet={pet} initialFavorited={favIds.has(pet.id)} index={1} />
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-8 text-center">
        <p className="text-muted-foreground">Want to refine your matches?</p>
        <Button asChild variant="outline" className="rounded-pill border-border bg-transparent">
          <Link href="/quiz">Retake the quiz</Link>
        </Button>
      </div>
    </div>
  )
}
