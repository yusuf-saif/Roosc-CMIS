# Architecture Decision Records (ADRs)

- **ADR-001: Hybrid Inertia.js v3 + Sanctum Field API:** Eliminates REST boilerplate for 90% of PMU/Contractor web screens while isolating mobile offline sync on `/api/v1/field/*`.
- **ADR-002: Laravel Reverb Primary + Brevo Secondary Notifications:** Provides instant, zero-per-message-cost WebSocket updates for active PMU/contractor users via Reverb, reserving Brevo transactional email for formal external notices and escalations.
- **ADR-003: Offline-First PWA (Dexie.js + Workbox) over Native Mobile Apps:** Avoids iOS/Android app store approval delays and dual-codebase maintenance while supporting full offline GPS photo and checklist capture across rural Kaduna wards.
- **ADR-004: PostgreSQL + PostGIS over MySQL:** Native spatial indexing (`ST_DWithin`, `ST_Contains`) verifies field inspector GPS coordinates against school site boundaries and Kaduna LGAs.
