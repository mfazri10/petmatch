import { ClipboardList, Heart, MessageCircle } from "lucide-react"

const steps = [
  {
    icon: ClipboardList,
    title: "Take the quiz",
    description: "Answer a few questions about your home, schedule, and what you're looking for in a companion.",
  },
  {
    icon: Heart,
    title: "Get matched",
    description: "Our algorithm ranks adoptable pets by how well they fit your lifestyle, with a clear match score.",
  },
  {
    icon: MessageCircle,
    title: "Connect & adopt",
    description: "Message the shelter, submit your application, and welcome your new best friend home.",
  },
]

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <h2 className="text-balance font-serif text-3xl font-bold md:text-4xl">How PetMatch works</h2>
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
          Adopting the right pet shouldn&apos;t be guesswork. We make it simple in three steps.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {steps.map((step, i) => (
          <div key={step.title} className="relative rounded-2xl border border-border bg-card p-6">
            <span className="absolute right-6 top-6 font-serif text-4xl font-bold text-muted/40">{i + 1}</span>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <step.icon className="h-6 w-6" />
            </div>
            <h3 className="mb-2 font-serif text-xl font-semibold">{step.title}</h3>
            <p className="leading-relaxed text-muted-foreground">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
