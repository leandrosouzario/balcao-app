const PROMO_SLIDES = [
  {
    id: 1,
    title: 'Compre e venda com colegas',
    subtitle: 'Marketplace corporativo seguro',
    gradient: 'from-accent/80 to-violet-600/80',
  },
  {
    id: 2,
    title: 'Anuncie em minutos',
    subtitle: 'Publique fotos e preço na hora',
    gradient: 'from-emerald-600/80 to-teal-500/80',
  },
  {
    id: 3,
    title: 'Eletrônicos em destaque',
    subtitle: 'Notebooks, monitores e mais',
    gradient: 'from-blue-600/80 to-cyan-500/80',
  },
  {
    id: 4,
    title: 'Móveis para o home office',
    subtitle: 'Mesas, cadeiras e estantes',
    gradient: 'from-amber-600/80 to-orange-500/80',
  },
  {
    id: 5,
    title: 'Veículos corporativos',
    subtitle: 'Oportunidades exclusivas',
    gradient: 'from-rose-600/80 to-pink-500/80',
  },
  {
    id: 6,
    title: 'Serviços entre colegas',
    subtitle: 'Encontre quem pode ajudar',
    gradient: 'from-indigo-600/80 to-purple-500/80',
  },
  {
    id: 7,
    title: 'Chat integrado',
    subtitle: 'Negocie direto pelo app',
    gradient: 'from-zinc-600/80 to-zinc-500/80',
  },
  {
    id: 8,
    title: 'Balcão Corporativo',
    subtitle: 'Seu OLX interno',
    gradient: 'from-accent/70 to-blue-700/80',
  },
] as const

export function PromoCarousel() {
  return (
    <div
      className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Destaques promocionais"
    >
      {PROMO_SLIDES.map((slide) => (
        <article
          key={slide.id}
          className={`relative flex h-28 w-[85%] shrink-0 snap-center flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br ${slide.gradient} p-4 ring-1 ring-white/10`}
        >
          <p className="text-base font-semibold text-white">{slide.title}</p>
          <p className="text-xs text-white/80">{slide.subtitle}</p>
        </article>
      ))}
    </div>
  )
}
