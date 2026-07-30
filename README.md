# 🔴 Vortex Pokédex — Live React Application

A responsive, high-performance, light-themed Pokédex web application built with **React**, **React Router**, and **Vite**. It integrates live with the public **PokeAPI** to fetch details, stats, abilities, and species descriptions for Gen-1 Pokémon.

> 🌐 **Live Deployed Link:** **`[YOUR_LIVE_DEPLOYED_URL_HERE]`** *(After deploying to Vercel or Netlify, paste your live URL here)*

---

## ✨ Features

- **Live API Integration:** Fetches Pokémon profiles directly from the PokeAPI.
- **Robust Client Routing:** Implemented with `react-router-dom` for fluid transitions between:
  - **`Home (/)`**: Grid list view of Pokémon with interactive type filters, search, and favoriting.
  - **`Favorites (/favorites)`**: Shows your custom collection of favorited Pokémon saved dynamically to `localStorage`.
  - **`Detail (/pokemon/:name)`**: Rich detailed database view containing animated stats charts, species entry descriptions, weight/height metrics, abilities, and moves.
- **Dynamic Favorites System:** Save your favorite Pokémon locally using `localStorage`. Instantly synchronized badge indicators in the header show the size of your collection.
- **Client-Side Search:** Search Pokémon in real-time by Name or National Pokedex ID.
- **Interactive Type Filtering:** Filter Pokémon by their primary or secondary type (e.g., Fire, Water, Grass).
- **Flex/Grid Sorting:** Sort results by ID (ascending/descending) or Name (A-Z/Z-A).
- **Skeleton Loaders:** Shimmer card skeleton structures render while data loads for a premium user experience.
- **Light Theme Design System:** Built with warm background tones, card lifts, and custom glow effects colored dynamically to each Pokémon's primary type.
- **Robust Error States:** Informative error views with "Retry" triggers if the PokeAPI experiences rate limits or network issues.

---

## 🛠️ Tech Stack

- **Core Library:** React 19
- **Build Tool:** Vite
- **Routing:** React Router v7 (`react-router-dom`)
- **Styling:** Custom Vanilla CSS (light theme)
- **API Client:** Fetch API (with native async/await patterns)

---

## 🚀 Getting Started

Follow these steps to run the application locally on your machine:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18 or higher is recommended).

### 2. Clone and Setup
Extract or clone the project, open your terminal in the directory, and run:

```bash
# Install all required dependencies
npm install

# Start the local development server
npm run dev
```

### 3. Open in Browser
Open [http://localhost:5173](http://localhost:5173) in your browser to explore the Pokédex!

---

## 🏗️ Production Build and Linting

To check for any compilation issues or run code cleanup:

```bash
# Build the project (creates distribution files in /dist)
npm run build

# Run Oxlint checker
npm run lint
```

---

## ☁️ Deployment Instructions

Both Vercel and Netlify auto-detect Vite + React projects. Follow these simple steps:

### Option A: Deploy with Vercel (Recommended)
1. Push this project folder to your GitHub repository.
2. Sign in to [Vercel](https://vercel.com/) and click **Add New** > **Project**.
3. Select your GitHub repository and click **Deploy**. Vercel will build and host it automatically.
4. **SPA Rewrite Configured:** The project includes a `vercel.json` file to prevent 404 errors when reloading sub-routes.

### Option B: Deploy with Netlify
1. Sign in to [Netlify](https://www.netlify.com/) and select **Import from Git**.
2. Select your GitHub repository.
3. Keep the default settings (Build command: `npm run build`, Publish directory: `dist`) and click **Deploy**.
4. **SPA Rewrite Configured:** The project includes a `public/_redirects` file to handle routing rewrites.
