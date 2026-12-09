# System Architecture & Core Workflows

### 1. High-Level Deployment Topology
```text
[PMU Desktop / Laptop] ──(HTTPS / WSS)──> [Cloudflare WAF & CDN]
[Field Engineer PWA]   ──(HTTPS Sync)───>         │
                                                  ▼
                                      [Nginx + PHP 8.3 (Laravel 13)]
                                       ├── Inertia.js Web Portal
                                       ├── /api/v1/field Sync API
                                       ├── Laravel Reverb (WebSockets)
                                       └── Laravel Horizon (Workers)
                                          ├── PostgreSQL 16 + PostGIS
                                          ├── Redis (Cache / Queue / PubSub)
                                          ├── Cloudflare R2 (Photos & EDMS)
                                          └── Brevo API (Transactional Email)
```

### 2. Core Workflow 1: IPC Financial Valuation & Approval Flow
1. **Contractor** submits draft IPC claiming current cumulative quantities against approved BOQ line items.
2. **Supervising Consultant** verifies physical measurements on site and endorses certified quantities.
3. **Quantity Surveyor (PMU)** reviews automated valuation:
   - `Gross Work Done = SUM(Certified Qty * Unit Rate)`
   - `Previous Certified = SUM(Prior Approved IPC Gross)`
   - `Current Gross = Gross Work Done - Previous Certified`
   - `Retention Deduction = Current Gross * Retention %` (capped at max retention limit)
   - `Advance Recovery = Current Gross * Advance Recovery %` (active once progress >= threshold, up to unrecovered advance balance)
   - `Net Payable = Current Gross - Retention Deduction - Advance Recovery`
4. **Project Coordinator** grants final certification; Reverb broadcasts instant in-app alert to Finance/PMU and Brevo dispatches official PDF certificate notification.

### 3. Core Workflow 2: Offline Field Inspection & NCR Closure
1. **Field Engineer** opens PWA at remote school site (offline), selects site, captures GPS coordinates, fills QA checklist, and attaches photos.
2. Payload is written to IndexedDB (`sync_queue` status = `pending`).
3. When 4G/Wi-Fi is detected, `syncManager.ts` uploads metadata + photos to `POST /api/v1/field/sync` using `client_uuid` for idempotency.
4. If any checklist item is marked `Non-Compliant`, Laravel automatically spawns an **NCR**, broadcasts a real-time **Reverb** alert to the Contractor and Project Engineer, and sends a **Brevo** email with the response deadline.
