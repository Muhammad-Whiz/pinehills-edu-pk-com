'use client'

import Image from 'next/image'
import { useMemo, useState } from 'react'

type GalleryEntry = {
  id: string
  title: string
  category: string
  image: string
}

const ASPECTS = [
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-square',
  'aspect-[4/5]',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-square',
  'aspect-[4/5]',
]

// Client island: filterable masonry gallery (CSS columns, varied aspect ratios,
// hover zoom + caption). Server page passes real db.galleryItem rows as props.
export function GalleryFilter({ items }: { items: GalleryEntry[] }) {
  const [active, setActive] = useState('All')

  const categories = useMemo(() => {
    const seen: string[] = []
    for (const item of items) {
      if (!seen.includes(item.category)) seen.push(item.category)
    }
    return ['All', ...seen]
  }, [items])

  const filtered = active === 'All' ? items : items.filter((i) => i.category === active)

  return (
    <div>
      <div role="tablist" aria-label="Filter gallery by category" className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const selected = active === cat
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(cat)}
              className={`min-h-[44px] border px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors duration-300 ${
                selected
                  ? 'border-gold bg-gold text-pine-950'
                  : 'border-line-light bg-cream text-pine-700 hover:border-gold hover:text-pine-900'
              }`}
            >
              {cat}
              <span className="ml-2 font-medium opacity-60">
                {cat === 'All' ? items.length : items.filter((i) => i.category === cat).length}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-10 columns-2 gap-4 md:columns-3 lg:columns-4">
        {filtered.map((item, i) => (
          <figure
            key={item.id}
            className="group relative mb-4 break-inside-avoid overflow-hidden border border-line-light bg-sand"
          >
            <div className={`relative ${ASPECTS[i % ASPECTS.length]}`}>
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-pine-950/85 via-transparent to-transparent opacity-100 transition-opacity duration-500 md:opacity-0 md:group-hover:opacity-100"
                aria-hidden
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-4 opacity-100 transition-all duration-500 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
                  {item.category}
                </span>
                <span className="mt-1 block text-xs font-semibold text-cream md:text-sm">{item.title}</span>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 border border-line-light bg-cream p-8 text-center text-sm text-pine-600">
          No photos in this category yet. Check back after the next campus event.
        </p>
      )}
    </div>
  )
}
