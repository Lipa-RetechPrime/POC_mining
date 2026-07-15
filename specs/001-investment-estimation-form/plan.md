# Implementation Plan: Investment Estimation Form

**Branch**: `001-investment-estimation-form` | **Date**: 2026-07-14 | **Updated**: 2026-07-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-investment-estimation-form/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Build an MCE Portal investment estimation UI that lets users add multiple sector estimation blocks, edit **stacked cost items** with phased investment (Manual/Automatic), validate that phase values sum to Amount (and that all-Automatic percentages sum to 1.0), and submit at the **page** level with full load/edit via a mock REST API (MSW). UI follows `WhatsApp Image 2026-07-14 at 23.42.46.jpeg` plus documented refinements (Inter, Material icons, Cost Item naming, editable Label 1–3, 40 phase types, **12-phase Show more/less + add modal**). Stack: React 18 + TypeScript strict + Vite + Tailwind v3 + Axios + context/`useReducer` + Vitest/RTL.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) + React 18

**Primary Dependencies**: Vite, Tailwind CSS v3, Inter, Material Symbols Outlined, Axios, MSW, Vitest, React Testing Library, Prettier; quality analysis via SonarQube (IDE/CI)

**Storage**: N/A (in-browser state + mock API persistence via MSW in-memory store)

**Testing**: Vitest + React Testing Library; co-located `*.test.ts(x)`

**Target Platform**: Modern evergreen browsers (desktop-first; mobile-responsive)

**Project Type**: Single-page web application (Vite React SPA)

**Performance Goals**: Keep cost-item/phase editing responsive with several stacked cost items and default 12 visible phase cards; Show more/less for larger sets; add modal after 12

**Constraints**: No Redux/Zustand; no `any`; no class components; page-level Submit only; design fidelity + documented UX refinements; WCAG AA

**Scale/Scope**: Multi-block form; v1 master data for Residential buildings (ECL/MDO); phase catalog C1–C20 + P1–P20; CRUD estimations

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Strict TypeScript + functional React only (no class components, no `any`)
- [x] Co-located Vitest + RTL tests for domain logic and UI
- [x] Form state via context + `useReducer` only (no Redux/Zustand/etc.)
- [x] Axios + MSW for estimations CRUD and master data
- [x] UI matches design screenshot; WCAG AA; mobile-responsive
- [x] Page-level Submit; stack limited to approved list in constitution

**Post-design re-check**: All gates still pass. No complexity exceptions required.

## Project Structure

### Documentation (this feature)

```text
specs/001-investment-estimation-form/
├── plan.md              # This file
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/           # Phase 1
│   └── rest-api.md
└── tasks.md             # Phase 2 (/speckit-tasks — not created here)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── estimation/      # EstimationBlock, StepEditor, PhaseCard, PhaseGrid…
│   ├── ui/              # Button, Input, Select, RadioGroup, Badge…
│   └── layout/          # PortalShell, AppHeader, EstimationCard
├── hooks/               # useEstimationForm, useStepPagination, usePhasePagination…
├── types/               # Domain TypeScript interfaces
├── api/                 # axios client, endpoints, MSW handlers + browser/worker setup
├── context/             # EstimationContext + reducer
├── utils/               # amount, percentage sum, validation helpers
├── App.tsx
├── main.tsx
└── index.css            # Tailwind entry
public/
tests/                   # optional MSW server bootstrap helpers if not co-located only
```

**Structure Decision**: Single Vite React app at repo root (matches README target). Domain UI under `components/estimation/`; primitives under `ui/`; portal chrome under `layout/`.

## Complexity Tracking

> No constitution violations. Table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |
