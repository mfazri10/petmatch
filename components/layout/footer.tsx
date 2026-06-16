import Link from "next/link"
import { PawPrint, Twitter, Instagram, Facebook, Music2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const COLUMNS = [
  {
    title: "Adopt",
    links: [
      { label: "Browse Pets", href: "/pets" },
      { label: "Take Quiz", href: "/quiz" },
      { label: "How It Works", href: "/about" },
      { label: "Success Stories", href: "/community" },
    ],
  },
  {
    title: "Shelters",
    links: [
      { label: "Partner With Us", href: "/about" },
      { label: "Shelter Login", href: "/auth/login" },
      { label: "Resources", href: "/about" },
      { label: "FAQ", href: "/about" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/about" },
      { label: "Privacy Policy", href: "/about" },
      { label: "Terms of Service", href: "/about" },
    ],
  },
]

const SOCIALS = [
  { icon: Twitter, label: "Twitter" },
  { icon: Instagram, label: "Instagram" },
  { icon: Facebook, label: "Facebook" },
  { icon: Music2, label: "TikTok" },
]

export function Footer() {
  return (
    <footer className="border-t border-border bg-[#0a0a0a]">
      <div className="mx-auto max-w-[1280px] px-6 py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 text-xl font-bold font-serif">
              <PawPrint className="h-6 w-6 text-accent" />
              <span>
                <span className="text-accent">Pet</span>
                <span className="text-foreground">Match</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              AI-powered pet matching for your perfect companion.
            </p>
            <div className="mt-6 flex gap-3">
              {SOCIALS.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="font-serif text-base font-semibold text-foreground">{col.title}</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-surface p-6 md:flex-row md:items-center">
          <div>
            <h3 className="font-serif text-lg font-semibold">Get matched with your perfect pet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Subscribe for new arrivals and adoption stories.
            </p>
          </div>
          <form className="flex w-full max-w-md gap-2">
            <Input type="email" placeholder="you@example.com" aria-label="Email address" className="bg-bg" />
            <Button type="submit" className="bg-accent text-[#0d0d0d] hover:bg-accent-hover">
              Subscribe
            </Button>
          </form>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          © 2026 PetMatch. Made with care for pets everywhere.
        </div>
      </div>
    </footer>
  )
}
