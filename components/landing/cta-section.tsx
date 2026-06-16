import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PawPrint } from "lucide-react"

export function CtaSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-14 text-center md:py-20">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <PawPrint className="h-7 w-7" />
          </div>
          <h2 className="text-balance font-serif text-3xl font-bold md:text-4xl">
            Your future best friend is waiting
          </h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Take the two-minute compatibility quiz and discover pets that match your life.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/quiz">Find my match</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/register">Create an account</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
