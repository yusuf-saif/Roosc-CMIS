# Product Requirements Document (PRD)
## Construction Management Information System (CMIS) — Kaduna State ROOSC Project (NGA-1039)

### 1. Executive Summary & Scope
The Kaduna State Reaching Out-of-School Children (ROOSC) Project requires a centralized, auditable CMIS to plan, supervise, and report on civil works across **23 Local Government Areas (LGAs)** covering **272 school sites** (**102 new school constructions** and **170 school rehabilitations/renovations**).

### 2. Core Functional Modules
1. **Project & Contract Registry:** Track contract packages, sites (LGA, ward, coordinates), contractors, supervising consultants, contract values, commencement/completion dates, defects liability periods, and multi-donor funding sources (IsDB, Kuwait Fund, GPE, Education Above All, UNICEF, Save the Children).
2. **BOQ & Scope Management:** Import structured Excel Bills of Quantities (BOQs), track baseline quantities/rates, and log approved rescoping items.
3. **Work Programme & Scheduling:** Upload baseline activity schedules, compute weighted planned vs. actual physical progress, track milestones, analyze delays, and process Extensions of Time (EoT).
4. **Physical Progress Monitoring:** Weekly/monthly weighted progress rollups by activity, site, LGA, contractor, and overall portfolio.
5. **Financial & IPC Management:** Track advance payments, Interim Payment Certificates (IPCs), retention deductions, advance amortizations, certified vs. paid amounts, and remaining contract balances.
6. **Site Inspection & QA/QC (Offline PWA):** Mobile-first inspection checklists with offline IndexedDB persistence, mandatory GPS coordinates, geotagged site photos, material approvals, and Non-Conformance Reports (NCRs) with corrective-action closure loops.
7. **Variation & Change Management:** Digital variation requests capturing cost/time impact, technical justification, multi-stage approvals, and automatic revised contract value updates.
8. **Risk & Issue Register:** Probability × impact scoring matrix, mitigation owners, target dates, and status tracking.
9. **Electronic Document Management System (EDMS) & Reporting:** Versioned storage for drawings, BOQs, site instructions, minutes, and IPCs with full audit logs and filtered PDF/Excel donor exports.

### 3. Role-Based Access Control (12 Mandatory Roles)
1. `project_coordinator` — Full executive visibility, final approval authority on Variations, EoTs, and IPC certification.
2. `deputy_project_coordinator` — Portfolio oversight, secondary approval authority, delay escalations.
3. `project_engineer` — Technical review of work programmes, variations, site inspections, and NCR closures.
4. `project_architect` — Design drawings, architectural revisions, material and workmanship approvals.
5. `quantity_surveyor` — BOQ baseline validation, IPC valuations, variation cost verification, retention/advance checks.
6. `me_officer` — KPI monitoring, donor reporting exports (IsDB/GPE/UNICEF), LGA/ward progress analytics.
7. `safeguards_officer` — Environmental & social safeguards checklists, site compliance, safety NCRs.
8. `ict_admin` — User provisioning, role assignment, audit log review, backup health.
9. `supervising_consultant` — Site inspections, NCR issuance, IPC verification, contractor progress endorsement.
10. `contractor` — Restricted portal to upload work programmes, submit weekly/monthly progress, submit IPC claims, and respond to NCRs for assigned contracts only.
11. `supervising_engineer` — Resident field inspection logging, geotagged photo uploads, daily site instructions.
12. `government_official` — Read-only executive dashboard and filtered reporting access.
