import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Sparkles, ArrowRight } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-accent" />
            Smart matching powered by your lifestyle
          </span>
          <h1 className="text-balance font-serif text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Find the pet that truly fits your life
          </h1>
          <p className="max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">
            Take our quick compatibility quiz and we&apos;ll match you with adoptable companions from trusted shelters
            near you.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button asChild size="lg" className="gap-2">
              <Link href="/quiz">
                Start the quiz
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/pets">Browse all pets</Link>
            </Button>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border">
          <Image
            src="/hero-pets.png"
            alt="A happy person hugging their adopted golden retriever at sunset"
            fill
            priority
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
