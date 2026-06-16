interface StatsBarProps {
  stats: { pets: number; shelters: number; adopted: number }
}

export function StatsBar({ stats }: StatsBarProps) {
  const items = [
    { label: "Pets available", value: `${stats.pets}+` },
    { label: "Trusted shelters", value: `${stats.shelters}` },
    { label: "Happy adoptions", value: `${stats.adopted.toLocaleString()}+` },
    { label: "Match accuracy", value: "94%" },
  ]

  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 md:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-1 text-center">
            <span className="font-serif text-3xl font-bold text-accent md:text-4xl">{item.value}</span>
            <span className="text-sm text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
