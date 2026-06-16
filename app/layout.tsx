import type React from "react"
import type { Metadata } from "next"
import { Playfair_Display, DM_Mono } from "next/font/google"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { getCurrentProfile } from "@/lib/auth"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
})

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "PetMatch — Find Your Perfect Companion",
  description:
    "AI-powered pet adoption platform that matches you with pets that fit your lifestyle. Take the quiz, get matched, adopt and love.",
  generator: "v0.app",
}

export const viewport = {
  themeColor: "#0d0d0d",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await getCurrentProfile()

  return (
    <html lang="en" className="dark bg-background">
      <body className={`${playfair.variable} ${dmMono.variable} font-sans antialiased`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-[#0d0d0d]"
        >
          Skip to content
        </a>
        <div className="flex min-h-screen flex-col">
          <Navbar profile={profile} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
