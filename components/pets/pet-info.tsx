import { Check, X, Syringe, Scissors, HeartPulse, Users, Ruler, Palette, Cake, PawPrint } from "lucide-react"
import type { Pet } from "@/lib/types"

export function PetInfo({ pet }: { pet: Pet }) {
  const facts = [
    { icon: Cake, label: "Age", value: pet.ageDisplay },
    { icon: PawPrint, label: "Gender", value: pet.gender },
    { icon: Ruler, label: "Size", value: `${pet.size}${pet.weight ? ` · ${pet.weight}` : ""}` },
    { icon: Palette, label: "Color", value: pet.color || "—" },
  ]

  const medical = [
    {
      icon: Syringe,
      label: "Vaccinated",
      ok: pet.medical.vaccinated,
      yes: "Up to date",
      no: "Not yet",
    },
    {
      icon: Scissors,
      label: "Spayed / Neutered",
      ok: pet.medical.neutered,
      yes: "Done",
      no: "Not yet",
    },
    {
      icon: HeartPulse,
      label: "Special needs",
      ok: !pet.medical.specialNeeds,
      yes: "None",
      no: "Has special needs",
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif text-4xl font-semibold">{pet.name}</h1>
        <p className="mt-1 text-lg text-muted-foreground">
          {pet.breed} · {pet.species}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="flex flex-col gap-1.5 rounded-xl border border-border bg-surface p-4">
            <f.icon className="h-4 w-4 text-accent" />
            <span className="text-xs uppercase tracking-wide text-muted-foreground">{f.label}</span>
            <span className="font-medium">{f.value}</span>
          </div>
        ))}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">About {pet.name}</h2>
        <p className="leading-relaxed text-muted-foreground">{pet.description}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Personality</h2>
        <div className="flex flex-wrap gap-2">
          {pet.personalityTags.map((tag) => (
            <span key={tag} className="rounded-pill border border-border bg-surface px-3.5 py-1.5 text-sm">
              {tag}
            </span>
          ))}
        </div>
      </section>

      {pet.goodWith.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Users className="h-5 w-5 text-accent" />
            Gets along with
          </h2>
          <div className="flex flex-wrap gap-2">
            {pet.goodWith.map((g) => (
              <span key={g} className="rounded-pill bg-sage/15 px-3.5 py-1.5 text-sm text-sage">
                {g}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Health & care</h2>
        <div className="flex flex-col gap-2">
          {medical.map((m) => (
            <div key={m.label} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
              <m.icon className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1 text-sm">{m.label}</span>
              {m.ok ? (
                <span className="flex items-center gap-1 text-sm text-sage">
                  <Check className="h-4 w-4" /> {m.yes}
                </span>
              ) : (
                <span className="flex items-center gap-1 text-sm text-warning">
                  <X className="h-4 w-4" /> {m.no}
                </span>
              )}
            </div>
          ))}
          {pet.medical.specialNeeds && pet.medical.specialNeedsNote && (
            <p className="rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
              {pet.medical.specialNeedsNote}
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
