import { notFound, redirect } from "next/navigation"
import { getPetById } from "@/lib/queries"
import { getCurrentProfile } from "@/lib/auth"
import { ApplicationForm } from "@/components/application/application-form"

export const metadata = { title: "Adoption Application | PetMatch" }

export default async function ApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const profile = await getCurrentProfile()
  if (!profile) redirect(`/login?redirect=/pets/${id}/apply`)

  const pet = await getPetById(id)
  if (!pet) notFound()

  return <ApplicationForm pet={pet} profile={profile} />
}
