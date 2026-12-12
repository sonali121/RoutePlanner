import { useRef, useState } from 'react'
import { CircleHelp, Map, Route, X } from 'lucide-react'
import { SearchForm } from './components/SearchForm'
import { RouteResults } from './components/RouteResults'
import { NetworkMap } from './components/NetworkMap'
import { findRoute, type RouteQuery } from './services/routeFinder'

const initialQuery: RouteQuery = { from: 'Central Station', to: 'Airport', maxTransfers: 'Any' }
const tabs = [
  { title: 'Route Planner', Icon: Route },
  { title: 'Network Map', Icon: Map },
]

function Help() {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        className="flex h-10 items-center gap-2 font-medium text-muted transition-colors hover:text-brand"
        onClick={() => dialog.current?.showModal()}
        aria-label="Help"
      >
        <CircleHelp size={20} />
        <span className="hidden text-[15px] sm:inline">Help</span>
      </button>
      <dialog ref={dialog} aria-labelledby="help-title" className="card m-auto max-w-md text-ink backdrop:bg-slate-900/30">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="help-title">Using Metro</h2>
          <button onClick={() => dialog.current?.close()} aria-label="Close help" className="rounded p-1 hover:bg-slate-100"><X size={20} /></button>
        </div>
        <div className="space-y-4 text-[15px] leading-relaxed text-muted">
          <p>Search for a starting station and a destination. Set maximum transfers to <strong>0</strong> for a direct ride or <strong>Any</strong> for the fastest route.</p>
          <p>Choose <strong>Find Route</strong> to see your journey. Expand the stop count on each line to see intermediate stations.</p>
          <p>Choose <strong>View on map</strong> to follow your route. Drag to pan the map and use the plus and minus buttons to zoom.</p>
          <p>Metro uses a sample network. Travel times include three minutes for each transfer.</p>
        </div>
      </dialog>
    </>
  )
}

export default function App() {
  const [activeTab, setActiveTab] = useState(0)
  const [highlight, setHighlight] = useState(false)
  const [query, setQuery] = useState(initialQuery)
  const [result, setResult] = useState(() => ({ query, journey: findRoute(query), search: 0 }))
  const panel = useRef<HTMLElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  function switchTab(index: number, showRoute = false) {
    setActiveTab(index)
    setHighlight(showRoute)
    tabRefs.current[index]?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }

  function plan() {
    setResult({ query, journey: findRoute(query), search: result.search + 1 })
    requestAnimationFrame(() => {
      const results = panel.current?.querySelector<HTMLElement>('.results')
      results?.focus({ preventScroll: true })
      results?.scrollIntoView({ block: 'nearest' })
    })
  }

  return (
    <>
      <header className="border-b border-edge bg-white">
        <div className="page-width top-bar">
          <div className="flex items-center gap-2.5 text-[26px] font-[750] tracking-[-1.2px]">
            <img src="/metro.svg" alt="" width="40" height="40" />
            Metro
          </div>
          <nav role="tablist" aria-label="Metro" className="tabs">
            {tabs.map(({ title, Icon }, index) => (
              <button
                key={title}
                ref={element => { tabRefs.current[index] = element }}
                role="tab"
                id={'tab-' + index}
                aria-controls="main-panel"
                aria-selected={activeTab === index}
                tabIndex={activeTab === index ? 0 : -1}
                onClick={() => switchTab(index)}
                onKeyDown={e => {
                  if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
                    e.preventDefault()
                    switchTab(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : 1 - activeTab)
                  }
                }}
              >
                <Icon size={19} />
                {title}
              </button>
            ))}
          </nav>
          <Help />
        </div>
      </header>
      <main ref={panel} className="page-width pb-12" role="tabpanel" id="main-panel" aria-labelledby={'tab-' + activeTab}>
        {activeTab === 0 ? (
          <>
            <div className="journey-banner">
              <div className="relative z-10">
                <h1>Plan your journey</h1>
                <p>Find the fastest route across the metro network.</p>
              </div>
            </div>
            <div className="planner-grid">
              <SearchForm query={query} setQuery={setQuery} onFind={plan} />
              <RouteResults key={result.search} {...result} onMap={() => switchTab(1, true)} />
            </div>
          </>
        ) : (
          <NetworkMap journey={result.journey} highlight={highlight} onHighlight={setHighlight} />
        )}
      </main>
    </>
  )
}
