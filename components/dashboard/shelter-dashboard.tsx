"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/status-badge"
import { AddPetDialog } from "@/components/dashboard/add-pet-dialog"
import { ApplicationRow } from "@/components/dashboard/application-row"
import { PawPrint, FileText, Eye, CheckCircle2, BadgeCheck, Plus, Star } from "lucide-react"
import { updatePetStatus } from "@/app/actions/shelter"
import { toast } from "sonner"
import type { Pet } from "@/lib/types"

export function ShelterDashboard({
  shelter,
  pets,
  applications,
  conversations,
}: {
  shelter: any
  pets: Pet[]
  applications: any[]
  conversations: any[]
}) {
  const router = useRouter()
  const pendingApps = applications.filter((a) => a.status === "pending" || a.status === "reviewing")
  const adoptedCount = pets.filter((p) => p.status === "adopted").length
  const totalViews = pets.reduce((sum, p) => sum + (p.views ?? 0), 0)

  async function handleStatus(petId: string, status: string) {
    const res = await updatePetStatus(petId, status)
    if (res?.error) toast.error(res.error)
    else {
      toast.success("Pet status updated")
      router.refresh()
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-3xl text-foreground">{shelter.name}</h1>
            {shelter.verified && (
              <Badge className="gap-1 bg-accent/15 text-accent hover:bg-accent/15">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </Badge>
            )}
          </div>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            {shelter.city}
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-accent text-accent" /> {shelter.rating}
            </span>
          </p>
        </div>
        <AddPetDialog shelterId={shelter.id}>
          <Button className="bg-accent text-accent-foreground hover:bg-accent-hover">
            <Plus className="mr-2 h-4 w-4" /> Add Pet
          </Button>
        </AddPetDialog>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: PawPrint, label: "Active Listings", value: pets.filter((p) => p.status !== "adopted").length },
          { icon: FileText, label: "Pending Applications", value: pendingApps.length },
          { icon: Eye, label: "Total Views", value: totalViews },
          { icon: CheckCircle2, label: "Adopted", value: adoptedCount },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <s.icon className="h-5 w-5" />
            </div>
            <p className="mt-3 font-serif text-2xl text-foreground">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pets" className="mt-10">
        <TabsList className="bg-card">
          <TabsTrigger value="pets">My Pets ({pets.length})</TabsTrigger>
          <TabsTrigger value="applications">Applications ({applications.length})</TabsTrigger>
        </TabsList>

        {/* Pets */}
        <TabsContent value="pets" className="mt-6">
          {pets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
              <h3 className="font-serif text-xl text-foreground">No pets listed yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">Add your first pet to start matching with adopters.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-card text-left text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Pet</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Views</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Applications</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-background">
                  {pets.map((pet) => (
                    <tr key={pet.id} className="transition-colors hover:bg-surface-hover">
                      <td className="px-4 py-3">
                        <Link href={`/pets/${pet.id}`} className="flex items-center gap-3">
                          <Image
                            src={pet.photos[0] ?? "/placeholder.svg"}
                            alt={pet.name}
                            width={44}
                            height={44}
                            className="h-11 w-11 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-medium text-foreground">{pet.name}</p>
                            <p className="text-xs text-muted-foreground">{pet.breed}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{pet.views}</td>
                      <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{pet.applicationCount}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={
                            pet.status === "adopted"
                              ? "border-emerald-500/30 text-emerald-400"
                              : pet.status === "pending"
                                ? "border-amber-500/30 text-amber-400"
                                : "border-border text-muted-foreground"
                          }
                        >
                          {pet.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {pet.status !== "adopted" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatus(pet.id, "adopted")}
                            className="border-border text-xs"
                          >
                            Mark Adopted
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleStatus(pet.id, "available")}
                            className="text-xs text-muted-foreground"
                          >
                            Reopen
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* Applications */}
        <TabsContent value="applications" className="mt-6">
          {applications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
              <h3 className="font-serif text-xl text-foreground">No applications yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">Applications from adopters will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <ApplicationRow key={app.id} app={app} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
