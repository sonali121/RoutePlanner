import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lines, stationNames, transferMinutes } from '../src/data/network'
import { findRoute } from '../src/services/routeFinder'

test('each line has a positive duration for each adjacent station pair', () => {
  for (const line of lines) {
    assert.equal(line.minutes.length, line.stations.length - 1)
    assert.ok(line.minutes.every(minutes => minutes > 0))
  }
})

test('the fastest trip to Airport includes a three-minute transfer at City Hall', () => {
  const trip = findRoute({ from: 'Central Station', to: 'Airport', maxTransfers: 'Any' })
  assert.ok(trip)
  assert.equal(trip.minutes, 24)
  assert.equal(trip.stops, 7)
  assert.deepEqual(trip.legs.map(leg => leg.line.name), ['Blue Line', 'Green Line'])
  assert.equal(trip.legs[1].stations[0], 'City Hall')
})

test('limits exclude unavailable routes and allow direct trips', () => {
  const trip = { from: 'West End', to: 'Airport' } as const
  assert.equal(findRoute({ ...trip, maxTransfers: 1 }), null)
  assert.equal(findRoute({ ...trip, maxTransfers: 2 })?.legs.length, 3)
  assert.equal(findRoute({ from: 'City Hall', to: 'Airport', maxTransfers: 0 })?.minutes, 9)
  assert.equal(findRoute({ from: 'Museum', to: 'Museum', maxTransfers: 'Any' }), null)
})

test('all station pairs are connected and journeys respect their limits in both directions', () => {
  for (const from of stationNames) {
    for (const to of stationNames) {
      if (from === to) continue
      const fastest = findRoute({ from, to, maxTransfers: 'Any' })
      assert.ok(fastest)
      let best = Infinity
      for (const limit of [0, 1, 2, 3] as const) {
        const trip = findRoute({ from, to, maxTransfers: limit })
        const back = findRoute({ from: to, to: from, maxTransfers: limit })
        assert.equal(trip?.minutes, back?.minutes)
        if (!trip) {
          assert.equal(best, Infinity)
          continue
        }
        assert.ok(trip.minutes <= best)
        best = trip.minutes
        assert.ok(trip.legs.length - 1 <= limit)
        assert.equal(trip.legs[0].stations[0], from)
        assert.equal(trip.legs.at(-1)?.stations.at(-1), to)
        assert.equal(trip.stops, trip.legs.reduce((n, leg) => n + leg.stations.length - 1, 0))
        assert.equal(trip.minutes, trip.legs.reduce((n, leg) => n + leg.minutes, 0) + (trip.legs.length - 1) * transferMinutes)
      }
      assert.equal(fastest.minutes, best)
    }
  }
})
