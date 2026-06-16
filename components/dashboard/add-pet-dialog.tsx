"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { createPet } from "@/app/actions/shelter"

const TAGS = ["Playful", "Gentle", "Energetic", "Calm", "Affectionate", "Independent", "Loyal", "Curious", "Smart"]
const GOOD_WITH = ["Kids", "Dogs", "Cats", "Apartment", "House"]

export function AddPetDialog({ shelterId, children }: { shelterId: string; children: React.ReactNode }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: "",
    species: "dog",
    breed: "",
    ageMonths: "12",
    gender: "Male",
    size: "Medium",
    description: "",
    photo: "",
  })
  const [tags, setTags] = useState<string[]>([])
  const [goodWith, setGoodWith] = useState<string[]>([])

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))
  const toggle = (list: string[], setList: (v: string[]) => void, val: string) =>
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val])

  async function handleSubmit() {
    if (!form.name || !form.breed) {
      toast.error("Please fill in name and breed")
      return
    }
    setLoading(true)
    const res = await createPet({
      shelterId,
      name: form.name,
      species: form.species,
      breed: form.breed,
      ageMonths: Number.parseInt(form.ageMonths) || 12,
      gender: form.gender,
      size: form.size,
      description: form.description,
      photo: form.photo,
      personalityTags: tags,
      goodWith,
    })
    setLoading(false)
    if (res?.error) {
      toast.error(res.error)
      return
    }
    toast.success(`${form.name} added!`)
    setOpen(false)
    setForm({ name: "", species: "dog", breed: "", ageMonths: "12", gender: "Male", size: "Medium", description: "", photo: "" })
    setTags([])
    setGoodWith([])
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Add a new pet</DialogTitle>
          <DialogDescription>List a new pet available for adoption.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">Name</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Luna" />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Breed</Label>
              <Input value={form.breed} onChange={(e) => set("breed", e.target.value)} placeholder="Golden Retriever" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">Species</Label>
              <Select value={form.species} onValueChange={(v) => set("species", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["dog", "cat", "rabbit", "bird", "other"].map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Age (months)</Label>
              <Input type="number" value={form.ageMonths} onChange={(e) => set("ageMonths", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">Gender</Label>
              <Select value={form.gender} onValueChange={(v) => set("gender", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Size</Label>
              <Select value={form.size} onValueChange={(v) => set("size", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Small", "Medium", "Large", "X-Large"].map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Photo URL</Label>
            <Input value={form.photo} onChange={(e) => set("photo", e.target.value)} placeholder="/pets/luna.png" />
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Description</Label>
            <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} />
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Personality</Label>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggle(tags, setTags, t)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    tags.includes(t) ? "border-accent bg-accent/15 text-accent" : "border-border text-muted-foreground hover:bg-surface-hover"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Good with</Label>
            <div className="flex flex-wrap gap-2">
              {GOOD_WITH.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggle(goodWith, setGoodWith, t)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    goodWith.includes(t) ? "border-accent bg-accent/15 text-accent" : "border-border text-muted-foreground hover:bg-surface-hover"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={loading} className="bg-accent text-accent-foreground hover:bg-accent-hover">
            {loading ? "Adding..." : "Add Pet"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
