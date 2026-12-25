import { useVirtualizer } from '@tanstack/react-virtual'
import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { locations } from '../data'

const MAX_SELECTED = 20

export function Lesson4Locations() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const scrollRef = useRef<HTMLDivElement>(null)
  const [selectedOnly, setSelectedOnly] = useState(false)

  // The input updates at once. The heavy list may follow a moment later.
  const deferredSearch = useDeferredValue(search)
  const rows = useMemo(() => {
    const text = deferredSearch.trim().toLowerCase()
    return locations.filter(
      (l) => (l.code.toLowerCase().includes(text) || l.description.toLowerCase().includes(text) ) &&  
      (!selectedOnly || selected.has(l.code)),
    )
  }, [deferredSearch, selected, selectedOnly])

  // Only the rows you can see (plus a few extra) become real DOM elements.
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 44,
    getItemKey: (index) => rows[index].code,
    overscan: 5,
  })

  function toggle(code: string) {
    setSelected((old) => {
      const next = new Set(old) // copy: never change state directly
      if (next.has(code)) next.delete(code)
      else if (next.size < MAX_SELECTED) next.add(code)
      return next
    })
  }

  const isFull = selected.size >= MAX_SELECTED

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search locations"
          placeholder="Location code or description"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            virtualizer.scrollToOffset(0) //instant jump to top
          }}
        />
        <span>{selected.size} / {MAX_SELECTED} selected</span>
        <button disabled={selected.size === 0} onClick={() => setSelected(new Set())}>Clear</button>
      </div>

      <div className="scroll" ref={scrollRef}>
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualizer.getVirtualItems().map((item) => {
            const location = rows[item.index]
            const checked = selected.has(location.code)
            return (
              <label
                key={location.code}
                className="location"
                style={{ transform: `translateY(${item.start}px)` }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isFull && !checked}
                  onChange={() => toggle(location.code)}
                />
                <code>{location.code}</code>
                {location.description}
              </label>
            )
          })}
        </div>
        {rows.length === 0 && <p className="empty">No location found</p>}
      </div>
      <div style={{display:'flex', justifyContent:'space-between', marginTop: '8px'}}>
        <p>{rows.length.toLocaleString('en-US')} locations match</p>
      
        <button
          aria-pressed={selectedOnly}
          onClick={()=>{
            setSelectedOnly(!selectedOnly)
            // virtualizer.scrollOffset(0)
          }}
        >
         {selectedOnly ? 'Show all' : 'Show selected only'}
        </button>
      </div>
     
    </>
  )
}
