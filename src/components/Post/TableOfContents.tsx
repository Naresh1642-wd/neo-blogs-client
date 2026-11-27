import { useEffect, useState } from 'react'
import { FiList } from 'react-icons/fi'

import type { TocItem } from '../../utils/toc'

interface TableOfContentsProps {
  items: TocItem[]
}

/** "On this page" list built from article headings, highlighting the section being read. */
function TableOfContents({ items }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '')

  useEffect(() => {
    if (items.length === 0 || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        // Prefer the topmost heading currently inside the reading zone.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 }
    )

    items.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [items])

  if (items.length < 3) return null

  const goTo = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActiveId(id)
  }

  return (
    <nav
      aria-label='Table of contents'
      className='rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-4'
    >
      <details open className='group'>
        <summary className='flex items-center gap-2 cursor-pointer select-none text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300 list-none'>
          <FiList className='w-3.5 h-3.5 text-indigo-500' />
          <span>On this page</span>
          <span className='ml-auto text-[11px] font-medium normal-case tracking-normal text-slate-400 dark:text-zinc-500 group-open:hidden'>
            Show
          </span>
          <span className='ml-auto text-[11px] font-medium normal-case tracking-normal text-slate-400 dark:text-zinc-500 hidden group-open:inline'>
            Hide
          </span>
        </summary>
        <ol className='mt-3 space-y-0.5'>
          {items.map((item) => (
            <li key={item.id} style={{ paddingLeft: `${(item.level - 1) * 0.85}rem` }}>
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  goTo(item.id)
                }}
                aria-current={activeId === item.id ? 'location' : undefined}
                className={`block px-2.5 py-1 rounded-lg text-sm transition-colors ${
                  activeId === item.id
                    ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-semibold'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-300'
                }`}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  )
}

export default TableOfContents
