import { Hero } from "@/components/landing/hero"
import { StatsBar } from "@/components/landing/stats-bar"
import { HowItWorks } from "@/components/landing/how-it-works"
import { FeaturedPets } from "@/components/landing/featured-pets"
import { CtaSection } from "@/components/landing/cta-section"
import { getFeaturedPets, getPlatformStats } from "@/lib/queries"

export default async function HomePage() {
  const [pets, stats] = await Promise.all([getFeaturedPets(4), getPlatformStats()])

  return (
    <>
      <Hero />
      <StatsBar stats={stats} />
      <HowItWorks />
      <FeaturedPets pets={pets} />
      <CtaSection />
    </>
  )
}
