import { redirect } from "next/navigation"
import { getCurrentProfile, getShelterForOwner } from "@/lib/auth"
import { getShelterPets, getShelterApplications, getShelterConversations } from "@/lib/queries"
import { ShelterDashboard } from "@/components/dashboard/shelter-dashboard"
import { ShelterOnboarding } from "@/components/dashboard/shelter-onboarding"

export const metadata = { title: "Shelter Dashboard | PetMatch" }

export default async function ShelterPage() {
  const profile = await getCurrentProfile()
  if (!profile) redirect("/login?redirect=/shelter")
  if (profile.role !== "shelter") redirect("/dashboard")

  const shelter = await getShelterForOwner(profile.id)

  if (!shelter) {
    return <ShelterOnboarding name={profile.name} />
  }

  const [pets, applications, conversations] = await Promise.all([
    getShelterPets(shelter.id),
    getShelterApplications(shelter.id),
    getShelterConversations(shelter.id),
  ])

  return <ShelterDashboard shelter={shelter} pets={pets} applications={applications} conversations={conversations} />
}
