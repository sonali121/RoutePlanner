import { lines, transferMinutes, type Line, type Station } from '../data/network'

export type RouteQuery = {
  from: Station
  to: Station
  maxTransfers: 'Any' | 0 | 1 | 2 | 3
}

export type Leg = {
  line: Line
  stations: Station[]
  minutes: number
}

export type Journey = {
  minutes: number
  stops: number
  legs: Leg[]
}

type Edge = { to: Station; minutes: number; line: Line }
const network = new Map<Station, Edge[]>()

function connect(from: Station, edge: Edge) {
  const edges = network.get(from) ?? []
  edges.push(edge)
  network.set(from, edges)
}

for (const line of lines) {
  line.minutes.forEach((minutes, index) => {
    const from = line.stations[index]
    const to = line.stations[index + 1]
    connect(from, { to, line, minutes })
    connect(to, { to: from, line, minutes })
  })
}

// Dijkstra's algorithm. Arriving on a different line or with more transfers
// available can change which onward connections are fastest or even possible.
export function findRoute({ from, to, maxTransfers }: RouteQuery): Journey | null {
  if (from === to) return null

  const queue: (Journey & { station: Station })[] = [
    { station: from, minutes: 0, stops: 0, legs: [] },
  ]
  const visited = new Set<string>()

  while (queue.length) {
    queue.sort((a, b) => a.minutes - b.minutes || a.legs.length - b.legs.length)
    const { station, minutes, stops, legs } = queue.shift()!
    if (station === to) return { minutes, stops, legs }

    const current = legs.at(-1)
    const key = [station, current?.line.name, maxTransfers === 'Any' ? '' : legs.length].join('|')
    if (visited.has(key)) continue
    visited.add(key)

    for (const edge of network.get(station) ?? []) {
      const continuing = current?.line === edge.line
      const transfer = current && !continuing
      if (transfer && maxTransfers !== 'Any' && legs.length > maxTransfers) continue

      const nextLeg: Leg = {
        line: edge.line,
        stations: continuing ? [...current.stations, edge.to] : [station, edge.to],
        minutes: (continuing ? current.minutes : 0) + edge.minutes,
      }
      queue.push({
        station: edge.to,
        minutes: minutes + edge.minutes + (transfer ? transferMinutes : 0),
        stops: stops + 1,
        legs: continuing ? [...legs.slice(0, -1), nextLeg] : [...legs, nextLeg],
      })
    }
  }

  return null
}
