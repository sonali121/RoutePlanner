# RoutePlanner

A React, TypeScript and Tailwind CSS metro planner with a fictional network of 22 stations and four lines. The app runs entirely in the browser.

## View the app offline

Double-click `Metro.html` in Finder. This self-contained build includes the application, artwork and Inter font. No server or network connection is required.

## Run from source

With Node.js 22.16 or a newer compatible version and npm installed, open a terminal in the RoutePlanner directory and run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. Stop the server with Ctrl+C.

| Command | Purpose |
| --- | --- |
| `npm test` | Check routing, transfer limits and travel times across every station pair |
| `npm run build` | Type check the project and generate a production site in `dist/` |
| `npm run preview` | Preview the production site locally |
| `npm run standalone` | Build the site and refresh the offline `Metro.html` file |

## Try it

The sample trip from Central Station to Airport takes 24 minutes including a three-minute transfer at City Hall. Click a stop count to reveal the intermediate stations. Choose **View on map** to highlight that journey. The **Network Map** tab also lets you explore the full network.

The station coordinates, line colors, stops, travel times and transfer time are in `src/data/network.ts`. The search in `src/services/routeFinder.ts` uses Dijkstra's algorithm. It counts each station reached after departure as one stop, with no extra stop for a line change.
