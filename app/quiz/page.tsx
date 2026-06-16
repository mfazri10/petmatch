import { getQuizAnswers } from "@/lib/queries"
import { QuizFlow } from "@/components/quiz/quiz-flow"

export const metadata = {
  title: "Matching Quiz · PetMatch",
}

export default async function QuizPage() {
  const existing = await getQuizAnswers()
  return (
    <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-2xl px-4 py-10">
      <QuizFlow initialAnswers={existing ?? {}} />
    </div>
  )
}
