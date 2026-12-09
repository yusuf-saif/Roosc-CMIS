# Roosc-CMIS — Kaduna State ROOSC Construction Management Information System (NGA-1039)

Donor-funded Construction Management Information System governing **272 school sites** (102 new builds, 170 rehabilitations) across all **23 Local Government Areas (LGAs)** in Kaduna State.

## Tech Stack & Deployment
- **Backend:** Laravel 13, PostgreSQL 16 + PostGIS, Redis (Horizon queues & caching), Laravel Reverb (WebSockets), Cloudflare R2 (`league/flysystem-aws-s3-v3`).
- **Frontend:** React 19 + TypeScript, Inertia.js v3, Tailwind CSS / shadcn/ui, ECharts, Leaflet, Dexie.js (Offline-First IndexedDB PWA).
- **Infrastructure:** Deployed on Railway (Web, PostGIS, Redis, Horizon Worker, and Reverb services) with Cloudflare R2 for site photo/document storage.

## Quick Setup
```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm run build
```
