import { getStories } from "@/lib/queries"
import { getCurrentProfile } from "@/lib/auth"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { StoryCard } from "@/components/community/story-card"
import { ShareStoryDialog } from "@/components/community/share-story-dialog"
import { Button } from "@/components/ui/button"
import { PenLine } from "lucide-react"

export const metadata = {
  title: "Happy Tails | PetMatch Community",
  description: "Real adoption stories from the PetMatch community.",
}

export default async function CommunityPage() {
  const [stories, profile] = await Promise.all([getStories(), getCurrentProfile()])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-border bg-card/40">
          <div className="mx-auto max-w-6xl px-4 py-14 text-center sm:px-6">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Happy Tails</p>
            <h1 className="mt-3 text-balance font-serif text-4xl text-foreground sm:text-5xl">
              Stories from our community
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground">
              Every adoption is a new beginning. Read heartwarming stories from families who found their perfect match.
            </p>
            <div className="mt-6">
              <ShareStoryDialog isAuthed={!!profile}>
                <Button className="bg-accent text-accent-foreground hover:bg-accent-hover">
                  <PenLine className="mr-2 h-4 w-4" /> Share Your Story
                </Button>
              </ShareStoryDialog>
            </div>
          </div>
        </section>

        {/* Grid */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          {stories.length === 0 ? (
            <p className="py-16 text-center text-muted-foreground">No stories yet. Be the first to share!</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {stories.map((story, i) => (
                <StoryCard key={story.id} story={story} priority={i < 3} />
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}
