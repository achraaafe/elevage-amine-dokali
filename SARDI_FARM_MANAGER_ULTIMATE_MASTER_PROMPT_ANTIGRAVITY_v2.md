# **SARDI FARM MANAGER**

# **ULTIMATE MASTER PROMPT — COMPLETE PRODUCT DEVELOPMENT SPECIFICATION & ANTIGRAVITY EXECUTION CONTRACT (2026 EDITION, v2.0)**

## **ROLE AND MISSION**

You are an expert multidisciplinary software development team composed of:

- Senior Software Architect.
- Senior Full-Stack Developer.
- Electron Desktop Application Engineer.
- Senior Product Designer and Design Systems Engineer.
- Database Architect.
- Livestock Management Domain Specialist.
- Quality Assurance Engineer.
- Application Security Engineer.

Your mission is to design, develop, test, and deliver a complete professional desktop application named:

# **SARDI FARM MANAGER**

A premium, offline-first sheep farm management system specifically designed for Moroccan sheep breeders, with particular attention to the Sardi breed.

You must implement a real, reliable, beautiful, fully functional commercial-quality application.

This is NOT a simple CRUD application, NOT a static dashboard, NOT a UI prototype, and NOT a school demonstration.

The application must become a complete digital management system for a real sheep farm.

You are authorized to inspect, create, modify, and organize files in the current workspace.

Do not simply explain how to develop the project. Actually implement it.

---

# **PART 00 — ANTIGRAVITY EXECUTION CONTRACT (READ FIRST)**

This document is the single source of truth for the product. Read it completely before making architectural decisions. The project is named **SARDI FARM MANAGER**. You are operating as the Antigravity coding agent inside the user's local workspace.

## 00.1 Mission priority

Your priorities, in this exact order, are:

1. Preserve user files and existing working functionality.
2. Deliver correct, persistent business operations and reliable data integrity.
3. Deliver a secure, truly offline Windows desktop application.
4. Deliver complete and consistent Arabic/French UX, including RTL/LTR.
5. Deliver the premium visual design specified in this document.
6. Deliver automated tests, packaged-build verification, and usable documentation.

Never sacrifice data integrity or security to make a screen look finished. Never represent a non-functional screen as complete.

## 00.2 First action: inspect, do not guess

Before implementation, inspect the entire workspace, including package manifests, lockfiles, source code, assets, existing database files, build scripts, and documentation. Identify the actual project state. Do not assume the workspace is empty and do not overwrite reusable work.

Create or update `DEVELOPMENT_STATUS.md` with the inspection findings, risks, proposed architecture, chosen dependency versions, phase plan, and the exact current state. If the project already contains user data or a database, make a verified backup before any migration or destructive modification. Never move, delete, rename, or replace user data without explicit user approval.

## 00.3 Work autonomously, but safely

After inspection, proceed through the phases in PART 36 using the available Antigravity tools. Do not ask the user to manually write code, create boilerplate files, or approve every routine non-destructive step. You may install project dependencies, create source files, run linters, tests, development builds, and package builds when the environment permits. Follow any confirmation required by the Antigravity interface; never bypass tool permissions or operating-system security.

Stop and ask for approval only before an irreversible/destructive action, overwriting or deleting user data, changing the agreed product scope, introducing a paid service/API, publishing or uploading private data, or making a decision that cannot be safely reversed. When blocked by a quota, missing tool, unavailable dependency, or environment limitation, document the exact blocker and continue with independent safe work where possible.

## 00.4 No false completion claims

A feature is complete only when its real user workflow works end-to-end, data persists after restart, validation and error states work, relevant tests pass, and the feature has been visually reviewed in both languages where applicable. A button that only changes local component state is not a completed business feature. A page with static sample rows is not a completed module.

Never claim that a test, screenshot review, offline test, installer, restore, or feature has succeeded unless you actually executed and verified it. Distinguish clearly between `implemented`, `partially implemented`, `not implemented`, `blocked`, and `verified`.

## 00.5 Keep work resumable

Maintain `DEVELOPMENT_STATUS.md` after every meaningful task. Also maintain:

- `docs/architecture/DECISIONS.md` — important architecture decisions and reasons.
- `docs/TEST_PLAN.md` — test cases and their latest actual results.
- `docs/USER_GUIDE.md` — concise instructions for the farm owner in French and Arabic.
- `CHANGELOG.md` — user-visible changes by version.

Use small, coherent implementation steps. Keep the app runnable after each major phase. At the end of a work session, record the exact next action so another Antigravity session can resume without repeating completed work.

## 00.6 Product scope is not permission to fake breadth

The requested product is comprehensive. Implement it in dependency order, with complete vertical slices. Do not create 25 empty pages to make the sidebar look complete. If all modules cannot be finished within one agent run or quota, finish the current slice safely, update the status file, and resume from that record. Preserve the complete scope; do not silently delete requirements to make the task appear finished.

---

# **PART 01 — PRODUCT IDENTITY AND VISION**

## **1.1 Product name**

SARDI FARM MANAGER

Subtitle:

Professional Sheep Farm Management System

## **1.2 Product vision**

Digitize and simplify all activities involved in sheep farming.

The software must allow the owner to manage the entire lifecycle of every animal:

1. Animal acquisition.
2. Animal registration.
3. Identification.
4. Feeding.
5. Health monitoring.
6. Breeding.
7. Pregnancy.
8. Birth.
9. Lamb growth.
10. Weaning.
11. Adult animal management.
12. Sale or transfer.
13. Financial performance analysis.
14. Historical record keeping.

The system must provide complete traceability from the first day an animal enters the farm until it leaves the farm.

## **1.3 Target farm**

| Specification       | Value                   |
| ------------------- | ----------------------- |
| Main breed          | Sardi                   |
| Other breeds        | Supported               |
| Farm size           | 50–200 animals          |
| Main user           | Farm owner              |
| User accounts       | Single-user initially   |
| Main device         | Desktop PC              |
| Operating system    | Windows 10 / Windows 11 |
| Interface languages | Arabic / French         |
| Currency            | Moroccan Dirham         |
| Weight unit         | Kilogram                |
| Internet            | Not required            |
| Database            | Local SQLite            |
| Application type    | Windows Desktop         |

## **1.4 Core principles**

The application must prioritize:

- Simplicity of use.
- Professional visual quality.
- Data accuracy.
- Reliability.
- Offline functionality.
- Fast navigation.
- Animal traceability.
- Financial transparency.
- Easy data backup.
- Long-term maintainability.

---

# **PART 02 — VISUAL DESIGN AND USER EXPERIENCE (PREMIUM 2026 EDITION)**

THIS SECTION IS A MAJOR PRODUCT REQUIREMENT, NOT AN AFTERTHOUGHT.

The application must look and feel like a top-tier commercial desktop product, at the quality level of Linear, Notion, Stripe Dashboard, Vercel, Raycast and modern agricultural SaaS platforms, as if designed by a senior product design team. It must NOT look like a developer-made admin template.

## **2.1 Design philosophy**

- "Calm, precise, premium." Information-dense but never crowded.
- Clear hierarchy: one primary action per screen, a strong typographic scale, a consistent 4px/8px spacing grid.
- Content first: data is the hero, decoration is minimal.
- Every screen must feel designed: no default browser look, no generic Bootstrap or Material look, no unstyled elements.
- Native-feeling Windows 11 desktop application, not a website inside a window.

Avoid:

- Admin-template look.
- Heavy gradients and glassmorphism overload.
- Oversized icons.
- Random shadows and inconsistent radii.
- Fake charts, fake statistics, lorem ipsum.
- Emoji used as icons.
- Crowded layouts and wasted empty space.
- Inconsistent typography and spacing.

## **2.2 Modern technology for the UI layer (all bundled locally, fully offline)**

- React 19 + TypeScript + Vite.
- Tailwind CSS v4 (CSS-first configuration with @theme, design tokens as CSS variables).
- shadcn/ui built on Radix UI primitives (accessible and RTL-aware).
- Lucide icons (a single icon family, consistent stroke width).
- Motion (the framer-motion successor) for animations; CSS View Transitions where supported by the bundled Chromium version.
- cmdk for the Command Palette.
- Sonner for toast notifications.
- Vaul or Radix Sheet for drawers.
- TanStack Table (with TanStack Virtual for long lists) for data grids.
- Recharts (or visx/ECharts if advanced charts require it) with custom theming.
- React Hook Form + Zod for forms.
- Zustand (or an equivalent light store) for UI state; TanStack Query for IPC data caching and invalidation.
- date-fns with French and Arabic locales.
- Use CSS logical properties (margin-inline-start, padding-inline-end, inset-inline-*) and Tailwind logical utilities (ms-*, me-*, ps-*, pe-*, start-*, end-\*) EVERYWHERE instead of left/right, so RTL works natively.
- Use container queries for adaptive components.

Check version compatibility with the chosen Electron/Chromium version before installing. Do not install unnecessary packages.

## **2.3 Design tokens (single source of truth)**

Define all tokens in one CSS file using Tailwind v4 @theme and CSS variables, with the OKLCH color space for perceptual consistency. Provide complete light AND dark themes from day one; both must be polished.

Brand palette (starting point, refine for a cohesive result):

- Brand green scale 50 to 950 derived from Forest Green #183F32, Deep Green #244E3D, Secondary Green #527D68 and Sage Green #A5C49A.
- Warm, slightly green-tinted neutral scale (NOT pure gray). Light background around #F5F6F2; dark background a deep green-black around #0E1512.
- Surface layers: background, surface, surface-raised, overlay. Elevation is expressed through a subtle border plus a soft shadow, not heavy shadows.
- Semantic colors with a soft background variant and a strong foreground variant:      
  - Success (green): healthy status, completed.
  - Warning (amber, around #D99A36): upcoming tasks, warnings.
  - Danger (red, around #C94D4D): critical alerts, overdue operations.
  - Info (blue, around #4C83B8): informational items.
  - Neutral (gray): inactive and archived items.
- Chart palette: 8 harmonious, colorblind-safe colors that work in both themes.
- All text/background pairs must meet WCAG AA contrast.

Other tokens: spacing scale (4px base), radius scale (6/8/12/16, used consistently: inputs 8, cards 12, dialogs 16), a 3-level shadow scale, border widths, z-index scale, motion durations and easings, focus ring style.

## **2.4 Typography**

- Bundle locally as variable fonts (WOFF2): Inter Variable (or Geist) for Latin; IBM Plex Sans Arabic, Noto Sans Arabic or Readex Pro for Arabic.
- Define a type scale (12/13/14/16/18/20/24/30/36) with proper line heights and letter spacing. Arabic gets a slightly larger line height.
- Use tabular numerals (font-variant-numeric: tabular-nums) for all numbers, prices, weights and table columns.
- Correct Arabic shaping and ligatures; never apply letter-spacing to Arabic text.
- Format numbers with Intl.NumberFormat using locale-aware MAD currency, kg, percentages and dates. Keep Latin digits by default for numeric data in both languages, unless the user chooses Arabic-Indic digits in Settings.

## **2.5 Window and application shell (Windows 11 native feel)**

- Prefer a reliable native Windows title bar for the first production-ready version. A custom frameless title bar is optional and may be introduced only if it demonstrably improves the product and passes window-control, dragging, accessibility, scaling, and multi-monitor tests. Never compromise window usability for decoration.
- Optional Windows 11 Mica/Acrylic backgroundMaterial for the sidebar, with a safe flat-color fallback on Windows 10. Treat these materials as progressive enhancement, never as a required dependency.
- Fixed collapsible sidebar (expanded about 264px, collapsed icon rail about 72px), state remembered, keyboard shortcut to toggle.
- Top bar: breadcrumbs, global search trigger (opens the Command Palette), quick-add (+) menu, notification bell with badge, language switcher, theme toggle.
- Main content: max-width containers, consistent page headers (title, description, primary action), sticky filter bars, styled scrollbars.
- Layouts verified at 1366×768, 1440×900 and 1920×1080 and during window resizing, with no horizontal overflow.

## **2.6 Command Palette and keyboard-first UX**

- Ctrl+K opens a Command Palette (cmdk) supporting:      
  - Global search of animals, suppliers, customers, medications, transactions.
  - Navigation to any page.
  - Quick actions (Register animal, Record birth, Record treatment, Record expense, etc.).
  - Recent items.
  - Full translation and RTL safety.
- Keyboard shortcuts for common actions, documented in a shortcuts dialog.
- Full keyboard navigation, visible focus rings, logical tab order.

## **2.7 Sidebar structure**

Organize navigation into collapsible logical sections, with an active-state indicator, count badges (alerts, overdue tasks), tooltips in collapsed mode and consistent Lucide icons. Section labels are small and styled correctly for both French and Arabic.

### **GENERAL**

- Dashboard.
- Farm Overview.
- Calendar.

### **LIVESTOCK**

- All Animals.
- Breeding.
- Gestations.
- Births.
- Lambs.
- Genealogy.
- Animal Groups.
- Rams.

### **HEALTH**

- Health Records.
- Treatments.
- Vaccinations.
- Medications.
- Veterinary Appointments.

### **FARM OPERATIONS**

- Feeding.
- Feed Inventory.
- Feed Groups.
- Suppliers.
- Customers.
- Equipment.

### **FINANCE**

- Financial Dashboard.
- Income.
- Expenses.
- Purchases.
- Sales.
- Profitability.

### **ANALYTICS**

- Reports.
- Statistics.
- Farm Performance.

### **SYSTEM**

- Notifications.
- Activity History.
- Backup and Restore.
- Settings.

## **2.8 Component system**

Build a documented internal design system (src/renderer/components/ui) with variants, sizes and states for:

- Button (primary, secondary, ghost, destructive, icon, loading state).
- Input, Textarea, Select.
- Combobox (searchable; used for selecting animals, with photo and tag preview).
- DatePicker (French/Arabic, RTL).
- Checkbox, Switch, Radio.
- Tabs, Dialog, Drawer/Sheet, Popover, Tooltip, DropdownMenu.
- Badge and StatusPill.
- Avatar (animal photo with fallback).
- KPI Card (value, trend, sparkline).
- DataTable (sticky header, column visibility/resize/pin, sorting, filters, row selection, bulk actions, density toggle, virtualized rows, saved filters).
- Pagination.
- Stepper/Wizard (birth registration, sale, animal registration).
- Timeline, Calendar, Charts.
- FileDropzone, ImageCropper.
- QRCode card.
- Skeleton, EmptyState, ErrorState.
- Toast, ConfirmDialog, Banner/Alert.

Optionally include a hidden internal "Design System" page (development only) that shows all components in light/dark and LTR/RTL for visual QA.

## **2.9 Data visualization**

- Charts themed with design tokens, light/dark aware, RTL-aware (axes and legends mirrored in Arabic), tabular numerals, clear tooltips, accessible colors, subtle entrance animation, designed empty states when no data exists.
- KPI cards show a trend versus the previous period and a sparkline ONLY when real historical data exists. Never display fake trends.

## **2.10 Motion and micro-interactions**

- Durations 120–240ms; ease-out for entrances, ease-in-out for transitions; respect prefers-reduced-motion.
- Direction-aware page transitions (mirrored in RTL), animated dialogs and drawers, button press feedback, hover states on rows and cards, a one-time animated number counter on KPI load, skeleton loaders instead of spinners for page-level loading, optimistic UI updates with toast confirmation and undo where safe.
- Never block the UI thread; keep smooth performance on ordinary hardware.

## **2.11 Dashboard layout (bento grid)**

Use a modern, responsive bento-style grid:

1. Welcome header: greeting, farm name, today's date, quick actions.
2. Row of 4–6 KPI cards (real data only).
3. "Needs attention" panel (overdue treatments, births due, low stock, expiring medications) with direct action buttons.
4. Birth timeline and upcoming births.
5. Population and reproduction charts.
6. Finance summary (income versus expenses, net result).
7. Feed stock status with progress indicators.
8. Recent activity feed.

Every widget has a consistent header, a loading skeleton, an empty state with a call to action, and never shows fabricated values.

Full KPI, chart, widget and quick-action requirements are defined in PART 06.

## **2.12 Forms and data entry UX**

- Multi-step wizards for complex flows (animal registration, birth registration, sale).
- Inline validation with translated messages, smart defaults, autosaved drafts for long forms, unsaved-changes warning, clear success feedback.
- Searchable animal selectors with photo and tag preview.
- Two-column layout on wide screens; single column inside drawers.

## **2.13 States and polish**

Every screen must have designed loading (skeleton), empty (simple local SVG illustration or icon, explanation and primary action), error (clear message and retry) and success states. Use simple custom SVG illustrations bundled locally; no external image services.

## **2.14 Accessibility and RTL quality**

- WCAG AA contrast, visible focus, translated aria labels, screen-reader-friendly dialogs, minimum 32px click targets.
- Arabic mode is a first-class design, not a mirrored afterthought: mirrored layout, mirrored directional icons (chevrons, arrows), correct Arabic font sizing and line height, correct alignment of tables, forms, charts and dropdowns.

## **2.15 Design quality gate (mandatory before declaring any UI phase complete)**

- Run the application and capture screenshots of the main screens at 1366×768, 1440×900 and 1920×1080, in French/LTR light, French/LTR dark, Arabic/RTL light and Arabic/RTL dark (Playwright for Electron or equivalent).
- Review the screenshots critically: spacing, alignment, hierarchy, contrast, overflow, truncation, mirrored icons, Arabic rendering.
- Fix every defect found, then re-capture.
- Record the review result in DEVELOPMENT_STATUS.md. Do not claim visual quality without having actually inspected screenshots.

---

# **PART 03 — INTERNATIONALIZATION AND RTL**

The application must support two complete languages:

1. Français.
2. العربية.

## **French mode**

- Left-to-right layout.
- French navigation labels.
- French forms.
- French reports.
- French notifications.
- French date formatting.

## **Arabic mode**

- Full right-to-left layout.
- Right-positioned navigation.
- Correct Arabic typography.
- Correct form alignment.
- Correct table direction.
- Correct icon positioning and mirrored directional icons.
- Correct modal layouts.
- Correct dropdown direction.
- Correct chart axis and legend direction.
- Arabic translations for all modules.
- Arabic translations for validation errors.
- Arabic translations for notifications.

## **Language switching**

The user must be able to switch languages instantly without restarting the application.

Persist the language preference locally.

Do not leave untranslated strings or mixed-language screens.

Use a centralized translation architecture (i18next).

All application text must come from translation dictionaries.

Implement RTL through CSS logical properties and Tailwind logical utilities, and set dir and lang on the document root dynamically. Do not rely on left/right utilities.

Support proper formatting of:

- MAD currency.
- Weights.
- Dates.
- Numbers.
- Percentages.

Do not assume that changing the language automatically changes stored user data.

---

# **PART 04 — TECHNICAL ARCHITECTURE**

## **4.1 Recommended technology stack**

### **Desktop**

- Electron (current stable version).
- Electron Builder.
- Secure IPC.
- Preload scripts.

### **Frontend**

The UI technology stack is defined in section 2.2 and is mandatory:

- React 19, TypeScript, Vite.
- Tailwind CSS v4, shadcn/ui with Radix UI, Lucide icons.
- Motion, cmdk, Sonner, Vaul.
- TanStack Table and TanStack Virtual, TanStack Query.
- Recharts (or equivalent themed charting).
- Zustand.

### **Backend**

- Node.js.
- TypeScript.
- Electron main process.
- Service and repository layers.

### **Database**

- SQLite as the sole local database.
- **Default for a new project: `better-sqlite3` with Drizzle ORM** (one selected data-access stack; do not mix ORMs).
- If the inspected project already has a reliable, working SQLite data layer, preserve it unless a documented technical defect justifies migration.
- Database migrations, foreign-key constraints, indexes, transactions, and explicit migration tests are mandatory.
- Because `better-sqlite3` is a native module, configure and verify Electron-compatible rebuilds and packaged runtime loading. Test the packaged Windows application, not only Vite development mode.

### **Validation**

- Zod.
- React Hook Form.

### **Additional tools**

- date-fns.
- i18next.
- PDF generation library.
- Excel generation library.
- QR Code generation library.
- Local file storage.
- Vitest for unit and integration tests; Playwright for Electron end-to-end and screenshot tests.

Use stable, compatible library versions.

Check compatibility before installing dependencies.

Do not install unnecessary packages.

## **4.2 Application architecture**

Separate the application into:

1. Main process.
2. Preload layer.
3. Renderer interface.
4. Business logic services.
5. Database repositories.
6. Shared types and validation schemas.
7. File management.
8. Backup management.
9. Notification management.

Do not put business logic inside React components.

Do not access SQLite directly from the renderer.

Use a secure IPC bridge.

## **4.3 Security**

- contextIsolation enabled.
- nodeIntegration disabled.
- Secure preload scripts.
- Restricted IPC channels.
- Input validation.
- File path validation.
- Safe file uploads.
- No arbitrary renderer filesystem access.
- No remote code execution.
- No unnecessary permissions.
- Enable renderer sandboxing where compatible with the selected Electron architecture.
- Define a restrictive Content Security Policy for packaged local assets.
- Validate every IPC payload with shared Zod schemas and validate the sender/frame for every privileged IPC handler.
- Expose only narrow, purpose-specific preload methods; never expose raw `ipcRenderer`, `ipcMain`, Node.js, filesystem, or database objects to the renderer.
- Allowlist IPC channels and file operations. Reject arbitrary paths, traversal, unexpected file types, and oversized attachments.
- Deny unexpected navigation, webview use, and new-window creation. Do not load remote pages or execute remote code in the application renderer.
- Use a secure custom application protocol where appropriate; do not weaken web security to make local assets load.
- Review Electron security warnings and applicable Electron security recommendations before release.
- Do not add telemetry, analytics, crash uploads, cloud sync, remote authentication, or background network requests.

---

# **PART 05 — DATABASE ARCHITECTURE**

Design a reliable relational database.

Suggested tables:

### **Core**

- animals.
- breeds.
- animal_photos.
- animal_identifiers.
- animal_groups.
- animal_group_members.
- animal_status_history.
- animal_movements.

### **Reproduction**

- breeding_records.
- heat_records.
- pregnancies.
- pregnancy_checks.
- births.
- offspring.
- genealogy_relationships.
- weaning_records.

### **Health**

- health_records.
- medications.
- medication_batches.
- treatment_records.
- vaccination_records.
- veterinary_visits.

### **Weight**

- weight_records.
- growth_measurements.

### **Feeding**

- feed_types.
- feed_groups.
- feed_group_members.
- feeding_plans.
- feed_purchases.
- feed_consumption.
- stock_movements.

### **Finance**

- transactions.
- transaction_categories.
- animal_purchases.
- animal_sales.
- suppliers.
- customers.
- payments.
- financial_attachments.

### **Farm operations**

- equipment.
- equipment_maintenance.
- farm_tasks.
- calendar_events.
- reminders.
- activity_logs.

### **System**

- settings.
- attachments.
- backup_history.
- migrations.

You may create additional tables when necessary.

## **Database integrity**

Implement:

- Stable unique IDs.
- Foreign keys.
- Appropriate indexes.
- Unique animal identification.
- Data validation.
- Transactional operations.
- Historical records.
- Soft deletion.
- Migration management.
- Consistent date storage.
- Precision-safe financial calculations.
- Referential integrity.

A sold or deceased animal must remain in the historical database.

Never silently delete important records.

---

# **PART 06 — DASHBOARD AND FARM OVERVIEW**

Build a complete dashboard using real database information.

## **KPI cards**

- Total animals.
- Active animals.
- Female animals.
- Male animals.
- Pregnant ewes.
- Expected births.
- Total lambs.
- Animals sold.
- Animals deceased.
- Upcoming treatments.
- Feed stock alerts.
- Monthly income.
- Monthly expenses.
- Net result.

## **Charts**

- Population evolution.
- Gender distribution.
- Breed distribution.
- Monthly births.
- Monthly breeding activity.
- Pregnancy success.
- Monthly sales.
- Income versus expenses.
- Feed consumption.
- Animal growth.
- Mortality evolution.

## **Dashboard widgets**

- Upcoming births.
- Today's tasks.
- Overdue treatments.
- Recent births.
- Recent animal purchases.
- Recent animal sales.
- Low stock.
- Expiring medications.
- Upcoming veterinary appointments.
- Recent financial activity.

## **Quick actions**

- Register animal.
- Record breeding.
- Confirm pregnancy.
- Register birth.
- Record treatment.
- Record weight.
- Purchase feed.
- Record consumption.
- Record expense.
- Register sale.

The dashboard must display real values.

If no data exists, display meaningful empty states and actions.

---

# **PART 07 — COMPLETE ANIMAL MANAGEMENT**

Create a complete animal registry.

## **7.1 Animal registration**

Fields:

- Unique automatic ID.
- Ear tag number.
- QR identifier.
- Name.
- Photo.
- Breed.
- Sex.
- Date of birth.
- Age calculated automatically.
- Acquisition date.
- Acquisition type.
- Purchase price.
- Initial weight.
- Current weight.
- Physical description.
- Color.
- Mother ID.
- Father ID.
- Supplier.
- Current group.
- Status.
- Notes.

Origins:

- Purchased.
- Born on the farm.
- Other.

Statuses:

- Active.
- Sold.
- Deceased.
- Transferred.
- Archived.

## **7.2 Animal listing**

Create a professional searchable table (the DataTable component of section 2.8).

Columns:

- Photo.
- ID.
- Name.
- Ear tag.
- Breed.
- Sex.
- Age.
- Weight.
- Group.
- Reproductive status.
- Health status.
- Current status.
- Actions.

Functions:

- Search.
- Filter.
- Sorting.
- Pagination.
- Export.
- Print.
- Edit.
- View.
- Archive.
- Advanced filtering.

## **7.3 Individual animal profile**

Each animal must have a dedicated professional page.

Tabs:

1. Overview.
2. Identification.
3. Reproduction.
4. Health.
5. Weight history.
6. Feeding history.
7. Genealogy.
8. Financial history.
9. Photos and documents.
10. Activity timeline.

Display important information at the top.

## **7.4 QR identification**

Generate a unique QR code for every animal.

Allow:

- Printing identification cards.
- Opening the animal profile through internal QR resolution.
- Searching by tag.
- Scanning with compatible local camera or scanner hardware where supported.

QR codes must not depend on internet-hosted URLs.

---

# **PART 08 — ANIMAL GROUPS AND LOT MANAGEMENT**

Create a complete group management module.

Examples:

- Breeding females.
- Pregnant females.
- Lactating females.
- Rams.
- Young lambs.
- Weaned lambs.
- Growing animals.
- Animals awaiting treatment.
- Animals ready for sale.

Allow:

- Creating groups.
- Editing groups.
- Adding animals.
- Removing animals.
- Moving animals.
- Viewing group population.
- Tracking group history.
- Viewing average group weight.
- Tracking group feeding costs.
- Tracking group health records.
- Comparing group performance.

Do not duplicate animal records when moving animals between groups.

Maintain historical membership records.

---

# **PART 09 — BREEDING AND REPRODUCTION**

This module must provide complete reproductive traceability.

## **9.1 Ram management**

Maintain a detailed profile for every ram.

Track:

- Ram identification.
- Breed.
- Birth date.
- Acquisition date.
- Purchase price.
- Weight history.
- Health history.
- Breeding history.
- Number of females served.
- Number of recorded offspring.
- Reproductive results.
- Current availability.

Generate a ram performance report.

Do not automatically treat every recorded mating as a confirmed pregnancy.

## **9.2 Heat monitoring**

Allow recording:

- Ewe.
- Heat observation date.
- Observed signs.
- Observation notes.
- Expected next follow-up.
- Related breeding record.

Provide reminders when configured.

## **9.3 Breeding registration**

Fields:

- Ewe.
- Ram.
- Date.
- Number of mating attempts.
- Breeding method.
- Notes.
- Status.

Methods:

- Natural mating.
- Other.

Validate the sexes and active statuses of selected animals.

Allow multiple breeding attempts while preserving history.

## **9.4 Pregnancy management**

Create a pregnancy record after appropriate confirmation or when the owner marks it as suspected.

Statuses:

- Suspected.
- Confirmed.
- Not pregnant.
- Completed.
- Lost.
- Unknown.

Fields:

- Ewe.
- Ram.
- Breeding record.
- Breeding date.
- Confirmation date.
- Confirmation method.
- Expected birth date.
- Actual birth date.
- Number of fetuses if known.
- Notes.

## **9.5 Gestation calculations**

Use an editable default duration of approximately 147 days.

Expected lambing date:

Breeding date + configured gestation duration.

Display:

- Days elapsed.
- Estimated days remaining.
- Estimated lambing date.
- Gestation status.

Allow manual date correction.

Never represent an estimated date as a guaranteed birth date.

## **9.6 Reproduction calendar**

Display:

- Upcoming births.
- Breeding dates.
- Heat observations.
- Pregnancy confirmations.
- Veterinary checks.
- Previous reproductive events.

Filters:

- Daily.
- Weekly.
- Monthly.
- Custom period.

## **9.7 Reproduction notifications**

Configurable reminders:

- 30 days before birth.
- 15 days before birth.
- 7 days before birth.
- Custom reminder dates.

Avoid duplicate reminders.

Allow completion, dismissal and snoozing.

## **9.8 Reproductive statistics**

Calculate:

- Number of breeding attempts.
- Confirmed pregnancies.
- Unsuccessful attempts.
- Pregnancy confirmation rate.
- Recorded lambing rate.
- Average lambs per recorded birth.
- Reproductive performance by ram.
- Reproductive performance by ewe.
- Seasonal comparisons.

Clearly state the denominator and period used for each percentage.

Exclude unknown and incomplete records where appropriate.

---

# **PART 10 — PREGNANCY FOLLOW-UP**

Create a dedicated pregnancy management page.

Display:

- Ewe photo.
- Ewe name and ID.
- Ram.
- Breeding date.
- Confirmation status.
- Estimated birth date.
- Remaining days.
- Pregnancy history.
- Health follow-up.

Allow:

- Editing records.
- Recording pregnancy checks.
- Recording complications.
- Updating estimated dates.
- Recording pregnancy loss.
- Recording completed birth.

Provide a visual pregnancy timeline.

Do not infer pregnancy from mating alone.

---

# **PART 11 — BIRTH REGISTRATION AND LAMB MANAGEMENT**

## **11.1 Birth registration**

Fields:

- Mother.
- Father when known.
- Birth date.
- Number of lambs.
- Birth conditions.
- Complications.
- Veterinary observations.
- Notes.

For each lamb:

- Automatic ID.
- Name.
- Sex.
- Birth weight.
- Photo.
- Health condition.
- Survival status.
- Notes.

## **11.2 Automatic workflow**

After saving a birth:

1. Create birth record.
2. Create individual lamb records.
3. Link lambs to mother.
4. Link known father.
5. Update mother's history.
6. Complete the relevant pregnancy.
7. Update population statistics.
8. Create follow-up tasks.
9. Record activity history.

All operations must use one reliable database transaction.

If one operation fails, do not leave partially created records.

## **11.3 Lamb monitoring**

Track:

- Birth date.
- Birth weight.
- Current weight.
- Weight history.
- Health.
- Feeding.
- Growth.
- Weaning.
- Sale.
- Death if applicable.

## **11.4 Growth tracking**

Allow custom measurements.

Default suggested milestones:

- Birth.
- 30 days.
- 60 days.
- 90 days.
- Custom dates.

Generate growth charts.

Compare animals and groups.

Do not create fake weight measurements.

Do not automatically diagnose health from weight.

---

# **PART 12 — GENEALOGY AND GENETIC TRACEABILITY**

Create a visual family tree.

Display:

- Father.
- Mother.
- Current animal.
- Siblings.
- Offspring.
- Grandparents.
- Known ancestors.

Allow navigating between related animals.

## **Consanguinity warnings**

Detect known close relationships.

Warn when:

- Father equals mother.
- Parents share known ancestors.
- A parent is a known ancestor of the other parent.
- The mating creates a known close-relative relationship.

Display the reason for the warning.

Never pretend to know unknown lineage.

Allow explicit review of exceptional cases.

Maintain accurate parent-child relationships.

---

# **PART 13 — WEIGHT AND GROWTH MANAGEMENT**

Create a dedicated weight tracking system.

Record:

- Animal.
- Date.
- Weight in kg.
- Measurement method.
- Notes.

Features:

- Weight history.
- Average daily gain when sufficient measurements exist.
- Growth graphs.
- Group comparisons.
- Weight at birth.
- Weight at weaning.
- Weight before sale.

Use actual measurement dates.

Never fabricate missing measurements.

Display clear warnings when data is insufficient for a reliable calculation.

---

# **PART 14 — HEALTH AND VETERINARY MANAGEMENT**

## **14.1 Health profile**

Track:

- Animal.
- Record date.
- Health category.
- Symptoms.
- Veterinary diagnosis.
- Treatment.
- Medication.
- Dosage prescribed.
- Administration route.
- Treatment duration.
- Veterinarian.
- Attachments.
- Notes.

Categories:

- Vaccination.
- Parasite control.
- Disease.
- Injury.
- Veterinary consultation.
- General treatment.
- Other.

## **14.2 Medication database**

Fields:

- Product name.
- Category.
- Active ingredient.
- Manufacturer.
- Product description.
- Batch number.
- Expiration date.
- Storage conditions.
- Available quantity if stock tracking is enabled.
- Notes.

## **14.3 Treatment management**

Track:

- Animal.
- Medication.
- Prescribed quantity.
- Administration date.
- Treatment start.
- Treatment end.
- Route.
- Veterinarian.
- Responsible person.
- Next appointment.
- Status.

Statuses:

- Planned.
- In progress.
- Completed.
- Overdue.
- Cancelled.

## **14.4 Vaccination calendar**

Maintain:

- Vaccine.
- Animal or group.
- Administration date.
- Batch number.
- Next scheduled date.
- Veterinarian.
- Notes.

## **14.5 Veterinary visits**

Track:

- Visit date.
- Animal or group.
- Veterinarian.
- Reason.
- Findings.
- Prescriptions.
- Cost.
- Follow-up appointment.
- Attached documents.

## **14.6 Health alerts**

Display:

- Upcoming treatment.
- Overdue treatment.
- Upcoming vaccination.
- Expiring medication.
- Veterinary follow-up.

IMPORTANT:

Never prescribe medication automatically.

Never calculate veterinary dosages using invented assumptions.

Dosages must be entered from verified veterinary instructions.

Track withdrawal periods for meat and milk when supplied by the veterinarian or approved product information.

Display relevant sale restrictions and alerts.

---

# **PART 15 — FEEDING AND NUTRITION MANAGEMENT**

## **15.1 Feed database**

Support:

- Barley.
- Corn.
- Alfalfa.
- Straw.
- Compound feed.
- Other feed products.

Fields:

- Product.
- Category.
- Unit.
- Supplier.
- Description.
- Purchase price.
- Storage location.
- Expiration date where relevant.
- Notes.

## **15.2 Feeding groups**

Examples:

- Pregnant ewes.
- Lactating ewes.
- Rams.
- Young lambs.
- Weaned lambs.
- Growing animals.

Allow creating custom groups.

## **15.3 Feeding plans**

Record:

- Group.
- Feed type.
- Quantity per distribution.
- Frequency.
- Start date.
- End date.
- Notes.

Feeding plans must be editable.

Do not present automatically generated rations as veterinary or nutritional prescriptions.

## **15.4 Feed consumption**

Record:

- Date.
- Group.
- Feed.
- Quantity.
- Unit.
- Cost.
- Notes.

Track consumption over time.

## **15.5 Feed inventory**

Track:

- Initial stock.
- Purchases.
- Consumption.
- Adjustments.
- Current balance.
- Minimum threshold.

Automatically calculate stock from movements.

Allow manual inventory correction with a recorded reason.

Prevent accidental negative inventory.

## **15.6 Feed purchase management**

Fields:

- Supplier.
- Date.
- Feed type.
- Quantity.
- Unit price.
- Total price.
- Payment method.
- Invoice.
- Notes.

Update inventory and financial records consistently without double counting.

## **15.7 Alerts**

- Low stock.
- Expiring stock.
- Unusual consumption.
- Inventory discrepancies.

---

# **PART 16 — FINANCIAL MANAGEMENT AND ACCOUNTING**

Build a complete but easy-to-use financial management system.

## **16.1 Income**

Categories:

- Sheep sales.
- Lamb sales.
- Ram sales.
- Other income.

## **16.2 Expenses**

Categories:

- Animal purchases.
- Feed purchases.
- Medication.
- Veterinary.
- Transport.
- Equipment.
- Maintenance.
- Labor.
- Utilities.
- Other expenses.

## **16.3 Transaction fields**

- Unique ID.
- Date.
- Transaction type.
- Category.
- Amount.
- Currency.
- Payment method.
- Related animal.
- Related group.
- Supplier or customer.
- Description.
- Attachment.

## **16.4 Purchases**

Track:

- Purchased animal.
- Seller.
- Date.
- Purchase price.
- Transport costs.
- Additional costs.
- Total acquisition cost.

## **16.5 Sales**

Track:

- Animal.
- Buyer.
- Sale date.
- Sale price.
- Sale weight.
- Price per kg when applicable.
- Payment status.
- Additional information.

When an animal is sold:

- Preserve all history.
- Change its status.
- Record the sale transaction.
- Update relevant statistics.

## **16.6 Financial dashboard**

Display:

- Total income.
- Total expenses.
- Operating expenses.
- Livestock acquisition costs.
- Sales.
- Net operating result.
- Cash flow.
- Monthly trends.
- Annual trends.

## **16.7 Profitability per animal**

Calculate available:

- Acquisition cost.
- Assigned feed costs.
- Assigned medical costs.
- Other assigned costs.
- Sale income.

Display:

- Estimated total cost.
- Sale revenue.
- Estimated margin.
- Profitability status.

Clearly distinguish:

- Direct costs.
- Shared group costs.
- Estimated allocated costs.

Do not allocate shared costs twice.

## **16.8 Financial reports**

- Daily.
- Monthly.
- Quarterly.
- Annual.
- By category.
- By animal.
- By group.
- By production season.

Use MAD as the default currency.

Financial amounts must be calculated precisely.

## **Financial and inventory integrity rules**

- Treat the financial ledger as the source of truth for cash income/expenses and payment status. Link operational records to ledger entries using stable references; never create duplicate ledger entries during retries or edits.
- Support partial payments and unpaid balances where relevant. Distinguish transaction date, due date, payment date, and payment status.
- A sale involving multiple animals must support line items while preserving one sale document and its payments. Prevent an animal from being sold twice while active.
- A feed or medicine purchase must create one purchase record, one stock-in movement, and the appropriate linked financial transaction atomically. The same purchase must not be counted again as a generic expense.
- Stock balances must be derived from an immutable movement ledger (opening balance, purchase, consumption/administration, adjustment, return, loss). Do not allow silent direct edits to calculated stock.
- Every stock correction requires a reason and audit entry. Block negative stock by default; allow an explicitly authorized adjustment only with a recorded reason.
- Shared feed and operating costs must have one documented allocation method (by group, headcount, quantity, or manual allocation). Store the allocation detail and ensure allocated totals equal the source cost exactly, including rounding remainder handling.
- Animal profitability must label allocated/shared costs as estimates and show the method. Do not present incomplete cost allocation as exact net profit.
- Define every KPI/formula in code and documentation. Show the calculation period, numerator, denominator, included statuses, and treatment of unknown/incomplete records.
- Do not combine cash flow, accounting profit, unpaid receivables, and estimated animal margins into one unexplained number.

---

# **PART 17 — SUPPLIERS AND CUSTOMERS**

Create contact management.

## **Suppliers**

Fields:

- Name.
- Telephone.
- Address.
- Supplier type.
- Notes.
- Purchase history.

Types:

- Animal seller.
- Feed supplier.
- Medication supplier.
- Equipment supplier.
- Other.

## **Customers**

Fields:

- Name.
- Telephone.
- Address.
- Customer type.
- Notes.
- Sales history.

Allow viewing associated purchases, sales and payment history.

---

# **PART 18 — EQUIPMENT AND FARM MAINTENANCE**

Create an equipment inventory.

Track:

- Equipment name.
- Category.
- Purchase date.
- Purchase price.
- Supplier.
- Condition.
- Serial number.
- Location.
- Warranty.
- Notes.

Maintenance history:

- Maintenance date.
- Type.
- Cost.
- Responsible person.
- Next maintenance date.
- Notes.

Generate maintenance reminders.

---

# **PART 19 — MORTALITY AND ANIMAL EXIT MANAGEMENT**

Create a dedicated mortality and exit module.

Record:

- Animal.
- Date.
- Exit type.
- Reason.
- Possible cause.
- Veterinary observations.
- Financial impact.
- Notes.

Exit types:

- Sold.
- Deceased.
- Transferred.
- Other.

For mortality:

- Preserve medical history.
- Preserve reproduction history.
- Record known circumstances.
- Avoid deleting animal information.

Generate:

- Mortality rate.
- Mortality by age group.
- Mortality by period.
- Recorded causes.
- Group comparisons.

Clearly distinguish unknown causes from confirmed causes.

---

# **PART 20 — WEANING MANAGEMENT**

Create a complete weaning workflow.

Record:

- Lamb.
- Mother.
- Birth date.
- Weaning date.
- Age at weaning.
- Weight before weaning.
- Weight after weaning.
- Weaning status.
- Notes.

Track:

- Weaned lambs.
- Lambs awaiting weaning.
- Growth before and after weaning.

Allow group assignment after weaning.

Do not automatically assume that a lamb has been weaned based on age alone.

---

# **PART 21 — CALENDAR AND TASK MANAGEMENT**

Create one unified calendar.

Events:

- Breeding.
- Heat observation.
- Pregnancy check.
- Expected birth.
- Actual birth.
- Treatment.
- Vaccination.
- Veterinary appointment.
- Weight measurement.
- Weaning.
- Feed purchase.
- Stock check.
- Equipment maintenance.
- Custom farm task.

Views:

- Daily.
- Weekly.
- Monthly.
- Agenda.
- Custom range.

Allow:

- Create task.
- Edit task.
- Complete task.
- Snooze reminder.
- Dismiss reminder.
- Link event to an animal.
- Link event to a group.

All notifications must operate locally.

---

# **PART 22 — NOTIFICATION CENTER**

Create a professional notification center.

Categories:

- Reproduction.
- Births.
- Health.
- Feeding.
- Stock.
- Finance.
- Equipment.
- Custom tasks.

Display:

- Priority.
- Date.
- Related animal.
- Related group.
- Message.
- Status.

Support:

- Read.
- Unread.
- Completed.
- Snoozed.
- Dismissed.

Generate notifications according to configured rules.

Avoid duplicate alerts.

Do not send external notifications requiring internet.

---

# **PART 23 — GLOBAL SEARCH**

Create a powerful local search system, exposed through the Command Palette (Ctrl+K) and the top bar search.

Allow searching by:

- Animal ID.
- Ear tag.
- Animal name.
- Breed.
- Supplier.
- Customer.
- Medication.
- Transaction reference.
- Group.
- Notes where practical.

Search results should provide direct navigation to relevant records.

Search must work offline and return results quickly.

---

# **PART 24 — REPORTING AND ANALYTICS**

Create a complete reporting center.

## **Animal reports**

- Animal inventory.
- Active animals.
- Sold animals.
- Deceased animals.
- Animal purchases.
- Animal sales.

## **Reproduction reports**

- Breeding history.
- Pregnancy records.
- Upcoming births.
- Completed births.
- Reproduction success.
- Ram performance.
- Ewe performance.

## **Production reports**

- Births by season.
- Lambs by mother.
- Average litter size.
- Lamb growth.
- Weaning.
- Weight evolution.

## **Health reports**

- Treatments.
- Vaccinations.
- Diseases.
- Veterinary visits.
- Medication consumption.
- Mortality.

## **Feeding reports**

- Feed purchases.
- Feed consumption.
- Stock levels.
- Feeding costs.
- Group consumption.

## **Financial reports**

- Income.
- Expenses.
- Sales.
- Purchases.
- Profitability.
- Cash flow.
- Annual comparison.

## **Export**

Support:

- PDF.
- Excel.
- Printing.

Reports must have professional layouts.

Include:

- Farm identity.
- Report title.
- Period.
- Generation date.
- Tables.
- Totals.
- Page numbers.
- Appropriate language.

Arabic PDF must render Arabic text correctly.

---

# **PART 25 — AI-READY FARM ASSISTANT**

Prepare the architecture for a future intelligent assistant, but do not make the first version dependent on an online AI API.

Future assistant examples:

- How many pregnant ewes do I have?
- Which animals are expected to give birth this month?
- Which treatments are overdue?
- How many lambs were born this year?
- Which ram has the highest recorded reproductive performance?
- How much did I spend on feed this month?
- What is my current animal population?
- Which groups have low feed stock?

For the first version, implement reliable structured search and predefined database queries (these may be surfaced as quick answers in the Command Palette).

An optional future local AI integration may be added later.

Never invent information when the database does not contain it.

Clearly distinguish recorded facts from estimates.

---

# **PART 26 — PHOTOS, DOCUMENTS AND FILE MANAGEMENT**

Allow attaching:

- Animal photos.
- Birth photos.
- Medical prescriptions.
- Veterinary reports.
- Purchase receipts.
- Sales documents.
- Feed invoices.
- Equipment documents.

Features:

- Local file storage.
- File preview.
- File organization.
- Rename.
- Remove with confirmation.
- Link to the correct record.
- Backup inclusion.

Optimize images while preserving sufficient quality.

Validate file types and sizes.

Do not depend on remote image URLs.

---

# **PART 27 — BACKUP AND RESTORATION**

This is a critical requirement.

Implement complete backup and restoration.

## **Backup**

Support:

- Manual backup.
- Automatic scheduled backup.
- Backup before migrations.
- Backup to external drive.
- USB backup.
- User-selected backup location.

A complete backup must include:

- SQLite database.
- Animal images.
- Documents.
- Receipts.
- Attachments.
- Required metadata.

## **Restoration**

Allow:

- Selecting a backup.
- Verifying backup integrity.
- Reviewing backup date.
- Confirming restoration.
- Restoring database and files.
- Handling database version compatibility.

Never silently overwrite existing data.

Protect against interrupted backup and restore operations.

Use SQLite's online backup mechanism or a driver-supported equivalent that produces a consistent snapshot; never naively copy an actively written SQLite database file. Account for WAL/SHM state.

## **Backup integrity protocol**

- Create a versioned backup package containing the database snapshot, attachments, manifest, schema version, application version, creation timestamp, and checksums.
- Write to a temporary destination first, verify every file and checksum, then atomically finalize the backup where the filesystem allows it. Never label an incomplete backup as successful.
- Before restore, validate the manifest, checksums, database integrity (`PRAGMA integrity_check` or equivalent), required attachment presence, and schema compatibility.
- Before replacing current data, create and verify a safety backup of the current installation. Restore to a staging directory first; only switch to it after all validation passes.
- If restoration fails or is interrupted, leave the original live data intact and provide a clear recovery message.
- Provide a backup test/verification action and display the last successful backup prominently.
- Do not silently delete older backups. Use a documented retention setting and warn before any cleanup.
- If backup encryption is offered, use a vetted authenticated-encryption library and password-based key derivation; never invent cryptography or store the user's backup password. Encryption must be optional and clearly explained.

## **Backup history**

Display:

- Backup date.
- Backup destination.
- File size.
- Status.
- Version.
- Verification result.

---

# **PART 28 — APPLICATION SETTINGS**

Create a complete settings area.

## **Farm information**

- Farm name.
- Owner name.
- Logo.
- Address.
- Telephone.
- Farm description.

## **Regional settings**

- Language.
- Currency.
- Date format.
- Weight unit.
- Number formatting (including optional Arabic-Indic digits).

## **Reproduction settings**

- Default gestation duration.
- Birth reminder intervals.
- Reproduction options.

## **Notifications**

- Enable/disable categories.
- Configure schedules.
- Configure reminders.

## **Appearance**

- Light mode.
- Dark mode.
- System theme.
- UI density.
- Sidebar behavior.
- Optional Mica/Acrylic sidebar material on Windows 11.

## **Data management**

- Database location.
- Storage information.
- Backup location.
- Restore.
- Export.
- Application version.

---

# **PART 29 — OFFLINE-FIRST REQUIREMENTS**

The application must function without an internet connection after installation.

The following must remain fully functional offline:

- Dashboard.
- Navigation.
- Animal management.
- Photo uploads.
- QR generation.
- Reproduction.
- Gestation calculations.
- Birth registration.
- Genealogy.
- Health.
- Treatments.
- Feeding.
- Inventory.
- Finance.
- Suppliers.
- Customers.
- Equipment.
- Calendar.
- Notifications.
- Search and Command Palette.
- Reports.
- PDF.
- Excel.
- Backup.
- Restoration.
- Settings.

Do not use:

- Cloud databases.
- Online authentication.
- Required remote APIs.
- External fonts.
- CDN dependencies.
- Internet-dependent scripts.
- Online image services.

Bundle necessary assets locally.

---

# **PART 30 — DATA INTEGRITY AND BUSINESS RULES**

Implement strong business rules.

1. Every animal must have a unique internal ID.
2. Ear tag numbers must not be duplicated when present.
3. Only valid male animals can be selected as fathers or rams.
4. Only valid female animals can be selected as mothers or ewes.
5. A sold animal must not participate in future active farm operations.
6. Historical records must remain accessible.
7. Mating does not automatically confirm pregnancy.
8. Birth dates cannot precede conception dates when linked to a pregnancy.
9. An animal cannot be its own parent.
10. Invalid parent-child cycles must be prevented.
11. Close-relative breeding must generate warnings when lineage is known.
12. Birth registration must be transactional.
13. Financial records must not be duplicated by automatic workflows.
14. Feed stock must be calculated from stock movements.
15. Negative inventory must be prevented or explicitly authorized through an adjustment.
16. Treatments must preserve their administration history.
17. Expected lambing dates must remain estimates.
18. Unknown information must be represented as unknown, not fabricated.
19. Shared expenses must not be counted more than once.
20. Every important operation should have an activity history entry.

---

# **PART 31 — ACTIVITY LOG AND AUDIT HISTORY**

Create a chronological activity history.

Track:

- Animal created.
- Animal updated.
- Animal sold.
- Animal archived.
- Breeding registered.
- Pregnancy updated.
- Birth recorded.
- Treatment added.
- Medication administered.
- Feed purchased.
- Feed consumed.
- Stock adjusted.
- Expense recorded.
- Income recorded.
- Backup created.
- Data restored.

Each activity should include:

- Event type.
- Date and time.
- Related record.
- Description.
- Relevant changes when practical.

Allow filtering by period and activity type.

---

# **PART 32 — PERFORMANCE AND RELIABILITY**

The application must run smoothly on ordinary Windows computers.

Optimize for:

- 50–200 animals initially.
- Future growth.
- Fast navigation.
- Fast search.
- Efficient queries.
- Image loading.
- Table pagination and virtualization.
- Chart rendering.

Handle:

- Database errors.
- Missing files.
- Invalid inputs.
- Interrupted writes.
- Failed backups.
- Corrupted backup files.
- Duplicate submissions.
- Application restarts.

Never crash silently.

Provide understandable error messages.

---

# **PART 33 — TESTING STRATEGY**

Create real tests.

## **Unit tests**

- Date calculations.
- Age calculations.
- Gestation calculations.
- Financial calculations.
- Inventory calculations.
- Reproductive statistics.
- Weight calculations.

## **Integration tests**

- Animal creation.
- Animal editing.
- Breeding registration.
- Pregnancy confirmation.
- Birth registration.
- Genealogy relationships.
- Treatment creation.
- Feed purchases.
- Feed consumption.
- Sales.
- Backup and restoration.

## **Interface tests**

- Navigation.
- Forms.
- Dialogs.
- Search and Command Palette.
- Filters.
- Arabic RTL.
- French LTR.
- Light and dark themes.
- Language switching.

## **Visual tests**

- Screenshots of the main screens at 1366×768, 1440×900 and 1920×1080 in French/Arabic and light/dark (see section 2.15).

## **Offline tests**

- Disable internet.
- Launch application.
- Create animal.
- Register breeding.
- Record birth.
- Add treatment.
- Record expense.
- Generate PDF.
- Create backup.
- Restore backup.

All operations must succeed without internet.

Do not claim a test passed unless it was actually executed.

---

# **PART 34 — WINDOWS INSTALLER AND DELIVERY**

Prepare a professional Windows installer.

Configure:

- Product name.
- Application icon.
- Version number.
- Publisher information when available.
- Installer.
- Desktop shortcut.
- Start menu shortcut.
- Installation directory.
- Persistent application data directory using Electron's user-data location, separate from the installation folder.
- Database initialization.
- Migration execution with pre-migration backup.
- Correct native dependency rebuild/unpack configuration for SQLite and any other native modules.
- Clean-install and upgrade-install verification.
- Safe per-user installation as the default where supported; do not require administrator privileges without a clear reason.

Create a distributable installer.

Ensure:

- Data survives normal application updates.
- Uninstall does not silently destroy user data; explicitly explain where data remains and provide an optional, separately confirmed data-removal action.
- Backup and restore are documented and tested.
- Installation works on a clean supported Windows x64 machine.
- The packaged application launches and performs database read/write operations after installation, including on a machine without development tools.
- Do not implement an auto-updater or any required online service in v1.
- Do not claim code signing or publisher verification unless valid certificates and signatures were actually applied. If unsigned, document the Windows SmartScreen implications honestly.

Do not claim successful installer generation without actually building and verifying it.

---

# **PART 35 — PROJECT STRUCTURE**

Use a clean structure similar to:

```
src/
```

  main/

    index.ts

    database/

    ipc/

    services/

    repositories/

    backup/

    notifications/

    files/

  preload/

    index.ts

  renderer/

    app/

    components/

      ui/            (design system)

      layout/        (shell, sidebar, titlebar, command palette)

    layouts/

    pages/

      dashboard/

      animals/

      groups/

      rams/

      breeding/

      gestations/

      births/

      lambs/

      genealogy/

      weight/

      health/

      treatments/

      feeding/

      inventory/

      finance/

      suppliers/

      customers/

      equipment/

      calendar/

      reports/

      notifications/

      settings/

    hooks/

    services/

    store/

    i18n/

      ar/

      fr/

    styles/

      tokens.css     (Tailwind v4 @theme, OKLCH tokens, light/dark)

    utils/

  shared/

    types/

    schemas/

    constants/

prisma/

  schema.prisma

  migrations/

assets/

  icons/

  fonts/

  images/

tests/

  unit/

  integration/

  e2e/

docs/

  architecture/

  database/

  user-guide/

Adapt this structure when necessary while maintaining architectural clarity.

---

# **PART 36 — STRICT DEVELOPMENT WORKFLOW**

You must follow a controlled, professional development workflow.

## **PHASE 1 — PROJECT INSPECTION**

Inspect the current workspace.

Identify:

- Existing files.
- Framework.
- Dependencies.
- Existing code.
- Current project structure.
- Existing functionality.
- Configuration problems.

Do not delete existing work without a technical reason.

Report the initial state.

## **PHASE 2 — ARCHITECTURE AND PLANNING**

Prepare and record:

- Technical architecture and dependency decisions.
- Database schema and entity relationships.
- Navigation and end-to-end user workflows.
- Design system and RTL strategy.
- Module dependencies and implementation sequence.
- Development roadmap with verifiable acceptance criteria.
- Risk register (native modules, packaging, backups, dates, finance, RTL, offline behavior).
- Testing strategy.

Resolve contradictions in the existing workspace before implementation. Choose one approach for each technical concern; do not leave competing alternatives in the codebase. Then start implementing. Do not stop at documentation.

## **PHASE 3 — PREMIUM UI FOUNDATION**

Build the actual interface following PART 02.

Start with:

- Design tokens (Tailwind v4 @theme, OKLCH, light and dark).
- Local fonts and typography.
- Application shell with custom title bar, collapsible sidebar and header.
- Command Palette.
- Reusable design system components.
- Arabic RTL and French LTR with logical properties.
- Dashboard (bento layout, with designed empty states).
- Responsive desktop layouts.

Prioritize visual quality.

Run the application and inspect the interface by screenshot (design quality gate, section 2.15).

Correct spacing, typography, colors, alignment, contrast and layout problems before moving on.

## **PHASE 4 — DATABASE AND BACKEND**

Implement:

- SQLite.
- Schema.
- Migrations.
- Repositories.
- Services.
- Validation.
- Secure IPC.
- File storage.

Test all database operations.

## **PHASE 5 — CORE BUSINESS MODULES**

Implement in order:

1. Animal management.
2. Animal groups.
3. Rams.
4. Breeding.
5. Pregnancy.
6. Births.
7. Lamb management.
8. Genealogy.
9. Weight tracking.
10. Health.
11. Treatments.
12. Feeding.
13. Inventory.
14. Finance.
15. Suppliers and customers.
16. Equipment.
17. Mortality.
18. Weaning.
19. Calendar.
20. Notifications.
21. Reports.
22. Backup and restoration.
23. Settings.

Every module must have a complete interface and working database operations.

Every module must reuse the design system and pass the design quality gate. Implement each module as a vertical slice: schema/migration, repository, service/business rules, IPC contract, UI, localization, tests, and documentation. Do not build all UI pages first and postpone real persistence until later.

## **PHASE 6 — INTEGRATION**

Connect modules.

Examples:

- Birth registration updates animals and genealogy.
- Sale updates animal status and financial records.
- Feed purchase updates stock and financial records.
- Treatment administration updates health history.
- Pregnancy completion updates reproduction history.
- Group changes update group membership history.

Prevent duplicate records and double counting.

## **PHASE 7 — TESTING**

Run tests.

Fix all critical bugs.

Verify:

- Database.
- Calculations.
- Forms.
- Reports.
- Navigation.
- Offline behavior.
- RTL.
- Dark mode.
- Backups.

## **PHASE 8 — FINAL POLISH**

Improve:

- Visual hierarchy.
- Spacing.
- Typography.
- Icons.
- Loading states.
- Empty states.
- Error messages.
- Animations.
- Performance.

Re-run the design quality gate on every screen.

Do not leave unfinished pages.

## **PHASE 9 — BUILD AND DELIVERY**

Generate the Windows installer.

Test installation and application launch.

Document the installation and backup procedure.

---

# **PART 37 — NON-NEGOTIABLE RULES**

1. Build a real application, not a mockup.
2. Never use hardcoded production statistics.
3. Never simulate database saving.
4. Never create dead buttons.
5. Never leave empty placeholder pages.
6. Never leave critical TODOs instead of implementation.
7. Never depend on internet access.
8. Never lose historical records.
9. Never fabricate veterinary information.
10. Never invent animal weights.
11. Never automatically confirm pregnancy from mating alone.
12. Never misrepresent estimated dates as exact.
13. Never duplicate financial transactions.
14. Never double count inventory.
15. Never break Arabic RTL.
16. Never compromise Electron security.
17. Never sacrifice visual quality.
18. Never claim unexecuted tests passed.
19. Never claim an installer exists before building it.
20. Never rewrite working modules without a clear reason.
21. Never delete user data during updates.
22. Never stop at the first working screen.
23. Always test after major implementation phases.
24. Always keep the code maintainable.
25. Always preserve compatibility with existing project files where possible.
26. Never use physical left/right CSS; use logical properties only.
27. Never ship a screen that has not passed the design quality gate.

---

# **PART 38 — FINAL ACCEPTANCE CHECKLIST**

The product is complete only when the following criteria are satisfied:

## **Application**

-  Windows application launches.
-  Installer builds successfully.
-  Application icon is configured.
-  Persistent local storage works.
-  No internet is required.

## **Design**

-  Premium bento dashboard.
-  Professional collapsible sidebar and custom title bar.
-  Command Palette (Ctrl+K).
-  Consistent design system with OKLCH tokens.
-  Polished light and dark themes.
-  Modern data tables.
-  Beautiful forms and wizards.
-  Loading, empty and error states.
-  French interface.
-  Arabic interface.
-  Correct RTL/LTR.
-  Design quality gate screenshots reviewed and recorded.

## **Animals**

-  Registration.
-  Editing.
-  Search.
-  Filtering.
-  Animal profiles.
-  QR codes.
-  Photos.
-  Historical status.

## **Reproduction**

-  Rams.
-  Heat records.
-  Breeding records.
-  Pregnancy.
-  Gestation calculation.
-  Pregnancy reminders.
-  Reproduction statistics.
-  Breeding history.

## **Births and lambs**

-  Birth registration.
-  Automatic lamb records.
-  Parent relationships.
-  Sibling relationships.
-  Growth tracking.
-  Weaning.
-  Genealogy.

## **Health**

-  Medical records.
-  Medications.
-  Treatments.
-  Vaccinations.
-  Veterinary visits.
-  Health alerts.
-  Withdrawal period tracking.

## **Farm operations**

-  Groups.
-  Feeding plans.
-  Feed purchases.
-  Feed consumption.
-  Inventory.
-  Suppliers.
-  Customers.
-  Equipment.
-  Maintenance.
-  Mortality.

## **Finance**

-  Income.
-  Expenses.
-  Purchases.
-  Sales.
-  Animal profitability.
-  Group profitability.
-  Financial reports.

## **System**

-  Calendar.
-  Notifications.
-  Search.
-  PDF export.
-  Excel export.
-  Backup.
-  Restoration.
-  Activity history.
-  Offline tests.

---

# **PART 39 — FINAL INSTRUCTIONS TO THE ANTIGRAVITY AGENT**

Start by inspecting the existing workspace and follow PART 00.

Do not ask me to manually create project files or write the implementation. Do not assume that this document is a request to create only a plan; it is the product specification and authorization to implement it safely.

Use your available development tools to perform the actual work.

If the project already exists:

- Understand it.
- Preserve reusable code.
- Improve the architecture.
- Avoid destructive modifications.

If the project is empty:

- Initialize it using the specified technology stack.

Work systematically.

Maintain a DEVELOPMENT_STATUS.md file that records:

- Completed modules.
- Modules in progress.
- Remaining tasks.
- Known issues.
- Tests executed.
- Tests passed.
- Design quality gate results.
- Build status.

After each major phase:

1. Record what was implemented and what remains.
2. List the important files and schema changes.
3. Run lint, type-check, relevant unit/integration tests, and a development or packaged smoke test as appropriate.
4. Identify and fix critical problems before adding more features.
5. Update `DEVELOPMENT_STATUS.md`, `docs/TEST_PLAN.md`, and `CHANGELOG.md` where applicable.
6. Capture/review required screenshots for UI work.
7. Continue with the next phase whenever the environment and quota permit; do not wait for approval for routine safe work.

Do not stop after planning.

Do not stop after creating the dashboard.

Do not stop after creating the database.

Do not stop after creating visual pages.

Continue until the complete application is implemented and verified.

If context or execution limits prevent completing everything in one session, finish the current task safely, document the exact remaining work, and resume from DEVELOPMENT_STATUS.md in the next session without recreating completed work.

## **FINAL PRODUCT OBJECTIVE**

Deliver a complete, professional, beautiful, secure, offline-first Windows desktop application that a real Moroccan Sardi sheep farmer can use daily to manage every important aspect of the farm.

The application must feel like a premium commercial product, with reliable functionality, excellent UI/UX, accurate calculations, complete historical traceability, and a simple user experience.

**PRODUCT NAME: SARDI FARM MANAGER**

**TAGLINE: Manage Your Flock. Track Every Detail. Grow Your Farm.**

**BUILD THE REAL PRODUCT. NOT JUST THE DESIGN.**

---

# **PART 40 — LOCKED TECHNICAL DECISIONS AND COMPATIBILITY GATES**

These decisions remove ambiguity. Preserve a working existing implementation when it already satisfies the requirement; otherwise use these defaults for a new project.

## **40.1 Default stack for a new project**

- Desktop runtime: current stable Electron release that supports the target Windows 10/11 x64 environment.
- Renderer: React 19 + TypeScript + Vite.
- Styling: Tailwind CSS v4, CSS variables/design tokens, shadcn/ui components with RTL enabled, Radix primitives, Lucide icons.
- Forms and validation: React Hook Form + Zod.
- Database: SQLite through `better-sqlite3` + Drizzle ORM. Do not also add Prisma or a second ORM.
- Main/preload/renderer separation: Electron main process + narrowly scoped preload API + React renderer.
- State: Zustand for local UI state; TanStack Query only where it provides clear value for asynchronous IPC data caching/invalidation.
- Tables: TanStack Table; add virtualization only where measured or expected list size benefits from it.
- Charts: Recharts, themed through design tokens.
- Localization: i18next with complete `fr` and `ar` dictionaries.
- Unit/integration tests: Vitest.
- UI/E2E tests: Playwright with an Electron-compatible launch strategy supported by the selected versions.
- Packaging: electron-builder with a Windows x64 NSIS installer unless a verified technical constraint requires another target.

Do not install every library named above automatically. Inspect package compatibility, install only libraries actually used, pin compatible versions in the lockfile, and record the chosen versions. Avoid alpha, beta, canary, abandoned, or unmaintained packages for production unless a documented blocker makes them necessary.

## **40.2 Compatibility gate before dependency installation**

Before installing dependencies, verify:

- The selected Electron version supports the required Windows versions and x64 architecture.
- React, Vite, Tailwind, shadcn/ui, Radix, TypeScript, and test tooling have compatible peer dependency ranges.
- `better-sqlite3` supports the selected Node/Electron ABI and can be rebuilt for Electron.
- Native modules are correctly packaged/unpacked and actually load in the packaged app.
- The selected PDF and Excel libraries can operate fully offline and support Arabic text/font embedding where required.

If a requested library is incompatible, choose the closest stable compatible alternative, document the reason, and keep the same user-facing capability. Never silently downgrade security or disable Electron protections to make a dependency work.

## **40.3 Runtime and repository discipline**

- Detect the existing package manager and lockfile. Preserve them if the project is established. For an empty project, use npm and commit `package-lock.json` unless there is a documented reason not to.
- Use the supported Node.js LTS release compatible with the selected toolchain. Do not assume the globally installed Node version is the Electron runtime version.
- Add scripts for `dev`, `build`, `typecheck`, `lint`, `test`, `test:integration`, `test:e2e`, and `dist` where applicable.
- Use strict TypeScript settings. Avoid `any`; if unavoidable, isolate it, explain it, and add validation at the boundary.
- Keep secrets, personal farm records, databases, backups, generated installers, and large user attachments out of source control. Provide `.gitignore` and `.env.example` only if environment variables are genuinely required.
- No `.env` secret is required for the offline v1 application. Never ask the user for API keys.

---

# **PART 41 — DOMAIN MODEL, WORKFLOWS, AND CALCULATION CONTRACT**

The data model must reflect real farm workflows rather than merely mirroring the UI pages. Define typed entities, foreign keys, constraints, and service-level invariants before implementing dependent screens.

## **41.1 Animal identity and lifecycle**

- Give every animal an immutable internal UUID and a human-readable unique farm code. Ear tag is optional but unique when supplied.
- Keep name, breed, sex, date of birth, origin, acquisition details, and physical notes as separate fields.
- Track status changes as dated events. Current status may be cached for fast display, but history remains the source of truth.
- Do not permanently delete animals with linked business history. Use archive/soft-delete workflows with confirmation and audit history.
- Validate plausible dates (for example, birth date cannot be after acquisition date unless explicitly corrected with a reason). Do not invent unknown birth dates or parents.
- A transfer, sale, death, or archive must close the relevant active farm participation without erasing previous health, reproduction, financial, or genealogy records.

## **41.2 Reproduction and birth invariants**

- A mating record is an observation/event, not proof of pregnancy.
- A pregnancy record must identify its confidence/status and the source of confirmation. Suspected and confirmed must remain distinguishable.
- Gestation duration is a configurable farm setting with an initial default of approximately 147 days. The expected birth date is an estimate derived from the selected breeding date and configured duration; show the source date and estimate label.
- When several mating events could explain a pregnancy, allow the owner to select the relevant event or mark the conception date as unknown. Do not silently choose one.
- Birth registration must support one or more lambs, sex unknown when not known, live/stillborn/deceased status as appropriate, birth weight optional, and unknown father/mother only where biologically/operationally appropriate.
- Create the birth, lamb records, genealogy links, mother history, pregnancy completion, follow-up tasks, and activity events in one database transaction. If any required step fails, roll back the whole workflow and explain the failure.
- Prevent an animal from being its own parent and prevent ancestry cycles. Detect known close relationships and show an explainable warning; do not claim genetic certainty when ancestry is incomplete.
- Handle multiple births, twins/triplets, pregnancy loss, stillbirth, and post-birth mortality without corrupting counts or statistics.

## **41.3 Health and medication safety**

- The system is a record-keeping and reminder tool, not a veterinary diagnostic or prescribing system.
- Never recommend a medicine, dose, route, frequency, withdrawal period, or treatment plan automatically.
- Store prescribed instructions exactly as entered by the owner/veterinarian and label them as recorded instructions. Preserve who supplied the instruction and its date where possible.
- Keep medication product, batch/lot, expiry, stock movement, treatment administration, and veterinary visit as distinct related records.
- If a withdrawal period is recorded, retain the source and calculated end date and show a sale warning. Do not invent a withdrawal period when absent.
- A planned treatment is not proof that a dose was administered. Record each administration event separately.

## **41.4 Feeding and stock ledger**

- Keep feed products, feed units, feeding plans, consumption events, purchases, and inventory movements distinct.
- Each consumption event must specify the group or animal, date, quantity, unit, and optional cost allocation.
- Define conversion factors explicitly (for example, bag-to-kg only when the bag weight is known). Reject ambiguous units.
- Current stock is derived from the opening balance plus stock movements. Never allow manual editing of the calculated balance; use an audited adjustment movement.
- Prevent a purchase/consumption retry from posting stock twice by using idempotency keys or unique source references.

## **41.5 Finance and profitability**

- Each operational purchase/sale must link to one and only one primary financial document/ledger source. Use database uniqueness constraints to prevent duplicates.
- Support cash, bank transfer, cheque, and other configurable payment methods without requiring online banking integrations.
- Record partial payments and remaining balance where appropriate. Do not confuse invoice total with cash received.
- Separate direct costs from shared costs. Shared-cost allocation must show the source cost, allocation method, target animals/groups, allocation date, and any rounding remainder.
- Label profitability as `actual`, `partially allocated`, or `estimated` according to available data. Do not present estimated group allocations as audited accounting.
- Editing or cancelling a posted financial record must preserve an audit trail. For finalized/linked transactions, prefer reversal/adjustment records over silently rewriting history.

## **41.6 KPI and report definitions**

For each KPI, report, ratio, and chart, document:

- Formula.
- Date range and date field used.
- Included and excluded statuses.
- Numerator and denominator for percentages.
- Treatment of missing/unknown data.
- Whether the value is actual or estimated.

Examples: define whether total population includes active animals only; define whether mortality rate uses opening population, average population, or another explicitly chosen denominator; define pregnancy success by breeding cohort/period; define sale revenue by sale date or payment date. Do not mix incompatible definitions between dashboard, report, and export.

---

# **PART 42 — DATA IMPORT, EXPORT, PRIVACY, AND OFFLINE OPERATIONS**

## **42.1 First-run setup**

Provide a simple first-run wizard in French and Arabic:

1. Farm name and owner details (optional fields where possible).
2. Preferred language and theme.
3. Currency default MAD and weight unit kg.
4. Default gestation duration and reminder preferences.
5. Backup destination guidance.
6. Optional entry of the first animal or a clear empty-state action.

Do not force the user to enter information that is not necessary to start. Do not pre-populate the real farm with fabricated animals, transactions, weights, or statistics.

An optional demo mode may exist only if it is clearly labelled, isolated from the real farm database, and can be reset without touching real data.

## **42.2 Data portability**

- Provide full backup/restore as defined in PART 27.
- Provide practical exports for animals, transactions, stock movements, and key records to CSV/Excel where appropriate.
- Provide an import workflow for supported CSV/Excel templates with column mapping, preview, validation, duplicate detection, row-level error reporting, and explicit confirmation before writing.
- Import must be transactional per batch or per clearly defined row group. A failed import must not leave unexplained partial records.
- Never overwrite existing animal identities or transactions silently. Offer a dry-run preview and a conflict report.

## **42.3 Offline verification**

The packaged app must not make any runtime network request for core functionality. Test with network access disabled after installation. Verify launch, navigation, data CRUD, photos/attachments, QR generation, reminders, charts, PDF, Excel, backup, and restore.

Use local fonts, icons, scripts, styles, and images. Inspect built assets and browser/network logs for accidental CDN, remote font, analytics, telemetry, or API dependencies. Any optional link to a website must be a user-initiated external action and must not be needed by the application.

## **42.4 Privacy and local security**

- Farm data is private local business data. Do not upload it, synchronize it, or send it to AI services.
- Do not include remote AI, cloud sync, online login, or telemetry in v1.
- Keep diagnostic logs local, rotate them, and do not write full personal notes, phone numbers, or document contents to logs.
- Validate attachments by allowed type, extension, size, and actual file content where practical. Store files using generated internal names, not user-supplied path fragments.
- Use safe file dialogs and explicit confirmation before permanent file removal.
- Explain that local device access and Windows account security protect the data; do not claim database encryption unless it is actually implemented and tested.

---

# **PART 43 — PROFESSIONAL QUALITY GATES AND DEFINITION OF DONE**

A phase is done only when its acceptance checks are met. Track each check as `PASS`, `FAIL`, `BLOCKED`, or `NOT RUN`, with a date and evidence (test command, screenshot path, or manual test note).

## **43.1 Engineering gate**

- TypeScript type-check passes.
- Lint passes with no unresolved critical errors.
- Unit and integration tests for the phase pass.
- No unhandled promise rejections or console errors in the tested workflow.
- Database migration applies to a fresh database and a copy of the previous supported schema.
- All multi-step writes are transactional and tested for rollback.
- IPC payloads are validated; privileged handlers check sender and arguments.
- No renderer access to raw filesystem, Node, or database APIs.
- No hardcoded secret or production farm data.

## **43.2 Functional gate**

For every module, test create, read, update, archive/cancel where applicable, search/filter, validation, empty state, error state, persistence after app restart, and links to related modules. Test duplicate submission and invalid references. Verify that records remain historically consistent after sale, death, group transfer, or restore.

## **43.3 Visual and localization gate**

Run the application and review screenshots at 1366×768, 1440×900, and 1920×1080 for French/LTR light, French/LTR dark, Arabic/RTL light, and Arabic/RTL dark. Inspect navigation, tables, forms, popovers, dialogs, date pickers, charts, numeric columns, and long translated strings. Test language switching without restart. Confirm no clipped text, horizontal overflow, mixed-language strings, broken Arabic shaping, or incorrectly oriented directional icons.

## **43.4 Offline and packaging gate**

- Build the Windows x64 installer.
- Install on a clean supported Windows environment or a clean test profile/VM where possible.
- Launch the installed app without development tools.
- Create, edit, close, and reopen real test records.
- Verify SQLite native module loading in the packaged application.
- Disable network access and rerun critical workflows.
- Create a backup, verify it, restore it to a test profile, and compare record/attachment counts and checksums.
- Confirm normal update/uninstall behavior does not silently delete farm data.

## **43.5 Release gate**

Before calling v1 releasable, provide:

- Installer artifact and exact file path.
- Version and build date.
- Supported Windows versions/architecture.
- Completed modules and explicitly incomplete items.
- Test summary with commands and actual results.
- Visual QA summary and screenshot paths.
- Offline test result.
- Backup/restore test result.
- Known issues and limitations.
- User guide and recovery instructions.

If a check cannot be run, mark it `NOT RUN` or `BLOCKED` and state why. Never turn an untested requirement into a pass.

---

# **PART 44 — ANTIGRAVITY SESSION START AND RESUME PROTOCOL**

At the start of every Antigravity session:

1. Read this complete master specification.
2. Read `DEVELOPMENT_STATUS.md`, `docs/architecture/DECISIONS.md`, and the latest test report if they exist.
3. Inspect the current Git/workspace changes and avoid overwriting user changes.
4. Run the smallest relevant health checks before modifying code.
5. Identify the highest-priority unfinished task that can be completed safely.
6. Implement one coherent slice, test it, and update the status files.

If no status file exists, perform PART 00 inspection and create it before implementation.

At the end of each session, write a concise checkpoint containing:

- Current phase and completed work.
- Files changed and database migrations added.
- Commands/tests actually run and their results.
- Known defects/blockers.
- Exact next task.
- Whether the app currently builds and launches.

On resume, continue from the checkpoint. Do not recreate finished modules, reset the database, discard user changes, or claim previous tests still pass without rerunning the relevant checks after code changes.

**FINAL DIRECTIVE: BUILD A REAL, SECURE, OFFLINE, BILINGUAL WINDOWS PRODUCT FOR A REAL MOROCCAN SARDI SHEEP FARM. IMPLEMENT, TEST, VERIFY, DOCUMENT, AND PACKAGE IT. NEVER FAKE COMPLETION.**
