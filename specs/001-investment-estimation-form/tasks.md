# Tasks: Investment Estimation Form

**Input**: Design documents from `/specs/001-investment-estimation-form/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Included (constitution requires co-located Vitest + RTL)

**Organization**: Tasks grouped by user story for incremental delivery.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1–US4 maps to spec user stories
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Bootstrap Vite React + TypeScript app and tooling

- [ ] T001 Scaffold Vite React-TS app at repo root (`package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`)
- [ ] T002 Install runtime deps: react, react-dom, axios, and Tailwind CSS v3 (+ postcss/autoprefixer) per plan
- [ ] T003 [P] Install/configure Vitest, React Testing Library, jsdom, MSW, Prettier in `package.json` / config files (quality analysis via SonarQube; no ESLint)
- [ ] T004 [P] Create folder structure `src/components/{estimation,ui,layout}`, `src/hooks`, `src/types`, `src/api`, `src/context`, `src/utils`
- [ ] T005 [P] Add Tailwind entry and CSS variables for portal navy / purple accents in `src/index.css`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Types, utils, context, API/MSW, shell — blocks all stories

**⚠️ CRITICAL**: No user story work until this phase completes

- [ ] T006 [P] Define domain types in `src/types/estimation.ts` from data-model.md
- [ ] T007 [P] Implement amount/percentage helpers in `src/utils/calculations.ts` (+ `src/utils/calculations.test.ts`)
- [ ] T008 [P] Implement validation helpers in `src/utils/validation.ts` (+ `src/utils/validation.test.ts`)
- [ ] T009 [P] Implement factory defaults (empty block/step/phase) in `src/utils/factories.ts`
- [ ] T010 Create `EstimationContext` + reducer in `src/context/EstimationContext.tsx` / `src/context/estimationReducer.ts`
- [ ] T011 [P] Create Axios client in `src/api/client.ts` and endpoint modules in `src/api/estimations.ts`, `src/api/master.ts`
- [ ] T012 Implement MSW handlers + in-memory store in `src/api/handlers.ts` and worker bootstrap in `src/api/browser.ts`
- [ ] T013 [P] Build UI primitives `Button`, `Input`, `Select`, `RadioGroup`, `Badge` in `src/components/ui/`
- [ ] T014 Build `PortalShell` / header with MCE Portal + Add New Cost Estimation in `src/components/layout/PortalShell.tsx`
- [ ] T015 Wire MSW in `src/main.tsx` and mount provider shell in `src/App.tsx`

**Checkpoint**: App boots with portal chrome and empty estimation provider

---

## Phase 3: User Story 1 — Capture new estimate + page Submit (P1) 🎯 MVP

**Goal**: One block, one step, phases Manual/Automatic, page Submit create

**Independent Test**: Fill details + Automatic phases summing to 1.0 → Submit → persisted

### Tests

- [ ] T016 [P] [US1] Unit tests for validation sum/required rules in `src/utils/validation.test.ts`
- [ ] T017 [P] [US1] RTL test Submit blocked on invalid form in `src/components/estimation/EstimationForm.test.tsx`

### Implementation

- [ ] T018 [US1] Implement `EstimationBlockHeader` (title, appendix, timer, Lakhs badge, close) in `src/components/estimation/EstimationBlockHeader.tsx`
- [ ] T019 [US1] Implement `StepDetailsRow` (Details, Manpower, Qrts, Unit Cost, Amount) with blur recompute in `src/components/estimation/StepDetailsRow.tsx`
- [ ] T020 [US1] Implement `PhaseCard` (Manual/Automatic, Select Phase, value/%, remove) in `src/components/estimation/PhaseCard.tsx`
- [ ] T021 [US1] Implement `PhaseGrid` + Add New Phase in `src/components/estimation/PhaseGrid.tsx`
- [ ] T022 [US1] Implement `EstimationBlock` composing header + entity tabs stub (ECL active) + step + phases in `src/components/estimation/EstimationBlock.tsx`
- [ ] T023 [US1] Implement page footer (Step indicator stub, Add Step stub, Submit) in `src/components/estimation/FormFooter.tsx`
- [ ] T024 [US1] Connect reducer actions for field updates, mode switch clearing, blur recompute in `src/context/estimationReducer.ts`
- [ ] T025 [US1] Implement page-level Submit (validate all → POST `/api/estimations`) in `src/hooks/useSubmitEstimation.ts`
- [ ] T026 [US1] Style EstimationBlock/PhaseGrid to match screenshot in estimation components + `src/index.css`

**Checkpoint**: MVP create + Submit works visually close to design

---

## Phase 4: User Story 2 — Multi-step & multi-phase editing (P1)

**Goal**: Stacked cost items; unique phase types; phase add/remove; phase Show more/less (>12) + add modal

**Independent Test**: Two steps retained when switching; phase uniqueness enforced

### Tests

- [ ] T027 [P] [US2] Tests for phase uniqueness & step pager in `src/utils/validation.test.ts` / `src/hooks/useStepPagination.test.ts`

### Implementation

- [ ] T028 [US2] Implement step pagination state + “Step N of N” navigation in `src/hooks/useStepPagination.ts` and `FormFooter.tsx`
- [ ] T029 [US2] Wire “+ Add Step” (one empty phase) in reducer + `FormFooter.tsx`
- [ ] T030 [US2] Enforce unique phase types in dropdown options in `PhaseCard.tsx` / `src/utils/phaseTypes.ts`
- [ ] T031 [US2] Implement phase visibility (default 12, Show more/less CTAs, add modal) in `src/hooks/usePhaseVisibility.ts` + `PhaseGrid.tsx` / `AddPhaseModal.tsx` (replaces >8 pagination)
- [ ] T032 [US2] Prevent removing last phase/step; disable Add Phase beyond available types in reducer/UI

**Checkpoint**: Multi-step editing reliable within a block

---

## Phase 5: User Story 3 — Multi-block, entity tabs, master data (P2)

**Goal**: Multiple blocks; ECL/MDO from API; data scoped per tab

**Independent Test**: Values under ECL not shown under MDO; two blocks on page Submit together

### Tests

- [ ] T033 [P] [US3] RTL/unit test entity tab isolation in `src/components/estimation/EntityTabs.test.tsx`

### Implementation

- [ ] T034 [US3] Load master sectors/entities/phase-types via `src/api/master.ts` on mount / add block
- [ ] T035 [US3] Implement `EntityTabs` pill UI in `src/components/estimation/EntityTabs.tsx`
- [ ] T036 [US3] Scope steps to `activeEntityId` in reducer + `EstimationBlock.tsx`
- [ ] T037 [US3] Wire “+ Add New Cost Estimation” to append block with defaults in `PortalShell.tsx` / context
- [ ] T038 [US3] Page Submit validates/saves **all** blocks in one payload in `useSubmitEstimation.ts`

**Checkpoint**: Multi-sector page + tabs work

---

## Phase 6: User Story 4 — Load & edit existing (P2)

**Goal**: List/load GET; update PUT

**Independent Test**: Create → reopen → edit → Submit → reload persists change

### Tests

- [ ] T039 [P] [US4] Integration-style test load/edit with MSW in `src/api/estimations.test.ts`

### Implementation

- [ ] T040 [US4] Add simple list/picker UI or route query `?id=` in `src/components/estimation/EstimationList.tsx` / `App.tsx`
- [ ] T041 [US4] Load estimation into context via GET in `src/hooks/useLoadEstimation.ts`
- [ ] T042 [US4] Submit uses PUT when `id` present in `useSubmitEstimation.ts`
- [ ] T043 [US4] Support DELETE optional from list in `EstimationList.tsx`

**Checkpoint**: Full CRUD loop

---

## Phase 7: Polish & Cross-Cutting

- [ ] T044 [P] Accessibility pass (labels, focus rings, contrast) across `src/components/**`
- [ ] T045 [P] Mobile responsive tweaks for step row / phase grid in CSS/components
- [ ] T046 Run `npm run test`, `npm run typecheck`, `npm run build`; fix failures
- [ ] T047 Manually validate quickstart.md V1–V5 against running app
- [ ] T048 Update README Local Dev section if scripts differ

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup → Foundational → US1 (MVP) → US2 → US3 → US4 → Polish
- US2 depends on US1 UI shell; US3/US4 depend on Submit path from US1

### User Story Dependencies

- **US1**: After Foundational
- **US2**: After US1 step/phase components exist
- **US3**: After US1 Submit + block shell
- **US4**: After US1 Submit create path

### Parallel Opportunities

- T003–T005; T006–T009; T011 & T013; T016–T017; T027; T033; T039; T044–T045

---

## Parallel Example: Foundational

```bash
Task: "Define domain types in src/types/estimation.ts"
Task: "Implement amount/percentage helpers in src/utils/calculations.ts"
Task: "Implement validation helpers in src/utils/validation.ts"
Task: "Create Axios client + master/estimations API modules"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 Setup  
2. Phase 2 Foundational  
3. Phase 3 US1 → demo create + Submit  

### Incremental Delivery

US2 (multi-step) → US3 (tabs/multi-block) → US4 (load/edit) → Polish

## Notes

- Constitution: co-located tests mandatory — included above  
- Design source: `WhatsApp Image 2026-07-14 at 23.42.46.jpeg`  
- MVP scope: Phases 1–3

---

## Phase 8: Convergence

**Purpose**: Close gaps found by `/speckit-converge` against spec, plan, constitution, and incomplete tasks.

- [x] T049 CRITICAL: Add co-located RTL/unit tests required by Constitution II and T017/T027/T033/T039 — create `src/components/estimation/EstimationForm.test.tsx` (Submit blocked on invalid), `src/components/estimation/EntityTabs.test.tsx` (tab isolation), `src/api/estimations.test.ts` (load/edit with MSW `setupServer`), and extend step/phase uniqueness coverage (FR-007, US1–US4 tests) (`missing`)
- [x] T050 CRITICAL: Prefer SonarQube + TypeScript for quality; Prettier for format. ESLint removed from repo stack (`done`)
- [x] T051 [P] Show Automatic phase **read-only computed value** (Amount × percentage) alongside percentage input in `src/components/estimation/PhaseCard.tsx` per FR-010 (`partial`)
- [x] T052 [P] Load phase types from `getPhaseTypes()` (`src/api/master.ts`) into phase dropdowns instead of hardcoding in `PhaseCard.tsx`; wire in `App.tsx` / context per FR-014 / T034 (`partial`)
- [x] T053 [P] Extract `usePhaseVisibility.ts` (replaces phase pagination) and `src/utils/phaseTypes.ts` per T031 / T030 (`partial`)
- [x] T054 Prevent removing the last step and add step-remove UX when >1 step in `estimationReducer.ts` + block UI per Spec Edge Cases / T032 (`partial`)
- [x] T055 Align UI chrome with design screenshot (building/timer icons, phase card spacing, footer grouping of Step N of N + Add Step relative to page Submit) in estimation/layout components per FR-016 / SC-004 / T026 (`partial`)
- [x] T056 [P] Complete accessibility + mobile responsive polish (focus rings, contrast, step/phase grid breakpoints) per FR-018 / T044 / T045 (`partial`)
