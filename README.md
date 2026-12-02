# Weather Intelligence App

A responsive, frontend-only meteorological dashboard built with React, TypeScript, Vite, and Tailwind CSS. It queries the public, keyless [Open-Meteo](https://open-meteo.com/) REST APIs directly from the browser—requiring no backend server, no API keys, and no environment variables.

---

## 1. Project Overview

### Key Features

- **City Search & Geocoding Disambiguation**: Search any city worldwide or jump straight to quick-select sample cities (**Chennai**, **Tokyo**, **New York**, **London**). Displays the resolved city name, region/country, timezone, and geographic coordinates (`latitude`, `longitude`), with a location-match selector when multiple geocoding candidates are returned.
- **Current Weather Dashboard**: Shows current temperature, feels-like (apparent) temperature, relative humidity (`%`), 10m wind speed (`km/h`), current precipitation (`mm`), today's high/low summary, and human-readable condition labels/icons mapped from WMO weather interpretation codes (`0`–`99`).
- **°C / °F Unit Toggle**: Instant client-side conversion between Celsius and Fahrenheit across current readings, daily forecast cards, trend chart axes/tooltips, and planning advisories.
- **7-Day Forecast Cards & Interactive Trend Chart**: Seven daily forecast cards synchronized with an interactive SVG dual-layer chart plotting high/low temperature curves alongside daily precipitation bars (`mm`). Selecting or hovering any day highlights its values across both views.
- **Rule-Based Weather Intelligence & Planning**: Evaluates current observations and the 7-day forecast window to surface actionable planning guidance:
  - **Umbrella & Rain Protection** when current precipitation or any upcoming day exceeds `2.0 mm`
  - **Hydration & Heat Advisory** when current temperature, feels-like temperature, or any daily high exceeds `32°C` (`89.6°F`)
  - **Thermal Layering Advisory** when temperatures drop below `8°C` (`46.4°F`)
  - **High Wind Advisory** when current or peak daily wind speed exceeds `30 km/h`
  - **Best Outdoor Activity Windows** ranked by dry conditions, calm winds, and comfortable temperature range
- **Loading & Error States**: Geometry-matched loading skeletons, in-button progress spinners, and clear error banners with retry/recovery actions for invalid queries, city-not-found responses, or network interruptions.

### Open-Meteo Endpoints Used

All requests run directly from the browser via `fetch` in `src/services/openMeteo.ts`:

1. **Geocoding API** (`geocoding-api.open-meteo.com`):
   ```text
   https://geocoding-api.open-meteo.com/v1/search?name={city}&count=5&language=en&format=json
   ```
   Resolves up to 5 matching cities with coordinates, country, administrative region, and timezone.

2. **Weather Forecast API** (`api.open-meteo.com`):
   ```text
   https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto
   ```
   Retrieves live current conditions and a 7-day daily forecast localized automatically to the target city's timezone.

---

## 2. Local Development Instructions

### Prerequisites

- **Node.js** `v18+` (recommended `v20+` LTS)
- **npm** `v9+`

### Commands

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Open the local URL printed by Vite in your browser (standard Vite default is `http://localhost:5173`; if `package.json` specifies `--port=3000`, pass `-- --port 5173` or update the script locally to serve on `http://localhost:5173`):
   ```bash
   npm run dev -- --port 5173
   ```

3. **Create a production build**:
   ```bash
   npm run build
   ```
   Outputs static production assets into the `dist/` directory. You can optionally preview the production bundle locally with `npm run preview`.

---

## 3. Google AI Studio to GitHub Workflow

Follow these steps to push your Weather Intelligence App from Google AI Studio Build into a GitHub repository ready for static hosting:

1. **Connect GitHub in Google AI Studio**:
   - Open your project in **Google AI Studio Build**.
   - Click the **GitHub / Export to GitHub** icon in the top toolbar and authorize your GitHub account if prompted.
   - Select an existing repository or create a new repository (e.g., `weather-intelligence-app`) and push the initial commit to `main`.

2. **Clone or Inspect the Repository**:
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```

3. **Verify Core Project Files**:
   - **`package.json`**: Confirm `"build": "vite build"` is defined in `"scripts"` and React/Vite/Tailwind dependencies (`react`, `react-dom`, `lucide-react`, `vite`, `@tailwindcss/vite`, `tailwindcss`) are present. No backend server entry point is needed for static deployment.
   - **`src/`**: Confirm all frontend modules are intact (`src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/services/openMeteo.ts`, `src/utils/weatherCodes.ts`, `src/utils/planningEngine.ts`, `src/types/weather.ts`, and `src/components/*`).
   - **`vite.config.ts`**: Confirm `@vitejs/plugin-react` and `@tailwindcss/vite` are configured and no broken server-only plugins block `vite build`.
   - **`public/_redirects`**: For Cloudflare Pages single-page application (SPA) routing and clean fallback behavior on direct subpaths or refreshes, verify `public/_redirects` exists in your repository. If it is not present yet, create `public/_redirects` with the following rule and commit it:
     ```text
     /* /index.html 200
     ```
     Vite automatically copies everything inside `public/` into `dist/` during `npm run build`.

4. **Test Build Locally Before Deploying**:
   ```bash
   npm install
   npm run build
   ```
   Verify `dist/index.html` and `dist/_redirects` (once added) exist without errors, then commit and push any updates to `main`:
   ```bash
   git add public/_redirects
   git commit -m "Add Cloudflare Pages SPA redirects"
   git push origin main
   ```

---

## 4. Cloudflare Pages Deployment Guide

### Step 1: Connect Your GitHub Repository

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and select your account.
2. In the left sidebar, go to **Workers & Pages** → **Create** → switch to the **Pages** tab → click **Import an existing Git repository**.
3. Authorize Cloudflare Pages to access your GitHub account (if not already connected) and choose your `weather-intelligence-app` repository.
4. Click **Begin setup**.

### Step 2: Configure Build Settings

Enter the following build configuration:

- **Project name**: `weather-intelligence-app` (or your preferred name)
- **Production branch**: `main`
- **Framework preset**: `Vite` (or `None`)
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Environment variables**: None required (all Open-Meteo requests are public and keyless).

Click **Save and Deploy**. Cloudflare Pages will install dependencies, execute `npm run build`, and publish the `dist` folder to a live `https://<project-name>.pages.dev` URL.

### Step 3: Validate the Live `.pages.dev` Deployment

Once the deployment status turns green, open your live `https://<project-name>.pages.dev` URL and verify the following checklist:

1. **Valid City Searches (`Chennai` and `London`)**:
   - Confirm **Chennai** loads cleanly with coordinates (`13.09°N, 80.28°E` approx.), `Asia/Kolkata` timezone, current temperature/humidity/wind/precipitation metrics, 7-day forecast cards, interactive trend chart, and planning advisories.
   - Search for **London** (or click the **London** quick-select button), verify the city disambiguation matches appear, and confirm weather data, `Europe/London` timezone, and the `°C` / `°F` toggle update accurately.
2. **Invalid City Error Handling**:
   - Enter a nonexistent query such as `XyzInvalidCity999` and submit.
   - Confirm the **City Not Found** error banner renders cleanly with **Retry** and **Load Chennai** recovery buttons and without crashing the page.
3. **Browser Refresh**:
   - Press **F5** / **Cmd+R** (and test refreshing on an anchor/subpath) to confirm the site reloads cleanly with HTTP `200` and no 404 errors.
4. **Responsive Resize**:
   - Resize the browser window across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) viewports (or use browser DevTools device emulation).
   - Verify the header, search toolbar, 4-column current metrics grid, 7-day forecast cards, SVG trend chart (horizontal scroll container on narrow screens), and planning panel remain legible with zero overlapping or clipped text.
