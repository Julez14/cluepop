import { useState } from 'react'
import { Check, ChevronRight, Search } from 'lucide-react'
import { Modal } from './Modal'
import { categoryOptions, suggestions } from './data/decks'
import { funnySuggestions } from './data/funny'
import { type Settings } from './game'

export function CategoryBrowser({
  mode,
  selected,
  select,
  close,
}: {
  mode: Settings['mode']
  selected: string
  select: (category: string) => void
  close: () => void
}) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const groups = [
    { title: 'Funny categories', items: funnySuggestions[mode] },
    { title: 'Quick picks', items: suggestions },
    { title: 'More ideas', items: categoryOptions(mode).filter((item) => !suggestions.includes(item)) },
  ].map(({ title, items }) => ({
    title,
    items: items.filter((item) => item.toLowerCase().includes(query)),
  }))

  return (
    <Modal title="Browse categories" className="category-browser" close={close}>
      <label className="category-search">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search categories"
          placeholder="Search categories"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <div className="category-results">
        {groups
          .filter(({ items }) => items.length)
          .map(({ title, items }) => (
            <section key={title} aria-label={title}>
              <h3>{title}</h3>
              <ul>
                {items.map((item) => {
                  const active = selected.trim().toLowerCase() === item.toLowerCase()
                  return (
                    <li key={item}>
                      <button type="button" aria-pressed={active} onClick={() => select(item)}>
                        {item}
                        {active ? (
                          <Check size={17} aria-hidden="true" />
                        ) : (
                          <ChevronRight size={17} aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        {groups.every(({ items }) => !items.length) && (
          <p role="status">No matching categories. You can type your own on the setup screen.</p>
        )}
      </div>
    </Modal>
  )
}
