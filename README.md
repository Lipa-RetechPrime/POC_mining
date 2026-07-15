# Investment Estimation Form

A React + TypeScript + Tailwind CSS application for capturing structured investment estimations across sectors, entities, cost items, and phases. Built using **Spec-Driven Development** with [Spec Kit](https://github.com/github/spec-kit).

**Design source of truth:** `WhatsApp Image 2026-07-14 at 23.42.46.jpeg` — the UI should follow this MCE Portal layout (with product refinements documented in the specs).

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + TypeScript (strict) |
| Styling | Tailwind CSS v3 + **Inter** |
| Icons | Google **Material Symbols Outlined** |
| Build | Vite |
| HTTP | Axios (mock REST API via MSW) |
| State | React context + `useReducer` (no external state lib) |
| Testing | Vitest + React Testing Library |
| Quality | TypeScript (`tsc`) + **SonarQube** (IDE/CI) + Prettier |

---

## Spec Kit

Initialized with `specify-cli@0.12.14` (`--integration cursor-agent`). Feature: `specs/001-investment-estimation-form/`.

Slash commands use hyphens: `/speckit-constitution`, `/speckit-specify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`, etc.

```bash
uv tool install specify-cli --force --from git+https://github.com/github/spec-kit.git@v0.12.14
specify init . --integration cursor-agent --force
```

---

## Domain (summary)

Wizard page → **EstimationBlock[]** (sector) → **Cost Items** (stacked vertically; formerly “steps”) → **Phases** (12 visible by default; Show more / Show less).

| Concept | Behavior |
|---|---|
| Title | **Estimated Investment:** {sector} |
| Cost Item | Details (expanding textarea) + Label 1 / Label 2 / Label 3 (editable labels) + read-only **Amount** |
| Amount | `Label2 × Label3` (qrts × unitCost); recompute on blur / Submit |
| Phase default | Dropdown shows **Select Phase**; types unique per cost item |
| Phase master | **40** types: C1–C20 and P1–P20 |
| Automatic | Value = Amount × percentage (decimal, e.g. `0.20`); % editable, value read-only |
| Validation | Phase **values** must sum to Amount; if **all** phases are Automatic, percentages must also sum to `1.0` |
| Submit | **Page-level** only |
| Add Phase | CTA on the right of the **Phasing of Investment** header; after **12** phases, opens **Add Phase** modal |
| Phase visibility | Default **12** cards; status **Showing N of M results** + outline CTA **Show more** / **Show less** above the grid |

See `specs/001-investment-estimation-form/spec.md` for full requirements.

---

## UI notes (implemented)

- **Cost Items** stack one below another (no Prev/Next step pager). Footer shows count + **+ Add Cost Item**.
- **Details**: collapses to one line when blurred; expands on focus; full text in native tooltip on hover.
- **Label 1–3**: defaults; pencil (edit) icon beside the **label** renames it. **Amount** label is fixed.
- Material icons for apartment, schedule, info, check, chart, close, edit.
- Per-block countdown timer (25:00) for visual session indicator.
- Phases:
  - Up to **12** cards on the grid by default (no Prev/Next pagination).
  - When count > 12: above the grid, show **Showing 12 of N results** and an outline CTA **Show more** / **Show less**.
  - **+ Add New Phase** with fewer than 12 phases adds inline.
  - From **12+** phases, **+ Add New Phase** opens a modal: existing phases as **read-only names**; only the new empty phase is a full editable card; **+ Add Another Phase** / **Done** in the footer.

---

## Local Dev

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # Vitest
npm run typecheck  # TypeScript
npm run format     # Prettier
npm run build      # Production build
```

Quality analysis for smells/bugs/security is handled via **SonarQube** in the IDE (and CI when configured), not ESLint.

---

## Mock API (MSW)

| Method | Path | Description |
|---|---|---|
| `GET/POST` | `/api/estimations` | List / create |
| `GET/PUT/DELETE` | `/api/estimations/:id` | Load / update / delete |
| `GET` | `/api/master/sectors` | Sectors |
| `GET` | `/api/master/sectors/:sectorId/entities` | Entity tabs (ECL / MDO) |
| `GET` | `/api/master/phase-types` | C1–C20, P1–P20 (40) |

---

## Specs

| Doc | Path |
|---|---|
| Feature spec | [specs/001-investment-estimation-form/spec.md](specs/001-investment-estimation-form/spec.md) |
| Data model | [specs/001-investment-estimation-form/data-model.md](specs/001-investment-estimation-form/data-model.md) |
| REST contract | [specs/001-investment-estimation-form/contracts/rest-api.md](specs/001-investment-estimation-form/contracts/rest-api.md) |
| Quickstart | [specs/001-investment-estimation-form/quickstart.md](specs/001-investment-estimation-form/quickstart.md) |
