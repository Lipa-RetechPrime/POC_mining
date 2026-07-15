<!--
Sync Impact Report
- Version change: 1.0.0 → 1.1.0
- Modified principles: Technology Stack — ESLint removed; SonarQube + TypeScript + Prettier
- Also updated: cost-item / phase visibility constraints to match implemented UX
- Templates: README.md, plan.md, quickstart.md, tasks.md, research.md synced
- Follow-up TODOs: none
-->

# Investment Estimation Form Constitution

## Core Principles

### I. Strict TypeScript & Functional React
All application code MUST use React 18 function components and hooks only — class components
are forbidden. TypeScript MUST run in strict mode. The `any` type MUST NOT be used; prefer
explicit interfaces/types in `src/types/`. Rationale: predictable refactors and safer domain math
(amounts, percentages, uniqueness rules).

### II. Co-located Tests (NON-NEGOTIABLE)
Every non-trivial module MUST ship with co-located Vitest + React Testing Library tests
(same folder or adjacent `*.test.ts(x)`). Domain rules (amount derivation, percentage sum = 1.0,
phase uniqueness, validation) MUST have unit coverage before a feature is considered done.
Rationale: estimation math and validation are business-critical and easy to regress.

### III. Centralized Form State via Context + useReducer
Form and estimation state MUST live in React context driven by `useReducer`. External global
state libraries (Redux, Zustand, MobX, etc.) are forbidden unless the constitution is amended.
Business logic SHOULD prefer dedicated hooks (`useEstimation`, `useStep`, `usePhase`) over
logic embedded in presentational components. Rationale: single source of truth for multi-block
page submit and load/edit.

### IV. Mock API Boundary (MSW + Axios)
HTTP MUST go through an Axios client. In development and test, MSW MUST provide handlers for
estimations CRUD and master data (sectors, entities by sector, phase types). Production-facing
UI code MUST NOT hard-code master lists that the API is defined to supply. Rationale: keeps
the first slice load/edit/submit path realistic and swappable for a real backend.

### V. Design Fidelity, Accessibility & Responsiveness
UI MUST pixel-match the design source of truth
(`WhatsApp Image 2026-07-14 at 23.42.46.jpeg`) for layout, hierarchy, and controls.
Implementation MUST meet WCAG AA for color contrast, focus, and labels, and MUST remain
usable on mobile widths. Rationale: stakeholders judge correctness by the Figma screenshot;
a11y and responsive layout are non-optional for portal use.

## Technology Stack & Architecture Constraints

- **Stack MUST be**: React 18, TypeScript (strict), Tailwind CSS v3, Vite, Axios, MSW,
  Vitest, React Testing Library, Prettier. Static analysis / code quality MUST use
  **SonarQube** (IDE and/or CI); ESLint is not required in this repo.
- **Component layout MUST follow**: `components/ui/` (primitives), `components/estimation/`
  (domain), `components/layout/` (portal shell), `hooks/`, `api/`, `context/`, `types/`, `utils/`.
- **Page-level Submit MUST validate and persist all estimation blocks**; per-block Submit is forbidden.
- **Cost items** stack vertically (no step pager); phases use Show more/less (default 12) and an add modal after 12.
- **Percentages** are decimal shares (e.g. `0.20`); when all phases on a cost item are Automatic they MUST sum to `1.0`; phase values MUST sum to Amount.

## Quality, UX & Delivery

- Spec-Driven Development via Spec Kit is the delivery process: constitution → specify →
  (clarify) → plan → checklist → tasks → analyze → implement → converge.
- Validation rules in README MUST be enforced in UI (inline errors) and MUST block page Submit
  until the full page is valid.
- Prefer simple, local abstractions; do not introduce new libraries without constitution amendment.

## Governance

This constitution supersedes informal practices and README notes when they conflict; if README
and constitution diverge, amend the constitution explicitly and sync README in the same change.
Amendments MUST: (1) bump Version per semver (MAJOR = remove/redefine principles,
MINOR = add/expand, PATCH = clarify), (2) set Last Amended to the amendment date,
(3) update the Sync Impact Report comment and dependent templates/commands as needed.
All PRs and Spec Kit implement/converge passes MUST verify compliance with Core Principles
and Technology constraints. Unjustified complexity or stack additions MUST be rejected.

**Version**: 1.1.0 | **Ratified**: 2026-07-14 | **Last Amended**: 2026-07-15
