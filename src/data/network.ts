// Coordinates and label positions use the map's 1040 × 500 viewBox.
export const stations = {
  'Central Station': [84, 243, 'top'],
  'Museum': [195, 243, 'bottom'],
  'Park Street': [305, 243, 'top-left'],
  'Riverfront': [430, 243, 'bottom'],
  'City Hall': [555, 243, 'top-right'],
  'Midtown': [680, 243, 'bottom'],
  'East Park': [800, 243, 'top-right'],
  'Harbor': [947, 243, 'bottom'],
  'University': [380, 60, 'bottom'],
  'Union Square': [500, 60, 'top'],
  'Library': [555, 115, 'right'],
  'Garden District': [555, 350, 'left'],
  'Lakeside': [640, 435, 'bottom'],
  'Airport': [895, 435, 'right'],
  'West End': [86, 419, 'top'],
  'Old Town': [236, 419, 'bottom'],
  'Stadium': [305, 350, 'right'],
  'Market Square': [305, 135, 'left'],
  'North Hills': [230, 60, 'left'],
  'Tech Park': [680, 60, 'bottom'],
  'Oakwood': [800, 60, 'right'],
  'Bayside': [800, 340, 'right'],
} as const

export type Station = keyof typeof stations

export const stationNames = (Object.keys(stations) as Station[]).sort()
export const transferMinutes = 3

export type Line = {
  name: string
  color: string
  stations: Station[]
  // Travel time for each consecutive pair of stations, in either direction.
  minutes: number[]
}

export const lines: Line[] = [
  {
    name: 'Blue Line',
    color: '#2563eb',
    stations: ['Central Station', 'Museum', 'Park Street', 'Riverfront', 'City Hall', 'Midtown', 'East Park', 'Harbor'],
    minutes: [3, 4, 2, 3, 3, 3, 4],
  },
  {
    name: 'Green Line',
    color: '#099868',
    stations: ['University', 'Union Square', 'Library', 'City Hall', 'Garden District', 'Lakeside', 'Airport'],
    minutes: [3, 2, 4, 3, 2, 4],
  },
  {
    name: 'Red Line',
    color: '#e64349',
    stations: ['West End', 'Old Town', 'Stadium', 'Park Street', 'Market Square', 'North Hills'],
    minutes: [4, 2, 3, 3, 3],
  },
  {
    name: 'Orange Line',
    color: '#ed7916',
    stations: ['Tech Park', 'Oakwood', 'East Park', 'Bayside', 'Airport'],
    minutes: [4, 5, 3, 4],
  },
]

export function linesAt(station: Station) {
  return lines.filter(line => line.stations.includes(station))
}
