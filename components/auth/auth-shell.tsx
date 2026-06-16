import Link from "next/link"
import { PawPrint } from "lucide-react"

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-8 flex flex-col items-center gap-3 text-center">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-[#0d0d0d]">
            <PawPrint className="h-5 w-5" />
          </div>
          <span className="font-serif text-xl font-bold">PetMatch</span>
        </Link>
        <h1 className="font-serif text-2xl font-bold">{title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">{children}</div>
    </div>
  )
}
