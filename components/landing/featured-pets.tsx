import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PetCard } from "@/components/pet-card"
import { ArrowRight } from "lucide-react"
import type { Pet } from "@/lib/types"

export function FeaturedPets({ pets }: { pets: Pet[] }) {
  return (
    <section className="border-t border-border bg-card/40">
      <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-balance font-serif text-3xl font-bold md:text-4xl">Meet a few friends</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              Adoptable pets looking for their forever home right now.
            </p>
          </div>
          <Button asChild variant="outline" className="gap-2">
            <Link href="/pets">
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pets.map((pet, i) => (
            <PetCard key={pet.id} pet={pet} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
