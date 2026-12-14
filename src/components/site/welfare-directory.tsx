'use client'

import { useMemo, useState } from 'react'

export type WelfareResource = {
  name: string
  category: string
  url: string
  description: string
}

const CATEGORY_ORDER = [
  'All',
  'Learning & Reference',
  'Medical & Health',
  'Pakistan & Humanitarian',
  'Career & Opportunity',
]

// Client island: filterable directory of the 22 real curated welfare
// resources. Chips filter the grid; every card links out with an arrow.
export function WelfareDirectory({ resources }: { resources: WelfareResource[] }) {
  const [active, setActive] = useState('All')

  const categories = useMemo(() => {
    const ordered: string[] = []
    for (const cat of CATEGORY_ORDER) {
      if (cat === 'All' || resources.some((r) => r.category === cat)) ordered.push(cat)
    }
    // Any category outside the known order still gets a chip.
    for (const r of resources) {
      if (!ordered.includes(r.category)) ordered.push(r.category)
    }
    return ordered
  }, [resources])

  const filtered = active === 'All' ? resources : resources.filter((r) => r.category === active)

  return (
    <div>
      <div role="tablist" aria-label="Filter resources by category" className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const selected = active === cat
          const count = cat === 'All' ? resources.length : resources.filter((r) => r.category === cat).length
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(cat)}
              className={`min-h-[44px] border px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors duration-300 ${
                selected
                  ? 'border-pine-950 bg-pine-950 text-cream'
                  : 'border-line-light bg-cream text-pine-700 hover:border-gold hover:text-pine-900'
              }`}
            >
              {cat}
              <span className={`ml-2 font-medium ${selected ? 'text-gold' : 'opacity-60'}`}>{count}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <a
            key={r.url}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col border border-line-light bg-cream p-6 transition-all duration-500 hover:border-gold hover:shadow-[0_20px_50px_-25px_rgba(16,42,35,0.3)]"
            aria-label={`${r.name} (opens in a new tab)`}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-serif text-xl font-medium leading-snug text-pine-900 transition-colors duration-500 group-hover:text-gold-3">
                {r.name}
              </h3>
              <svg viewBox="0 0 16 16" fill="none" className="mt-1 h-4 w-4 shrink-0 text-pine-400 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold-3" aria-hidden>
                <path d="M4 12L12 4M12 4H6M12 4v6" className="stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-3">{r.category}</p>
            <p className="mt-4 flex-1 text-sm leading-relaxed text-pine-700">{r.description}</p>
            <p className="mt-5 truncate border-t border-line-light pt-4 text-xs text-pine-500" aria-hidden>
              {r.url.replace(/^https?:\/\//, '')}
            </p>
          </a>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 border border-line-light bg-cream p-8 text-center text-sm text-pine-600">
          No resources in this category.
        </p>
      )}
    </div>
  )
}
