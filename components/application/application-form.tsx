"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import { ChevronLeft, ChevronRight, Check, PawPrint } from "lucide-react"
import { submitApplication } from "@/app/actions/applications"
import type { Pet, Profile } from "@/lib/types"

const STEPS = ["About You", "Your Home", "Pet Care", "Review"]

export function ApplicationForm({ pet, profile }: { pet: Pet; profile: Profile }) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({
    fullName: profile.name,
    email: profile.email,
    phone: profile.phone ?? "",
    address: "",
    housing: "",
    ownRent: "",
    yard: "",
    household: "",
    experience: "",
    hoursAlone: "",
    vet: "",
    why: "",
  })

  const set = (k: string, v: string) => setAnswers((a) => ({ ...a, [k]: v }))

  const canProceed = () => {
    if (step === 0) return answers.fullName && answers.email && answers.phone
    if (step === 1) return answers.housing && answers.ownRent && answers.yard
    if (step === 2) return answers.household && answers.experience && answers.hoursAlone
    return true
  }

  async function handleSubmit() {
    setSubmitting(true)
    const res = await submitApplication(pet.id, pet.shelter?.id ?? null, answers)
    setSubmitting(false)
    if (res?.error) {
      toast.error(res.error)
      return
    }
    toast.success("Application submitted!")
    router.push("/dashboard")
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      {/* Pet header */}
      <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
        <Image
          src={pet.photos[0] ?? "/placeholder.svg"}
          alt={pet.name}
          width={64}
          height={64}
          className="h-16 w-16 rounded-lg object-cover"
        />
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Applying to adopt</p>
          <h1 className="font-serif text-2xl text-foreground">{pet.name}</h1>
          <p className="text-sm text-muted-foreground">
            {pet.breed} · {pet.shelter?.name}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="mt-8">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-foreground">{STEPS[step]}</span>
          <span className="font-mono text-muted-foreground">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5" />
      </div>

      {/* Steps */}
      <div className="mt-8 space-y-6">
        {step === 0 && (
          <>
            <Field label="Full name">
              <Input value={answers.fullName} onChange={(e) => set("fullName", e.target.value)} />
            </Field>
            <Field label="Email">
              <Input type="email" value={answers.email} onChange={(e) => set("email", e.target.value)} />
            </Field>
            <Field label="Phone">
              <Input value={answers.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(555) 123-4567" />
            </Field>
            <Field label="Home address">
              <Input value={answers.address} onChange={(e) => set("address", e.target.value)} placeholder="City, State" />
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <RadioField
              label="What type of home do you live in?"
              value={answers.housing}
              onChange={(v) => set("housing", v)}
              options={["House", "Apartment", "Condo", "Other"]}
            />
            <RadioField
              label="Do you own or rent?"
              value={answers.ownRent}
              onChange={(v) => set("ownRent", v)}
              options={["Own", "Rent"]}
            />
            <RadioField
              label="Do you have a yard?"
              value={answers.yard}
              onChange={(v) => set("yard", v)}
              options={["Fenced yard", "Unfenced yard", "No yard"]}
            />
          </>
        )}

        {step === 2 && (
          <>
            <RadioField
              label="Who lives in your household?"
              value={answers.household}
              onChange={(v) => set("household", v)}
              options={["Just me", "Couple", "Family with kids", "Roommates"]}
            />
            <RadioField
              label="Your experience with pets"
              value={answers.experience}
              onChange={(v) => set("experience", v)}
              options={["First-time owner", "Some experience", "Very experienced"]}
            />
            <RadioField
              label="Hours the pet would be alone daily"
              value={answers.hoursAlone}
              onChange={(v) => set("hoursAlone", v)}
              options={["0-2 hours", "3-5 hours", "6-8 hours", "8+ hours"]}
            />
            <Field label="Current veterinarian (optional)">
              <Input value={answers.vet} onChange={(e) => set("vet", e.target.value)} placeholder="Clinic name" />
            </Field>
            <Field label={`Why do you want to adopt ${pet.name}?`}>
              <Textarea
                value={answers.why}
                onChange={(e) => set("why", e.target.value)}
                rows={4}
                placeholder="Tell the shelter a little about your motivation..."
              />
            </Field>
          </>
        )}

        {step === 3 && (
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 text-accent">
              <PawPrint className="h-5 w-5" />
              <h2 className="font-serif text-xl text-foreground">Review your application</h2>
            </div>
            <dl className="mt-4 divide-y divide-border">
              {Object.entries({
                Name: answers.fullName,
                Email: answers.email,
                Phone: answers.phone,
                Address: answers.address || "—",
                Housing: `${answers.housing}, ${answers.ownRent}`,
                Yard: answers.yard,
                Household: answers.household,
                Experience: answers.experience,
                "Alone time": answers.hoursAlone,
                Veterinarian: answers.vet || "—",
                Motivation: answers.why || "—",
              }).map(([k, v]) => (
                <div key={k} className="flex gap-4 py-2 text-sm">
                  <dt className="w-32 shrink-0 text-muted-foreground">{k}</dt>
                  <dd className="text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      {/* Nav */}
      <div className="mt-8 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="text-muted-foreground"
        >
          <ChevronLeft className="mr-1 h-4 w-4" /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed()}
            className="bg-accent text-accent-foreground hover:bg-accent-hover"
          >
            Continue <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-accent text-accent-foreground hover:bg-accent-hover"
          >
            <Check className="mr-1 h-4 w-4" /> {submitting ? "Submitting..." : "Submit Application"}
          </Button>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-foreground">{label}</Label>
      {children}
    </div>
  )
}

function RadioField({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <div className="space-y-3">
      <Label className="text-foreground">{label}</Label>
      <RadioGroup value={value} onValueChange={onChange} className="grid grid-cols-2 gap-2">
        {options.map((opt) => (
          <Label
            key={opt}
            className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${
              value === opt ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:bg-surface-hover"
            }`}
          >
            <RadioGroupItem value={opt} className="sr-only" />
            {value === opt && <Check className="h-4 w-4 text-accent" />}
            {opt}
          </Label>
        ))}
      </RadioGroup>
    </div>
  )
}
