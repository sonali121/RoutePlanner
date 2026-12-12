import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, CircleDot, MapPin } from 'lucide-react'
import { linesAt, stationNames, type Station } from '../data/network'

type Props = {
  label: 'From' | 'To'
  station: Station
  onSelect: (station: Station) => void
}

export function StationDropdown({ label, station, onSelect }: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const matches = stationNames.filter(name => name.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    if (open) list.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open, query])

  function showList() {
    setQuery('')
    setActiveIndex(stationNames.indexOf(station))
    setOpen(true)
  }

  function select(name: Station) {
    onSelect(name)
    input.current?.blur()
    setOpen(false)
  }

  return (
    <div className="relative">
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="field">
        {label === 'From'
          ? <CircleDot className="text-brand" size={20} strokeWidth={2.5} />
          : <MapPin className="text-emerald-600" size={21} strokeWidth={2.4} />}
        <input
          id={id}
          ref={input}
          className="h-full w-full min-w-0 outline-none placeholder:text-slate-400"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={open ? id + '-list' : undefined}
          aria-activedescendant={open && matches[activeIndex] ? id + '-' + activeIndex : undefined}
          autoComplete="off"
          spellCheck="false"
          value={open ? query : station}
          placeholder={open ? 'Search stations…' : station}
          onFocus={showList}
          onClick={() => { if (!open) showList() }}
          onBlur={() => setOpen(false)}
          onChange={e => {
            setQuery(e.target.value)
            setOpen(true)
            setActiveIndex(0)
          }}
          onKeyDown={e => {
            if (e.key === 'Escape') {
              setOpen(false)
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              if (!open) showList()
              else if (matches.length) {
                const delta = e.key === 'ArrowDown' ? 1 : -1
                setActiveIndex((activeIndex + delta + matches.length) % matches.length)
              }
            } else if (open && e.key === 'Enter') {
              e.preventDefault()
              if (matches[activeIndex]) select(matches[activeIndex])
            }
          }}
        />
        <button
          type="button"
          aria-label={open ? 'Close ' + label + ' stations' : 'Show ' + label + ' stations'}
          tabIndex={-1}
          onMouseDown={e => e.preventDefault()}
          onClick={() => {
            if (open) input.current?.blur()
            else {
              input.current?.focus()
              showList()
            }
          }}
          className="-mr-3 flex h-full w-11 shrink-0 items-center justify-center text-muted"
        >
          <ChevronDown size={18} className={open ? 'rotate-180' : ''} />
        </button>
      </div>
      {open && (
        <ul
          role="listbox"
          aria-label={label + ' stations'}
          id={id + '-list'}
          ref={list}
          className="absolute z-20 mt-1.5 max-h-56 w-full overflow-auto rounded-xl border border-edge bg-white p-1.5 shadow-xl"
        >
          {matches.map((name, index) => (
            <li
              role="option"
              key={name}
              id={id + '-' + index}
              aria-selected={station === name}
              onMouseDown={e => e.preventDefault()}
              onClick={() => select(name)}
              onMouseMove={() => setActiveIndex(index)}
              className={'flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-sm ' +
                (index === activeIndex ? 'bg-blue-50 text-blue-800' : '')}
            >
              {name}
              {station === name && <Check size={15} className="text-brand" />}
              <span className="ml-auto flex gap-1">
                {linesAt(name).map(line =>
                  <span key={line.name} className="size-2.5 rounded-full" title={line.name} style={{ backgroundColor: line.color }} />
                )}
              </span>
            </li>
          ))}
          {!matches.length && <li className="px-3 py-4 text-sm text-muted">No stations found</li>}
        </ul>
      )}
    </div>
  )
}
