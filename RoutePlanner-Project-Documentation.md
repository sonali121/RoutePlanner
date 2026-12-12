# RoutePlanner

*Metro project documentation · v1.0.0 · December 2026*

## Summary

RoutePlanner finds the fastest metro trip within a rider’s transfer limit. Its 22 stations and four lines form a fictional network. The app runs in a browser without a login, database or backend.

Open **Metro.html** to see the sample trip from Central Station to Airport. It takes **24 minutes** and covers **7 stops**, with **1 transfer** at City Hall.

![The Blue, Green, Red and Orange lines connect 22 stations. Park Street, City Hall, East Park and Airport are interchanges.](docs/images/network.png)

**Figure 1.** The sample metro network. Double circles mark stations where riders can change lines.

## Using the two tabs

| Tab | How to use it |
| --- | --- |
| **Route Planner** | Search the **From** and **To** lists, or swap the stations. Set **Maximum transfers** to Any, 0, 1, 2 or 3. Select **Find Route** to update the journey. Expand a stop count to see intermediate stations. |
| **Network Map** | Open this tab to see all lines. Select **View on map** from a journey to highlight it. Drag to pan, use + and − to zoom, and select **Show full network** to clear the highlight. |

For a direct ride, choose **0** transfers. **Any** allows the route finder to use as many changes as needed.

## How to run RoutePlanner

### Open the offline version

Double-click **Metro.html** in the RoutePlanner folder. The file contains all the code, images and fonts, so it works offline without a server.

Git excludes this file. Run `npm run standalone` after setup to create it.

### Start the development server

In Terminal, check `node -v` and `npm -v`. This build used **Node.js 22.16.0** and **npm 10.9.2**.

1. **Open the project folder.** Adjust the path if you moved or cloned the project.

   ```bash
   cd ~/Documents/Projects/RoutePlanner
   ```

2. **Install dependencies and start Vite.** Run `npm ci` on first setup or when the lockfile changes. It needs network access for uncached packages. Use `npm run dev` for later runs.

   ```bash
   npm ci
   npm run dev
   ```

3. **Open the URL** printed by Vite, usually <http://localhost:5173>. Keep Terminal open as you edit. Press **Control+C** to stop Vite.

### Build and test commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs the route tests in `tests/routeFinder.test.ts`. |
| `npm run build` | Checks TypeScript and builds the site in `dist/`. |
| `npm run preview` | Serves the existing `dist/` build locally. Run build first. |
| `npm run standalone` | Builds the app and refreshes the offline Metro.html file. |

**If Terminal can’t find Node.js**, install Node.js and npm. On this Mac, you can also use the temporary runtime if it still exists. Run this in the same Terminal window before step 2.

```bash
export PATH="/private/tmp/node-v22.16.0-darwin-arm64/bin:$PATH"
```

## High-level architecture

React manages the two tabs in a single page. TypeScript defines the network and route data. Tailwind CSS handles the responsive layout, and Vite bundles the app for the browser.

![SearchForm supplies a query to App.tsx. The route finder returns the journey to App.tsx for RouteResults and NetworkMap. Both views and the route finder use network.ts.](docs/images/architecture.png)

**Figure 2.** Blue arrows trace a route request and its result. Green arrows show shared network data.

### From search to map

1. **Read the form.** App.tsx keeps the draft separate from the last result. Select **Find Route** to apply any changes to the stations or transfer limit.

2. **Find a route.** The search takes two stations and a transfer limit. It returns one leg per continuous ride on a line, or `null` if the stations match or no route fits the limit.

3. **Show the trip.** RouteResults and NetworkMap display the same journey.

### Where to make changes

| Source location | Responsibility |
| --- | --- |
| `src/App.tsx` | Tabs, form state and submitted journeys. |
| `src/components/` | Station search, form, timeline and SVG map. |
| `src/data/network.ts` | Station names, map positions, line order and travel times. |
| `src/services/routeFinder.ts` | Graph construction and route selection. |
| `src/index.css` | Styles and the single-column layout at 760 px or less. |

## Routing and verification

### How the search works

Each link between stations has a line and travel time in both directions. Each arrival adds one stop. A line change adds **3 minutes** and no extra stop.

Dijkstra’s algorithm explores the fastest options first. At each station it tracks the arrival line and, when a limit applies, the transfers used. A route that reaches a station later may still be faster overall if it avoids a transfer. Ties favor fewer transfers.

### Example trip from Central Station to Airport

| Stage | Route or action | Stops | Time |
| --- | --- | --- | --- |
| **Blue Line** | Ride to City Hall via Museum, Park Street and Riverfront. | 4 | 12 min |
| **Transfer** | Change to the Green Line at City Hall. | 0 | 3 min |
| **Green Line** | Ride to Airport via Garden District and Lakeside. | 3 | 9 min |
| **Total** | **One transfer** | **7** | **24 min** |

The trip includes 21 minutes on the train and 3 minutes to transfer. The app uses fixed times, so estimates exclude live delays and timetable changes.

### Check the results

Run `npm test` to check all **462 ordered station pairs** with each of the five transfer settings. Use these examples to check the interface manually.

| From and To | Transfer limit | Expected result |
| --- | --- | --- |
| **City Hall to Airport** | 0 | 9 min, 3 stops, direct ride. |
| **West End to Airport** | 1 | No route found. Increase the limit. |
| **West End to Airport** | 2 | 29 min, 8 stops, 2 transfers. |
| **Museum to Museum** | Any | Choose different stations. |

### Updating the mock data

Edit `src/data/network.ts`. Assign each station a name and map position. Reuse its name on connecting lines. Enter one positive travel time per adjacent pair of stations, then rerun the tests and check the map labels.

## Prompts used to create RoutePlanner

### Original app request

```text
Build a simple, responsive Route Planner web application
using React, TypeScript and Tailwind CSS.

The application should have exactly two tabs:
1. Route Planner
2. Network Map

Use a clean, modern design inspired by public transit
applications, with a white background, rounded cards,
subtle shadows and color-coded transit lines.

The Route Planner tab should contain:
- Searchable From and To station dropdowns
- A swap stations button
- Maximum transfers dropdown (Any, 0, 1, 2, 3)
- Find Route button
- A results section showing total travel time,
  number of stops and transfers
- A vertical timeline showing the journey with
  color-coded lines and transfer details

Keep the application simple. No authentication,
database or backend is required.

Use mock data initially.
```

### Follow-up prompts

These prompts appear in the order they were sent, with the original wording preserved.

| Stage | Prompt |
| --- | --- |
| Architecture review | Dont start coding yet, show me the high larchitecture first |
| Implementation | Go ahead and code it up |
| Local preview | Tell me the details to run the project to view the UI |
| Project naming | Rename project from JavaProject to RoutePlanner |

The implementation prompt approved the [architecture](#high-level-architecture) proposed during review. That proposal introduced Vite, an interactive SVG map, and Dijkstra’s algorithm for finding the fastest route within the transfer limit.
