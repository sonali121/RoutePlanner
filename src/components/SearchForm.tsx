import { ArrowUpDown, ArrowLeftRight, ChevronDown, Search } from 'lucide-react'
import type { RouteQuery } from '../services/routeFinder'
import { StationDropdown } from './StationDropdown'

type Props = {
  query: RouteQuery
  setQuery: (query: RouteQuery) => void
  onFind: () => void
}

export function SearchForm({ query, setQuery, onFind }: Props) {
  const { from, to, maxTransfers } = query
  return (
    <form className="card flex flex-col" onSubmit={event => {
      event.preventDefault()
      onFind()
    }}>
      <h2>Trip details</h2>
      <div className="relative mt-6">
        <StationDropdown label="From" station={from} onSelect={from => setQuery({ ...query, from })} />
        <button
          type="button"
          aria-label="Swap stations"
          title="Swap stations"
          className="swap-button"
          onClick={() => setQuery({ ...query, from: to, to: from })}
        >
          <ArrowUpDown size={18} strokeWidth={2.2} />
        </button>
        <div className="mt-6">
          <StationDropdown label="To" station={to} onSelect={to => setQuery({ ...query, to })} />
        </div>
      </div>
      <label htmlFor="transfers" className="field-label mt-6">Maximum transfers</label>
      <div className="field relative">
        <ArrowLeftRight size={19} className="text-muted" />
        <select
          id="transfers"
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-xl bg-transparent pr-10 pl-[46px] outline-none"
          value={maxTransfers}
          onChange={e => {
            const value = e.target.value
            setQuery({ ...query, maxTransfers: value === 'Any' ? value : Number(value) as 0 | 1 | 2 | 3 })
          }}
        >
          {['Any', 0, 1, 2, 3].map(option => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown className="ml-auto text-muted" size={18} />
      </div>
      <button type="submit" className="mt-8 flex h-[52px] items-center justify-center gap-2.5 rounded-xl bg-brand text-[16px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 active:bg-blue-800">
        <Search size={19} strokeWidth={2.5} />
        Find Route
      </button>
    </form>
  )
}
