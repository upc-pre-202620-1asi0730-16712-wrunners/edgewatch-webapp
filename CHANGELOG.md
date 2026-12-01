# Changelog

All notable changes to the EdgeWatch Web Application are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/).

## [3.0.0] - 2026-11-30
### Added
- **Notifications:** alert bell polling `GET /alerts`, alert list with status/severity filters and `PATCH /alerts/{id}/attention`, notification preferences (`GET`/`PUT /notification-preferences`).
- **Equipment:** HVOF system status change (`PATCH /hvof-systems/{id}/status`), controller tag file import with proposed mapping and confirmation (`POST .../tag-imports`, `GET .../tags`, `PUT .../tag-mappings/{tagId}`), sessions tab per system (`GET /hvof-systems/{id}/spray-sessions?from=&to=`).
- **Traceability:** component detail with recuperations, spray sessions, field returns and quality certificates (`GET /components/{id}/history`, `GET /components/{id}/field-returns`, `GET /components/{id}/quality-certificates`), field return registration (`POST /components/{id}/field-returns`), consolidated component list and home panel for asset owners.
- **Fault Diagnosis:** fault frequency report (`GET /fault-cases/frequency`), system/parameter/recurring filters and recurrence tag on fault cases.
- **Reporting:** quality certificate issuance from the recuperation list (`POST /recuperations/{id}/quality-certificate`) and PCR compliance report with chart and CSV export (`GET /reports/pcr-compliance`).

### Changed
- Aligned with EdgeWatch Platform 1.1.0: spray sessions of a recuperation are read from `/recuperations/{id}/spray-sessions` (users, HVOF systems, recipes, customers and recuperations were already scoped to the signed-in organization).
- Aligned with EdgeWatch Platform 2.0.0: Billing is served by the platform (`GET /plans`, `GET`/`POST /subscriptions` with `{planId}`); `GET /components` is scoped by the platform and carries customer and supplier data; the Traceability and Reporting route groups are open to asset owners (components, component detail and PCR compliance), the remaining routes stay supplier-only.

### Removed
- The fake API (json-server, `server/` folder, `npm run api` and `VITE_MOCK_API_URL`).

## [2.0.3] - 2026-11-13
### Added
- Sign-up preselects the organization type requested by the landing page call-to-actions (`?organizationType=`).

## [2.0.2] - 2026-11-11
### Added
- Azure Static Web Apps configuration (SPA fallback) and production API URL of the Azure App Service.

## [2.0.1] - 2026-11-11
### Added
- PrimeUI community license key for development and `.gitattributes` normalizing line endings to LF.

## [2.0.0] - 2026-11-11
### Added
- Connection to the EdgeWatch Platform REST API (JWT session, localized problem details, nested resources); the fake API remains only for Billing.
- Brand theme: EdgeWatch PrimeVue preset (industrial orange and navy), sidebar shell with grouped navigation, session box and top bar.
- Quick start: checklist of session prerequisites and one-click provisioning of a demo plant (HVOF system, subsystems, recipe, customer, component, order) that starts the first spray session; empty-plant call to action on the dashboard.
- Process Monitoring: parameter trend charts with recipe bands, band distribution, Live/Trends tabs, burst simulation and session analysis (KPIs, statistics, normalized deviations, CSV exports).
- Fault Diagnosis: fault cases list with acknowledge/resolve and fault rules administration.
- Operations dashboard with KPIs, sessions per day and fault cases by parameter.
- Reporting: report template builder with live preview, PDF generation of session reports and quality certificates (jsPDF) and the registry of generated reports.

### Changed
- Equipment and Process Monitoring stores load collections per HVOF system and delegate band classification and recipe publishing to the platform.
- Traceability store resolves to `null` on failed requests.
- Dependencies upgraded (jsPDF 4, Vite, Vue I18n) with no known vulnerabilities.

### Fixed
- Sidebar links navigate again (the prevented click blocked the router).
- Platform errors are shown in the quick start instead of being swallowed.

## [1.0.0] - 2026-10-05
### Added
- Navigation shell, language switcher (English by default, Spanish), footer and Terms & Conditions view.
- IAM: organization sign-up, sign-in, session, role assignment and role-based access.
- Billing: plan selection and subscription status.
- Traceability: customers, components (with PCR target) and recuperation orders.
- Equipment: HVOF systems, controllers, subsystems, parts and recipes with threshold bands.
- Process Monitoring: spray session start, live readings by band, complete/abort and session history with filters.
- Fake API (json-server) with sample data under `/api/v1`.
