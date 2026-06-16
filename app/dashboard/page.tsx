import { redirect } from "next/navigation"
import { getCurrentProfile } from "@/lib/auth"
import { getFavoritePets, getMyApplications, getMyConversations, getQuizAnswers } from "@/lib/queries"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { AdopterDashboard } from "@/components/dashboard/adopter-dashboard"

export const metadata = { title: "Your Dashboard | PetMatch" }

export default async function DashboardPage() {
  const profile = await getCurrentProfile()
  if (!profile) redirect("/login?redirect=/dashboard")
  if (profile.role === "shelter") redirect("/shelter")

  const [favorites, applications, conversations, quizAnswers] = await Promise.all([
    getFavoritePets(),
    getMyApplications(),
    getMyConversations(),
    getQuizAnswers(),
  ])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <AdopterDashboard
          profile={profile}
          favorites={favorites}
          applications={applications}
          conversations={conversations}
          hasQuiz={!!quizAnswers}
        />
      </main>
      <Footer />
    </div>
  )
}
