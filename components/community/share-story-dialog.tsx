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
import { toast } from "sonner"
import { createStory } from "@/app/actions/stories"

export function ShareStoryDialog({ children, isAuthed }: { children: React.ReactNode; isAuthed: boolean }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ title: "", content: "", petName: "", species: "dog", tags: "" })

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  function handleOpen(next: boolean) {
    if (next && !isAuthed) {
      router.push("/login?redirect=/community")
      return
    }
    setOpen(next)
  }

  async function handleSubmit() {
    if (!form.title || !form.content) {
      toast.error("Please add a title and your story")
      return
    }
    setLoading(true)
    const res = await createStory({
      title: form.title,
      content: form.content,
      petName: form.petName,
      species: form.species,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => (t.startsWith("#") ? t : `#${t}`)),
    })
    setLoading(false)
    if (res?.error) {
      toast.error(res.error)
      return
    }
    toast.success("Story shared! Thank you.")
    setOpen(false)
    setForm({ title: "", content: "", petName: "", species: "dog", tags: "" })
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Share your happy tail</DialogTitle>
          <DialogDescription>Tell the community about your adoption journey.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-foreground">Story title</Label>
            <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="How Luna changed our lives" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">Pet&apos;s name</Label>
              <Input value={form.petName} onChange={(e) => set("petName", e.target.value)} placeholder="Luna" />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Tags</Label>
              <Input value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="DogAdoption, HappyTails" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-foreground">Your story</Label>
            <Textarea value={form.content} onChange={(e) => set("content", e.target.value)} rows={6} placeholder="Share your experience..." />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={loading} className="bg-accent text-accent-foreground hover:bg-accent-hover">
            {loading ? "Sharing..." : "Share Story"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
