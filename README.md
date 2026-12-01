# EdgeWatch Web Application

Frontend Web Application of **EdgeWatch**, the platform by **WebRunners** for the traceability and monitoring of HVOF coating processes. It is built with Vue 3, Vite, PrimeVue (Material theme), Pinia, Vue Router and Vue I18n, organized by bounded context (`iam`, `billing`, `traceability`, `equipment`, `process-monitoring`, `fault-diagnosis`, `reporting`, `shared`) with `domain`, `application`, `infrastructure` and `presentation` layers.

## Features

- **IAM:** organization sign-up, sign-in, session, role assignment and role-based access.
- **Billing:** plan selection, subscription status and history, served by the platform.
- **Traceability:** customers, components (with PCR target) and recuperation orders (WO/OF); component detail with recuperations, spray sessions, field returns (service life and PCR outcome) and quality certificates; consolidated component view for asset owners.
- **Equipment:** HVOF systems (with status change), controllers with their tag file (import, proposed mapping and confirmation), subsystems, parts and recipes with nominal ranges; session history per system.
- **Process Monitoring:** start spray sessions, live readings classified by band, parameter trend charts, complete/abort, session history and session analysis (statistics, deviations, CSV export).
- **Fault Diagnosis:** fault cases opened by the platform from out-of-band readings (acknowledge/resolve, filters by system, parameter and recurrence), fault frequency report and cause-effect rules per organization.
- **Notifications:** alert bell with pending alerts, alert list with attention, and notification preferences per user (channels, minimum e-mail severity, alert types).
- **Reporting:** customizable report templates (branding, page setup, sections of widgets with live preview), PDF generation of session reports and quality certificates with jsPDF, quality certificate issuance per recuperation and the PCR compliance report (by supplier, machine model or component type, CSV export); every generated report is registered in the platform.
- **Dashboard:** operations panel with KPIs, sessions per day and fault cases by parameter for suppliers, component panel for asset owners; quick start wizard that provisions a demo plant and starts the first session.
- **Shared:** navy sidebar shell with grouped navigation and the EdgeWatch PrimeVue preset, language switcher (English by default, Spanish), footer with Terms & Conditions.

## Requirements

- Node.js 20 LTS and npm

## Getting started

```bash
npm install
npm run dev   # Vite development server on http://localhost:5173
```

The application consumes the **EdgeWatch Platform** REST API (`edgewatch-platform`, ASP.NET Core) at `VITE_EDGEWATCH_API_URL`
(`http://localhost:5262/api/v1` in development). Sign up an organization from the application to get a user.

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Builds the production bundle in `dist` |
| `npm run preview` | Serves the production bundle locally |

## Environment variables

The environment files define `VITE_EDGEWATCH_API_URL` and the path of each endpoint (`VITE_*_ENDPOINT_PATH`).

## Contributing

GitFlow (`feature/*` → `develop` through Pull Requests, `release/*` → `main` tagged with Semantic Versioning) and Conventional Commits (`feat(traceability): ...`).
