<div align="center">

# TIMS
### Terminal Inspection & Management System

<p>
Enterprise-style terminal operations monitoring for inspections, defect workflows, SLA control, terminal mapping, and executive oversight.
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.4.6-111827?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.3.1-0f172a?style=for-the-badge&logo=react&logoColor=61dafb" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-7.0.2-0b3b8f?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Language-Persian%20RTL-0f766e?style=for-the-badge" alt="Persian RTL" />
  <img src="https://img.shields.io/badge/Status-Prototype%20Ready-0f9d58?style=for-the-badge" alt="Status" />
</p>

<img src="https://capsule-render.vercel.app/api?type=waving&height=220&color=0:0b1f3a,50:124a8a,100:1aa36a&text=Airport%20Operations%20Command%20Center&fontColor=ffffff&fontSize=34&fontAlignY=40&desc=Professional%20dashboard%20for%20inspection,%20defects,%20maps,%20reports,%20and%20executive%20decisions&descAlignY=62" alt="TIMS banner" />

</div>

---

## Overview

`TIMS` is a polished front-end prototype for an **Airport Terminal Inspection and Management System** built around real operational thinking rather than decorative UI. It focuses on field inspections, defect lifecycle management, corrective actions, terminal manager approval, SLA tracking, executive reporting, and map-based terminal visibility.

The product is designed for Persian RTL environments and uses realistic seeded data to simulate day-to-day airport terminal operations across:

- `Salam Terminal`
- `Terminal 1`
- `CIP Building`

At its core, the workflow is:

**Inspection -> Checklist result -> Defect case -> Assignment -> Corrective action -> Manager approval -> Closure**

This is important because a case is **not closed** when a unit says it is fixed. It is closed only after the terminal manager approves the corrective action.

---

## Screenshot Gallery

### Shift Command Dashboard

![Shift dashboard](./public/readme/dashboard-overview.png)

### Interactive Terminal Map

![Terminal map](./public/readme/terminal-map.png)

### Operations Reports

![Reports view](./public/readme/reports-overview.png)

### Executive Oversight View

![Executive view](./public/readme/executive-view.png)

### Checklist Engine

![Checklist engine](./public/readme/checklists-overview.png)

---

## Why TIMS stands out

<table>
  <tr>
    <td width="33%">
      <h3>Decision-first dashboard</h3>
      <p>The main dashboard tells managers what needs action right now: overdue cases, pending approvals, weakest departments, and pressure zones inside the terminal.</p>
    </td>
    <td width="33%">
      <h3>Operational workflow</h3>
      <p>The product follows a practical airport workflow from inspection to closure, including reassignment, rejection, approval and SLA escalation.</p>
    </td>
    <td width="33%">
      <h3>Executive visibility</h3>
      <p>Senior leaders can compare terminals, contractors, responsible departments and open critical risks through a dedicated high-level view.</p>
    </td>
  </tr>
</table>

---

## Core capabilities

### 1. Shift Command Dashboard

- Terminal and network health scoring
- Management brief with the most urgent issues
- 14-day opened vs closed defect flow
- Open defect composition by priority
- Workflow pipeline status distribution
- SLA compliance by priority
- Pressure zones and hotspot areas
- Monthly opened vs closed trend
- Responsible department ranking
- Shift decision queue
- Activity feed for recent operational events

### 2. Inspection & Checklist Engine

- Checklist templates grouped by operational domain
- Weighted checklist items
- Critical checks with stronger operational impact
- Template-level item enable/disable controls
- Ownership mapping from checklist domain to responsible unit
- Ready for mobile-style field inspection flows

### 3. Defect Case Management

- Priority model: `critical`, `high`, `medium`, `low`
- Full workflow states:
  - `new`
  - `assigned`
  - `in_progress`
  - `pending_approval`
  - `rejected`
  - `closed`
- Corrective notes and after-action evidence
- Manager escalation path
- Timeline-style case history

### 4. Terminal Mapping

- More accurate Salam arrival and transit schematic
- Zone-level terminal visibility
- Equipment markers
- Defect-to-location linking
- Spatial context for high-risk areas

### 5. Reporting & Exports

- Filters by terminal, department and priority
- SLA tables by priority
- Department performance reporting
- Recurring defect visibility
- CSV export for Excel
- Print-friendly browser PDF output

### 6. Organization & Access Model

- Eight operational roles
- Responsibility matrix by department and contractor
- Proposed SLA tiers
- Role-aware visibility logic

---

## Product modules

| Module | Purpose |
|---|---|
| `Dashboard` | Shift command center for live operational decisions |
| `Inspections` | Execute inspection plans and capture field results |
| `Defects` | Create, assign, track and close defect cases |
| `Map` | Visualize zones, equipment and live problem locations |
| `Checklists` | Manage templates, weights and critical inspection items |
| `Reports` | Produce filtered operational and managerial outputs |
| `Organization` | Explain roles, responsibility and SLA rules |
| `Executive` | Provide a city-airport wide management view |

---

## Roles supported

| Role | Access scope |
|---|---|
| System Admin | Users, roles, templates, structure and configuration |
| Terminal Manager | Assignment, approval, rejection and final closure |
| Terminal Inspector | Field inspections and defect creation |
| Responsible Unit Manager | Team workload, deadlines and delivery oversight |
| Responsible Unit Specialist | Corrective action entry and evidence upload |
| Contractor Manager | Contractor-specific cases only |
| Executives | Health, SLA, trends and critical exposure |
| Employer Oversight | Monitoring and audit visibility |

---

## Inspection domains

The checklist engine currently covers these operational domains:

- Cleaning & general services
- Restrooms
- Furniture & equipment
- Airport systems
- Mechanical systems
- Electrical systems
- Fire & safety
- Passenger check-in hall
- Transit hall
- Arrival & baggage area
- Passenger wayfinding & signage
- Accessibility

---

## Operational workflow

```mermaid
flowchart LR
    A[Inspection Plan] --> B[Run Checklist]
    B --> C{Item Result}
    C -->|Compliant| D[Store Result]
    C -->|Defect Found| E[Create Defect Case]
    C -->|Needs Review| F[Send For Further Review]
    E --> G[Assign To Responsible Unit]
    G --> H[Corrective Action + After Image]
    H --> I[Submit For Approval]
    I --> J{Terminal Manager Decision}
    J -->|Approved| K[Close Case]
    J -->|Rejected| L[Return For Rework]
    L --> H
```

---

## Management logic built into the UI

- A case in `pending_approval` is still open
- "Fixed" is not equal to "closed"
- Critical issues have stronger impact on health score
- Overdue cases directly affect operational posture
- Health scoring combines open severity, overdue load, SLA gap and inspection completion

---

## Visual design principles

This repository was designed to feel like a real enterprise operations product:

- Persian RTL-first layout
- Dark navy navigation shell
- Bright, readable work surfaces
- Airport-blue accents with green, amber and red operational tones
- Charts built for decisions, not decoration
- Responsive behavior for desktop, tablet and mobile widths
- Realistic sample data and business language

---

## Technology stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| UI Runtime | React 19 |
| Language | TypeScript 7 |
| Styling | Custom CSS with design tokens |
| State | Client-side reducer store |
| Data | Deterministic seeded local data |
| Rendering | Persian RTL interface |

---

## Project structure

```text
app/
  checklists/
  defects/
  executive/
  inspections/
  map/
  organization/
  reports/
components/
  charts.tsx
  shell/
  views/
lib/
  catalog.ts
  data.ts
  format.ts
  metrics.ts
  store.tsx
  types.ts
public/
  readme/
```

---

## Local setup

### Requirements

- Node.js `20.9+`
- npm

### Install dependencies

```bash
npm ci
```

### Run in development

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Run production server

```bash
npm start
```

Production runs with:

```bash
next start --hostname 0.0.0.0 --port 3000
```

---

## Deployment note

Use the production build on servers:

1. Install dependencies
2. Run `npm run build`
3. Run `npm start`

Do not deploy with `npm run dev`, because development-mode Next/Turbopack assets are not appropriate for production hosting.

---

## What is already implemented

- Professional management dashboard
- Interactive terminal map
- Checklist engine with weighted items
- Reporting and export views
- Role and organization view
- Executive oversight screen
- Defect escalation and approval flow
- Realistic seeded data for demos and presentations

---

## Suggested next steps

- Add API and database integration
- Implement server-side authentication and RBAC
- Persist offline inspection queues
- Add real file storage for images and attachments
- Introduce automated notifications and escalations
- Add scheduled reports and richer exports
- Deliver a field-ready mobile inspection experience

---

## Best use cases

- Employer and stakeholder demos
- RFP and solution presentations
- UX/UI validation for a production system
- Front-end baseline for a real implementation
- Operational workflow walkthroughs

---

## Repository

**GitHub:** [omidram/tims](https://github.com/omidram/tims)

If you find the project useful, starring the repository is always appreciated.
