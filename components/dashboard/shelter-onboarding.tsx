"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Building2 } from "lucide-react"
import { createShelter } from "@/app/actions/shelter"

export function ShelterOnboarding({ name }: { name: string }) {
  const router = useRouter()
  const [shelterName, setShelterName] = useState("")
  const [city, setCity] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await createShelter({ name: shelterName, city })
    setLoading(false)
    if (res?.error) {
      toast.error(res.error)
      return
    }
    toast.success("Shelter created!")
    router.refresh()
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
          <Building2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-3xl text-foreground">Welcome, {name}</h1>
        <p className="mt-2 text-muted-foreground">Set up your shelter profile to start listing pets for adoption.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-xl border border-border bg-card p-6">
        <div className="space-y-2">
          <Label htmlFor="sname" className="text-foreground">
            Shelter name
          </Label>
          <Input id="sname" value={shelterName} onChange={(e) => setShelterName(e.target.value)} required placeholder="Sunny Paws Rescue" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="city" className="text-foreground">
            City
          </Label>
          <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required placeholder="San Francisco, CA" />
        </div>
        <Button type="submit" disabled={loading} className="w-full bg-accent text-accent-foreground hover:bg-accent-hover">
          {loading ? "Creating..." : "Create Shelter"}
        </Button>
      </form>
    </div>
  )
}
