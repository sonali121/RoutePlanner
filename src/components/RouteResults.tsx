import { Fragment, useState } from 'react'
import { ArrowLeftRight, ChevronDown, CircleDot, Clock3, Map, RouteOff, TrainFront } from 'lucide-react'
import { transferMinutes } from '../data/network'
import type { Journey, Leg, RouteQuery } from '../services/routeFinder'

function Ride({ leg }: { leg: Leg }) {
  const [expanded, setExpanded] = useState(false)
  const { line, stations, minutes } = leg
  const stops = stations.length - 1

  return (
    <div className="ride" style={{ borderColor: line.color }}>
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="line-badge" style={{ backgroundColor: line.color }}>
          <TrainFront size={15} aria-hidden />
          {line.name}
        </span>
        {stops === 1 ? <span className="text-muted">1 stop</span> : (
          <button
            className="flex items-center gap-1 py-1 text-muted hover:text-brand"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {stops} stops
            <ChevronDown size={15} className={expanded ? 'rotate-180' : ''} />
          </button>
        )}
        <span className="ml-auto font-medium text-muted">{minutes} min</span>
      </div>
      {expanded && (
        <ol className="mt-2.5 space-y-2 text-muted" aria-label="Intermediate stops">
          {stations.slice(1, -1).map(name =>
            <li className="relative" key={name}>
              <span className="minor-stop" style={{ borderColor: line.color }} />
              {name}
            </li>
          )}
        </ol>
      )}
    </div>
  )
}

function Timeline({ journey }: { journey: Journey }) {
  const { legs } = journey
  const last = legs[legs.length - 1]

  return (
    <div className="timeline">
      {legs.map(({ line, stations }, index) => (
        <Fragment key={index}>
          <div className="station">
            <span className="station-dot" style={{ borderColor: index ? '#344359' : line.color }} />
            {stations[0]}
          </div>
          {index > 0 && (
            <div className="transfer">
              <ArrowLeftRight size={15} />
              <span>Transfer to {line.name}</span>
              <span className="ml-auto">{transferMinutes} min</span>
            </div>
          )}
          <Ride leg={legs[index]} />
        </Fragment>
      ))}
      <div className="station">
        <span className="station-dot" style={{ borderColor: last.line.color }} />
        {last.stations.at(-1)}
      </div>
    </div>
  )
}

type Props = {
  journey: Journey | null
  query: RouteQuery
  onMap: () => void
}

export function RouteResults({ journey, query, onMap }: Props) {
  const sameStation = query.from === query.to

  return (
    <section className="card results" aria-live="polite" aria-label="Route results" tabIndex={-1}>
      <div className="flex items-center justify-between">
        <h2>Your journey</h2>
        {journey && (
          <button onClick={onMap} className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            <Map size={17} /> View on map
          </button>
        )}
      </div>

      {!journey ? (
        <div className="mx-auto flex min-h-72 max-w-xs flex-col items-center justify-center gap-3 text-center">
          <RouteOff size={36} className="mb-1 text-brand" />
          <h3 className="text-lg font-semibold">{sameStation ? 'Choose different stations' : 'No route found'}</h3>
          <p className="text-sm leading-6 text-muted">
            {sameStation
              ? 'Both stations are the same. Change your starting point or destination and try again.'
              : 'Try increasing the maximum transfers or selecting another station.'}
          </p>
        </div>
      ) : (
        <>
          <dl className="summary">
            {[
              { label: 'Travel time', value: journey.minutes + ' min', Icon: Clock3 },
              { label: 'Stops', value: journey.stops, Icon: CircleDot },
              { label: 'Transfers', value: journey.legs.length - 1, Icon: ArrowLeftRight },
            ].map(({ label, value, Icon }) => (
              <div key={label} className="flex flex-col-reverse items-center justify-center gap-1">
                <dt className="text-[13px] text-muted sm:text-sm">{label}</dt>
                <dd className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl">
                  <Icon className="size-[19px] text-brand sm:size-[22px]" strokeWidth={2.2} />
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <Timeline journey={journey} />
        </>
      )}
    </section>
  )
}
