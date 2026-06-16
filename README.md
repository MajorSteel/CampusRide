# CampusRide

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat&logo=socketdotio&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat)

![Landing Page Preview](docs/images/landing_page.png)

**A Real-Time Campus Mobility & Ride Management Platform** built for IIT Roorkee.

CampusRide is a venture-grade full-stack platform designed to seamlessly connect passengers and drivers within a campus environment. Moving away from manual requests and chaotic coordination, this platform features a **Smart Auto-Dispatch Engine**, **Live Digital Twin Telemetry**, and predictive demand forecasting.

## Architecture & Tech Stack

### Backend
- **Framework**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Real-Time**: Socket.IO
- **Security**: JWT-based RBAC (Admin, Driver, Passenger)

### Frontend
- **Framework**: Next.js 15 (App Router), React 19
- **Design System**: Tailwind CSS v4, custom ShadCN UI
- **State Management**: Zustand (Auth, Socket & High-frequency Ride telemetry)
- **Data Fetching**: Axios interceptors
- **Mapping**: React-Leaflet with custom CARTO basemaps

## High-Impact Features

### 1. Operations Center (Live Digital Twin)
A Command Center operating at 60 FPS natively rendering live driver movement, active routing, and heatmap hotspots explicitly tailored to IIT Roorkee (Library, MAC, SAC, Rajendra Bhawan).

![Operations Center](docs/images/operations_center.png)

### 2. Smart Auto-Dispatch Engine & Driver Hub
Automatically matches passenger requests with the absolute best driver in real-time. Evaluates: Driver location (Haversine distance), EV battery levels, current vehicle workload (for pooling), and dynamic Reputation Tiers (Gold/Silver/Bronze).

![Driver Hub](docs/images/driver_hub.png)

### 3. Ride Map & Passenger Interface
"Apple Maps" inspired UX, map-first, immersive, with floating solid-white collapsible panels for immediate ride dispatch.

![Ride Map](docs/images/ride_map.png)

### 4. Global Ride History
A unified ledger of all campus operations, tracking statuses and routing for historical analytics.

![Global History](docs/images/global_history.png)

### 5. Settings & Profile Management
Dynamic user management ensuring accurate telemetry mapping for active accounts.

![Settings](docs/images/settings.png)

## Real-Time Websocket Architecture
Powered by `Socket.IO`. Instantly emits dispatch offers directly to drivers, broadcasts high-frequency location telemetry, and handles SOS Emergency alerts instantly.

## Predictive AI Demand (Simulated)
Simulates Machine Learning models (like XGBoost) to forecast the next hour's campus demand vs actual load, allowing preemptive fleet repositioning.

## Advanced Pooling & Carbon Dashboard
Implements campus shuttle logic handling partial vehicle capacities. Calculates and tracks `CarbonSaved` per ride, promoting sustainable campus mobility.

## Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
# Set up your local Postgres database and add the URL to .env
npx prisma migrate dev --name init
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000` to access the platform.

## Design Philosophy
The UX is modeled after top-tier tools: **"Attio designed Uber Operations for IIT Roorkee, with Apple Maps as the primary interaction model and Linear as the information architecture reference."** 
It aggressively avoids generic dashboards and heavy glassmorphism in favor of floating, crisp, solid-white panels and a global `CMD+K` Command Palette.

---
*Developed for the IIT Roorkee Real-Time Campus Mobility Hackathon.*
