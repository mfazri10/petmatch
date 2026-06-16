import { redirect } from "next/navigation"
import { getCurrentProfile, getShelterForOwner } from "@/lib/auth"
import { getShelterPets, getShelterApplications, getShelterConversations } from "@/lib/queries"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { ShelterDashboard } from "@/components/dashboard/shelter-dashboard"
import { ShelterOnboarding } from "@/components/dashboard/shelter-onboarding"

export const metadata = { title: "Shelter Dashboard | PetMatch" }

export default async function ShelterPage() {
  const profile = await getCurrentProfile()
  if (!profile) redirect("/login?redirect=/shelter")
  if (profile.role !== "shelter") redirect("/dashboard")

  const shelter = await getShelterForOwner(profile.id)

  if (!shelter) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <ShelterOnboarding name={profile.name} />
        </main>
        <Footer />
      </div>
    )
  }

  const [pets, applications, conversations] = await Promise.all([
    getShelterPets(shelter.id),
    getShelterApplications(shelter.id),
    getShelterConversations(shelter.id),
  ])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <ShelterDashboard shelter={shelter} pets={pets} applications={applications} conversations={conversations} />
      </main>
      <Footer />
    </div>
  )
}
