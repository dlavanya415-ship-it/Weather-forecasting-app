# Stratus Weather

A responsive, modern Weather Forecasting Web Application built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Vite**. Designed with clean atmospheric theming, tabular meteorological telemetry, interactive SVG data visualization, and zero-setup live weather forecasting.

## Features

- **Location Search & Geolocation**
  - Debounced city and postal/PIN code autocomplete powered by Open-Meteo Geocoding and OpenStreetMap Nominatim.
  - Full keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`) in the search dropdown.
  - Browser geolocation ("Use My Location") with reverse geocoding and a graceful fallback to San Francisco if permission is denied or unavailable.
  - Persistent saved and recent cities stored in `localStorage`.

- **Current Weather Dashboard**
  - Prominent current temperature display with an instant **°C / °F** unit switch (also converts wind speed between `km/h` and `mph`, and visibility between `km` and `mi`).
  - Condition-aware atmospheric iconography, local destination clock, summary prose, and "Feels like" / High / Low values.
  - 6-card meteorological grid: **Humidity** (with dew point), **Wind Speed & Compass Direction**, **Barometric Pressure**, **UV Index** (with risk scale), **Visibility**, and **Sunrise / Sunset** with a live SVG solar arc.

- **Hourly & 7-Day Forecasts**
  - Horizontally scrollable 24-hour forecast strip with desktop scroll controls, condition icons, temperatures, and precipitation chances.
  - 7-day daily outlook featuring scaled temperature range bars relative to the week's minimum and maximum temperatures.

- **Interactive 24-Hour Trend Chart & Dynamic Theming**
  - Custom responsive SVG spline chart toggling between **Temperature** and **Precipitation Probability** with pointer/touch scrubbing and keyboard arrow navigation.
  - Dynamic day/night and weather-condition visual themes (clear day, overcast, rain/storm, extreme heat, night sky) calibrated for WCAG AA contrast.
  - Geometry-matched loading skeletons, empty states, and non-blocking error/fallback notices.

## Project Structure

```text
src/
├── components/
│   ├── CurrentWeatherHero.tsx  # Primary temperature display, unit toggle, and save control
│   ├── DailyForecast.tsx       # 7-day forecast rows with scaled temperature range bars
│   ├── HourlyForecast.tsx      # 24-hour horizontally scrollable strip
│   ├── LoadingSkeleton.tsx     # Skeleton layout matching populated dashboard geometry
│   ├── MetricsGrid.tsx         # Humidity, wind dial, pressure, UV bar, visibility, solar arc
│   ├── SearchBar.tsx           # Autocomplete search, geolocation trigger, saved/recent bar
│   ├── TrendChart.tsx          # Interactive custom SVG temperature & precipitation chart
│   └── WeatherIcon.tsx         # Day/night and condition-mapped vector weather icons
├── data/
│   └── demoWeather.ts          # Preset locations and deterministic multi-climate fallback
├── services/
│   └── weatherApi.ts           # Open-Meteo, optional OpenWeatherMap, & Nominatim geocoding
├── types/
│   └── weather.ts              # Core TypeScript domain models
├── utils/
│   └── weatherUtils.ts         # Unit conversions, WMO code mapping, and atmosphere themes
├── App.tsx                     # Root state management, localStorage sync, & responsive layout
└── index.css                   # Tailwind CSS v4 config, typography, and motion preferences
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Environment Variables (Optional)

Stratus works out of the box using the free **Open-Meteo** API with no API key required, and automatically falls back to built-in sample climate data if offline.

If you prefer to route weather requests through **OpenWeatherMap**, copy `.env.example` to `.env` and add your key:

```bash
cp .env.example .env
```

```env
VITE_OPENWEATHER_API_KEY="your_openweathermap_api_key"
```

### Development & Build

```bash
# Start local development server on port 3000
npm run dev

# Typecheck
npm run lint

# Build production bundle
npm run build
```
