# UI/UX Design Schema & Frontend Architecture

### 1. Adaptive Shell Architecture
- **`PmuExecutiveLayout` (Desktop-First):** Left collapsible navigation rail, global LGA/Funding-Source context filter bar, real-time Reverb notification drawer, and multi-column KPI/S-Curve grids.
- **`PartnerPortalLayout` (Contractors & Consultants):** Scoped workspace showing only assigned contracts, pending NCR action items, IPC submission wizard, and document upload dropzones.
- **`FieldMobileLayout` (Offline PWA):** High-contrast outdoor-readable daylight theme (`>= 4.5:1` contrast), persistent offline/sync status pill (`Synced` / `3 Pending`), and bottom thumb-zone action bar for one-handed site inspection capture.

### 2. Visual Tokens & Status Semantics
- **Primary Brand:** Deep Civic Emerald (`#0F5132` / `#15803D`) paired with Slate neutrals (`#0F172A` – `#F8FAFC`).
- **Semantic Status Badges:**
  - `On Track / Certified / Closed`: Emerald (`#16A34A`)
  - `At Risk / Pending Review`: Amber (`#D97706`)
  - `Delayed / NCR Open / Overdue`: Crimson (`#DC2626`)
  - `Offline Queued`: Indigo (`#4F46E5`)
