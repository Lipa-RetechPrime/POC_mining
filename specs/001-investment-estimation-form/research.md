# Research: Investment Estimation Form

**Feature**: `001-investment-estimation-form`  
**Date**: 2026-07-14  
**Updated**: 2026-07-15

## R1 — Form state architecture

- **Decision**: Single `EstimationContext` with `useReducer`; actions for block/step/phase CRUD, tab switch, pagination cursors, load/submit lifecycle.
- **Rationale**: Constitution forbids Redux/Zustand; page-level Submit needs one tree of all blocks.
- **Alternatives considered**: Local `useState` per block (hard to validate globally); Zustand (constitution ban).

## R2 — Amount & Automatic value timing (Clarify Q2 = B)

- **Decision**: Derive `amount` and Automatic `value` on blur of manpower/qrts/unitCost and again immediately before Submit validation — not on every keystroke.
- **Rationale**: Avoid thrashing while typing; still keep data consistent before persist.
- **Alternatives considered**: Live `onChange` recalculation (Q2-A rejected); Submit-only (too late for UX feedback).

## R3 — Mode switch clearing (Clarify Q1 = A)

- **Decision**: Manual→Automatic clears `value`, requires `percentage`; Automatic→Manual clears `percentage`, leaves `value` empty.
- **Rationale**: Prevents stale mixed-mode data and matches clarify answer A.
- **Alternatives considered**: Preserve previous numbers when switching (rejected).

## R4 — Phase visibility (updated from Clarify Q3)

- **Decision (current)**: Render up to **12** phase cards by default. Above 12, show **Showing {n} of {total} results** above the grid with outline CTA **Show more** / **Show less** (no pagination). Adding a phase at/after 12 opens an Add Phase modal: existing phases as read-only names; new empty phase fully editable. Amount-sum and percent-sum validation always use the full phase list.
- **Rationale**: Product UX for large C1–C20 / P1–P20 catalogs; CTA at top avoids scrolling past the grid to expand.
- **Supersedes**: Earlier Q3-A decision to page/window at >8 phases (`usePhasePagination` removed; `usePhaseVisibility` used instead).
- **Alternatives considered**: Keep >8 pagination (replaced); always show all (rejected for density).

## R5 — Percentage representation

- **Decision**: Store and accept decimals in `[0, 1]` (e.g. `0.20`). Sum Automatic percentages to `1.0` with epsilon `1e-3`. UI shows `%` affordance; input has no `%` typed by user.
- **Rationale**: Spec + README; Automatic `value = amount × percentage`.
- **Alternatives considered**: Store `20` as percent points (confusing vs “0.20” requirement).

## R6 — Mixed Manual + Automatic on one step

- **Decision**: Only Automatic phases participate in the 1.0 sum; Manual phases use absolute Lakhs values.
- **Rationale**: Documented Assumption in spec; keeps Manual usable for fixed cash lumps.

## R7 — MSW + Axios API shape

- **Decision**: REST contracts in `contracts/rest-api.md`; MSW in-memory Map for estimations; Axios thin client wrappers.
- **Rationale**: Constitution + README endpoints; enables GET/PUT first slice.
- **Alternatives considered**: LocalStorage-only (harder to swap for real API).

## R8 — Styling approach for design fidelity

- **Decision**: Tailwind CSS v3 with CSS variables for purple accent / portal navy matching screenshot; co-locate layout primitives.
- **Rationale**: Stack mandate; variables keep brand colors consistent across pills/radios/buttons.
- **Alternatives considered**: CSS Modules only (more boilerplate); UI kit (out of constitution stack).

## R9 — Testing strategy

- **Decision**: Unit-test utils (amount, sum, uniqueness, validation); RTL for StepEditor / PhaseCard / Submit blocking / load-edit.
- **Rationale**: Constitution co-located tests; business math is high-risk.
- **Alternatives considered**: E2E-only (slower feedback for first slice).

## R10 — Vite project bootstrap

- **Decision**: Scaffold with `npm create vite@latest` React-TS template, add Tailwind v3, MSW, Vitest, RTL, Axios, Prettier during implement. Code quality via **SonarQube** (IDE/CI) instead of ESLint.
- **Rationale**: Standard, matches plan tech context.
- **Alternatives considered**: CRA (deprecated); Next.js (SSR unused).

All Technical Context items resolved — no remaining NEEDS CLARIFICATION.
