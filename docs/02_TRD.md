# Technical Requirements Document (TRD)
## Stack Specification: Laravel 13 + React 19.3 + Inertia.js v3 + PostgreSQL/PostGIS

### 1. Core Technology Stack
- **Backend Framework:** Laravel 13 (PHP 8.3+), modular domain-driven architecture (`app/Domain/*`).
- **Frontend Framework:** React 19.3 with TypeScript (strict mode) and React Compiler enabled.
- **Routing / Glue Layer:** Inertia.js v3 for web portals; Sanctum token-authenticated REST API (`/api/v1/field/*`) for offline mobile PWA sync.
- **Database:** PostgreSQL 16+ with PostGIS extension (`GEOGRAPHY(Point, 4326)`) for geospatial LGA/ward containment validation and `NUMERIC(18,2)` for financial ledgers.
- **Cache, Queues & Real-Time:** Redis + Laravel Horizon (async PDF/Excel generation, EXIF watermarking) + **Laravel Reverb** (primary real-time WebSocket in-app notifications).
- **Email Transport:** **Brevo** (`symfony/brevo-mailer`) for critical secondary email alerts (password resets, IPC certifications, overdue NCR escalations).
- **Object Storage:** Cloudflare R2 / S3-compatible bucket for site photos, engineering drawings, BOQs, and signed certificates.

### 2. Offline-First Field Inspection PWA Requirements
- **Storage Engine:** IndexedDB managed via **Dexie.js** (`roosc_field_offline_db`).
- **Offline Capabilities:**
  - Pre-cache assigned sites, active inspection checklist templates, and open NCRs while online.
  - Capture inspections, checklist responses, GPS coordinates (`navigator.geolocation`), and compressed camera photos offline.
  - Queue payloads in `sync_queue` with client-generated UUIDv4 idempotency keys so background retries never create duplicate inspections or NCRs.
- **Server-Side Photo Processing:** Validate GPS coordinates against Kaduna State bounding box, strip/preserve EXIF metadata, and burn a tamper-evident watermark (Site Code, GPS Lat/Lng, UTC Timestamp, Inspector ID) onto an archival copy via `intervention/image`.

### 3. Security, Auditability & Continuity
- **Authentication:** Session + 2FA (TOTP) for PMU/executive roles; Sanctum API tokens with device binding for mobile field inspectors.
- **Immutable Audit Trail:** `spatie/laravel-activitylog` recording `old` and `new` JSON attributes on all mutations to contracts, BOQ items, IPCs, variations, and NCRs.
- **Backup & Disaster Recovery:** Automated encrypted PostgreSQL dumps every 6 hours to off-site object storage (**RPO <= 6 hours**, **RTO <= 4 hours**).
