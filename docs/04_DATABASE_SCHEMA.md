# PostgreSQL + PostGIS Database Schema

### Core Entity Relationship Overview
- `lgas` (23) 1──* `wards` 1──* `sites` (272)
- `organizations` (Contractors & Consultants) *──* `contracts`
- `contracts` 1──* `boq_bills` 1──* `boq_items`
- `contracts` 1──* `work_programmes` 1──* `programme_activities`
- `contracts` 1──* `interim_payment_certificates` 1──* `ipc_items`
- `contracts` 1──* `variation_orders`
- `sites` 1──* `site_inspections` 1──* `non_conformance_reports`
- `contracts` 1──* `risk_registers`
- `contracts` 1──* `documents`

### Key Design Constraints
- All monetary columns use `NUMERIC(18, 2)` to eliminate floating-point rounding drift.
- `sites.location` uses `GEOGRAPHY(Point, 4326)` with a GIST spatial index.
- `site_inspections.client_uuid` and `non_conformance_reports.client_uuid` carry `UNIQUE` constraints to guarantee idempotent offline PWA synchronization.
