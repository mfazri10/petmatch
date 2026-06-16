"use client"

import { useMemo, useState } from "react"
import { Search, SlidersHorizontal, Sparkles, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { PetCard } from "@/components/pet-card"
import { cn } from "@/lib/utils"
import type { Pet } from "@/lib/types"

const SPECIES = ["dog", "cat", "rabbit", "bird"]
const SIZES = ["Small", "Medium", "Large", "X-Large"]
const AGES = [
  { value: "baby", label: "Baby" },
  { value: "young", label: "Young" },
  { value: "adult", label: "Adult" },
  { value: "senior", label: "Senior" },
]

function ageBucket(months: number) {
  if (months <= 8) return "baby"
  if (months <= 24) return "young"
  if (months <= 84) return "adult"
  return "senior"
}

type Sort = "match" | "newest" | "name"

export function PetBrowser({
  pets,
  favoriteIds,
  hasQuiz,
}: {
  pets: Pet[]
  favoriteIds: string[]
  hasQuiz: boolean
}) {
  const favSet = useMemo(() => new Set(favoriteIds), [favoriteIds])
  const [query, setQuery] = useState("")
  const [species, setSpecies] = useState<string[]>([])
  const [sizes, setSizes] = useState<string[]>([])
  const [ages, setAges] = useState<string[]>([])
  const [goodWithKids, setGoodWithKids] = useState(false)
  const [sort, setSort] = useState<Sort>(hasQuiz ? "match" : "newest")

  function toggle(list: string[], setList: (v: string[]) => void, value: string) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  const filtered = useMemo(() => {
    let result = pets.filter((p) => {
      if (query && !`${p.name} ${p.breed}`.toLowerCase().includes(query.toLowerCase())) return false
      if (species.length && !species.includes(p.species)) return false
      if (sizes.length && !sizes.includes(p.size)) return false
      if (ages.length && !ages.includes(ageBucket(p.ageMonths))) return false
      if (goodWithKids && !p.goodWith.includes("Kids")) return false
      return true
    })
    result = [...result].sort((a, b) => {
      if (sort === "match") return (b.matchScore ?? 0) - (a.matchScore ?? 0)
      if (sort === "name") return a.name.localeCompare(b.name)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
    return result
  }, [pets, query, species, sizes, ages, goodWithKids, sort])

  const activeCount = species.length + sizes.length + ages.length + (goodWithKids ? 1 : 0)

  function clearAll() {
    setSpecies([])
    setSizes([])
    setAges([])
    setGoodWithKids(false)
    setQuery("")
  }

  const Filters = (
    <div className="flex flex-col gap-6">
      <FilterGroup title="Species">
        {SPECIES.map((s) => (
          <FilterCheck
            key={s}
            label={s[0].toUpperCase() + s.slice(1)}
            checked={species.includes(s)}
            onChange={() => toggle(species, setSpecies, s)}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Size">
        {SIZES.map((s) => (
          <FilterCheck key={s} label={s} checked={sizes.includes(s)} onChange={() => toggle(sizes, setSizes, s)} />
        ))}
      </FilterGroup>
      <FilterGroup title="Age">
        {AGES.map((a) => (
          <FilterCheck
            key={a.value}
            label={a.label}
            checked={ages.includes(a.value)}
            onChange={() => toggle(ages, setAges, a.value)}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Compatibility">
        <FilterCheck label="Good with kids" checked={goodWithKids} onChange={() => setGoodWithKids((v) => !v)} />
      </FilterGroup>
      {activeCount > 0 && (
        <Button variant="ghost" onClick={clearAll} className="w-fit rounded-pill text-muted-foreground">
          <X className="h-4 w-4" />
          Clear filters
        </Button>
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-24 rounded-xl border border-border bg-surface p-5">{Filters}</div>
      </aside>

      <div className="flex-1">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or breed"
              className="pl-9"
            />
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="rounded-pill border-border bg-transparent lg:hidden">
                <SlidersHorizontal className="h-4 w-4" />
                Filters{activeCount > 0 ? ` (${activeCount})` : ""}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto bg-bg">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="mt-6 px-4 pb-8">{Filters}</div>
            </SheetContent>
          </Sheet>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-9 rounded-md border border-input bg-surface px-3 text-sm"
          >
            {hasQuiz && <option value="match">Best match</option>}
            <option value="newest">Newest</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>

        {!hasQuiz && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-accent/30 bg-accent/10 p-4">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-accent" />
              <p className="text-sm">Take the quiz to unlock personalized match scores for every pet.</p>
            </div>
            <Button asChild size="sm" className="rounded-pill">
              <a href="/quiz">Take quiz</a>
            </Button>
          </div>
        )}

        <p className="mb-4 text-sm text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "pet" : "pets"} found
        </p>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface py-16 text-center">
            <p className="text-muted-foreground">No pets match your filters.</p>
            <Button variant="outline" onClick={clearAll} className="rounded-pill border-border bg-transparent">
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((pet, i) => (
              <PetCard key={pet.id} pet={pet} index={i} initialFavorited={favSet.has(pet.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs uppercase tracking-widest text-muted-foreground">{title}</h3>
      <div className="flex flex-col gap-2.5">{children}</div>
    </div>
  )
}

function FilterCheck({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: () => void
}) {
  const id = `f-${label.replace(/\s+/g, "-").toLowerCase()}`
  return (
    <div className={cn("flex items-center gap-2.5")}>
      <Checkbox id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
        {label}
      </Label>
    </div>
  )
}
