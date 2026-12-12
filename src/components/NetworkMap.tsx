import { useRef, useState } from 'react'
import { ArrowRight, Maximize, Minus, Plus } from 'lucide-react'
import { lines, linesAt, stationNames, stations, type Station } from '../data/network'
import type { Journey } from '../services/routeFinder'

function points(names: Station[]) {
  return names.map(name => stations[name].slice(0, 2).join(',')).join(' ')
}

type Props = {
  journey: Journey | null
  highlight: boolean
  onHighlight: (highlight: boolean) => void
}

export function NetworkMap({ journey, highlight, onHighlight }: Props) {
  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [zoom, setZoom] = useState(1)
  const route = highlight && journey ? journey.legs : []
  const stops = new Set(route.flatMap(leg => leg.stations))
  const from = route[0]?.stations[0]
  const to = route.at(-1)?.stations.at(-1)

  function zoomTo(nextZoom: number) {
    const view = viewport.current!
    const x = (view.scrollLeft + view.clientWidth / 2) / view.scrollWidth
    const y = (view.scrollTop + view.clientHeight / 2) / view.scrollHeight
    setZoom(nextZoom)
    requestAnimationFrame(() => {
      view.scrollTo(x * view.scrollWidth - view.clientWidth / 2, y * view.scrollHeight - view.clientHeight / 2)
    })
  }

  return (
    <section className="card mt-6 sm:mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl">Network Map</h1>
        {journey && (
          <button
            className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-brand hover:bg-blue-100"
            onClick={() => onHighlight(!highlight)}
          >
            {highlight ? 'Show full network' : 'Show my route'}
          </button>
        )}
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-muted">
        {highlight ? (
          <div className="flex items-center gap-2">
            {from} <ArrowRight size={16} /> {to}
          </div>
        ) : (
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {lines.map(line => (
              <span key={line.name} className="flex items-center gap-2">
                <span className="h-1.5 w-5 rounded" style={{ backgroundColor: line.color }} />
                {line.name}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <button className="map-tool" title="Zoom out" disabled={zoom === 1} onClick={() => zoomTo(zoom - 0.5)}><Minus size={17} /></button>
          <button className="map-tool" title="Zoom in" disabled={zoom === 3} onClick={() => zoomTo(zoom + 0.5)}><Plus size={17} /></button>
          <button className="map-tool" title="Reset map" onClick={() => {
            setZoom(1)
            viewport.current?.scrollTo(0, 0)
          }}><Maximize size={16} /></button>
        </div>
      </div>

      <div
        ref={viewport}
        className="map-viewport"
        tabIndex={0}
        aria-label="Transit map. Scroll or drag to pan."
        onPointerDown={event => {
          if (event.pointerType !== 'mouse') return
          const view = event.currentTarget
          view.setPointerCapture(event.pointerId)
          drag.current = { x: event.clientX + view.scrollLeft, y: event.clientY + view.scrollTop }
        }}
        onPointerMove={event => {
          if (!drag.current) return
          event.currentTarget.scrollTo(drag.current.x - event.clientX, drag.current.y - event.clientY)
        }}
        onLostPointerCapture={() => { drag.current = null }}
      >
        <svg
          viewBox="0 0 1040 500"
          role="img"
          aria-label={highlight ? 'Route from ' + from + ' to ' + to : 'All metro lines and stations'}
          style={{ width: zoom * 100 + '%', minWidth: 760 * zoom }}
        >
          <g fill="none" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round">
            {lines.map(line =>
              <polyline key={line.name} points={points(line.stations)} stroke={line.color} opacity={highlight ? 0.15 : 1} />
            )}
            {route.map((leg, index) =>
              <polyline key={index} points={points(leg.stations)} stroke={leg.line.color} />
            )}
          </g>
          {stationNames.map(name => {
            const [x, y, label] = stations[name]
            const services = linesAt(name)
            const interchange = services.length > 1
            const endpoint = name === from || name === to
            const left = label.includes('left')
            const right = label.includes('right')
            return (
              <g transform={'translate(' + x + ',' + y + ')'} key={name} opacity={!highlight || stops.has(name) ? 1 : 0.36}>
                {endpoint && <circle r={20} fill="#2563eb" opacity="0.18" />}
                <circle r={interchange ? 11 : 8} stroke={interchange ? '#23344e' : services[0].color} strokeWidth="4" fill="white" />
                {interchange && <circle r="4" fill="#23344e" />}
                <text
                  fontSize="16"
                  fontWeight={endpoint || interchange ? 700 : 550}
                  fill="#162744"
                  textAnchor={left ? 'end' : right ? 'start' : 'middle'}
                  x={left ? -19 : right ? 19 : 0}
                  y={label.includes('top') ? -21 : label === 'bottom' ? 33 : 6}
                >{name}</text>
              </g>
            )
          })}
        </svg>
      </div>
      <p className="mt-4 text-sm text-muted">Drag to move the map. Double circles mark transfer stations.</p>
    </section>
  )
}
