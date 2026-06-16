import { notFound } from "next/navigation"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { getPetById, getSimilarPets, getFavoriteIds } from "@/lib/queries"
import { getCurrentProfile } from "@/lib/auth"
import { PetGallery } from "@/components/pets/pet-gallery"
import { PetInfo } from "@/components/pets/pet-info"
import { PetSidebar } from "@/components/pets/pet-sidebar"
import { PetCard } from "@/components/pet-card"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const pet = await getPetById(id)
  return { title: pet ? `${pet.name} · PetMatch` : "Pet · PetMatch" }
}

export default async function PetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const pet = await getPetById(id)
  if (!pet) notFound()

  const [similar, favIds, profile] = await Promise.all([
    getSimilarPets(pet, 4),
    getFavoriteIds(),
    getCurrentProfile(),
  ])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Link
        href="/pets"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to browse
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-8">
          <PetGallery pet={pet} isFavorite={favIds.has(pet.id)} />
          <PetInfo pet={pet} />
        </div>
        <PetSidebar pet={pet} isAuthed={Boolean(profile)} />
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-semibold">Similar pets</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p, i) => (
              <PetCard key={p.id} pet={p} index={i} initialFavorited={favIds.has(p.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
