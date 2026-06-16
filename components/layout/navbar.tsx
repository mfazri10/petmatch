"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { Menu, Bell, PawPrint, LayoutDashboard, FileText, Heart, MessageSquare, Settings, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import type { Profile } from "@/lib/types"

const NAV_LINKS = [
  { href: "/pets", label: "Browse Pets" },
  { href: "/quiz", label: "Take Quiz" },
  { href: "/community", label: "Community" },
  { href: "/about", label: "About" },
]

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-xl font-bold font-serif" aria-label="PetMatch home">
      <PawPrint className="h-6 w-6 text-accent" aria-hidden="true" />
      <span>
        <span className="text-accent">Pet</span>
        <span className="text-foreground">Match</span>
      </span>
    </Link>
  )
}

export function Navbar({ profile }: { profile: Profile | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/")

  const dashboardHref = profile?.role === "shelter" ? "/shelter" : "/dashboard"

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-[#0d0d0d]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative py-1 text-sm transition-colors hover:text-foreground",
                isActive(link.href) ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="absolute -bottom-[5px] left-0 h-0.5 w-full rounded-full bg-accent" />
              )}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {profile ? (
            <>
              <Link
                href="/messages"
                className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent">
                  <Avatar className="h-9 w-9 border border-border">
                    <AvatarImage src={profile.avatar ?? undefined} alt={profile.name} />
                    <AvatarFallback className="bg-surface-hover text-accent">
                      {profile.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <p className="text-sm font-medium">{profile.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={dashboardHref}>
                      <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/applications">
                      <FileText className="mr-2 h-4 w-4" /> My Applications
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/favorites">
                      <Heart className="mr-2 h-4 w-4" /> Favorites
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/messages">
                      <MessageSquare className="mr-2 h-4 w-4" /> Messages
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/settings">
                      <Settings className="mr-2 h-4 w-4" /> Profile Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-danger focus:text-danger">
                    <LogOut className="mr-2 h-4 w-4" /> Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent/10 hover:text-accent">
                <Link href="/auth/login">Log In</Link>
              </Button>
              <Button asChild className="bg-accent text-[#0d0d0d] hover:bg-accent-hover">
                <Link href="/auth/sign-up">Sign Up</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 border-border bg-surface">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <div className="mt-6 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-md px-3 py-3 text-base transition-colors hover:bg-surface-hover",
                      isActive(link.href) ? "bg-surface-hover text-accent" : "text-foreground",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="mt-6 flex flex-col gap-3 border-t border-border pt-6">
                {profile ? (
                  <>
                    <Button asChild className="bg-accent text-[#0d0d0d] hover:bg-accent-hover" onClick={() => setOpen(false)}>
                      <Link href={dashboardHref}>Dashboard</Link>
                    </Button>
                    <Button variant="outline" onClick={handleLogout} className="border-border">
                      Log Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="border-accent text-accent" onClick={() => setOpen(false)}>
                      <Link href="/auth/login">Log In</Link>
                    </Button>
                    <Button asChild className="bg-accent text-[#0d0d0d] hover:bg-accent-hover" onClick={() => setOpen(false)}>
                      <Link href="/auth/sign-up">Sign Up</Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
