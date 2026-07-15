# Quickstart: Investment Estimation Form

**Feature**: `001-investment-estimation-form`  
**Date**: 2026-07-14  
**Updated**: 2026-07-15

## Prerequisites

- Node.js 20+ and npm
- Spec Kit artifacts under `specs/001-investment-estimation-form/`
- Design reference: `WhatsApp Image 2026-07-14 at 23.42.46.jpeg`

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Validation scenarios

### V1 — Create & page Submit

1. Confirm block title **Estimated Investment: Residential buildings**.
2. Confirm entity tabs **ECL** / **MDO**.
3. Enter Cost Item Details; set Label 1 / 2 / 3 values (e.g. `10`, `4`, `25`) → blur → Amount `100.00`.
4. Add Automatic phases (header **+ Add New Phase**): C1 @ `0.20`, C2 @ `0.80` → values `20` / `80` (sum = Amount).
5. Click **Submit** → success; record listed via GET.

**Expect**: No validation errors; persisted id assigned; custom field labels saved if renamed.

### V2 — Validation blocks Submit

1. Leave phase type as **Select Phase**, or set phase values that do not sum to Amount (e.g. Manual `1900` + Automatic `0.3` on Amount `2000`).
2. Click **Submit**.

**Expect**: Inline errors (phase type and/or phase values must sum to Amount); no POST success.

### V3 — Load / edit

1. Open saved estimation (list).
2. Change Details or rename Label 1 via edit icon; Submit.

**Expect**: PUT updates; reload shows new Details / label.

### V4 — Stacked cost items

1. Click **+ Add Cost Item**; confirm Cost Item 2 appears below Cost Item 1.
2. Footer shows **2 Cost Items**.

**Expect**: Both cost items visible stacked; Remove available on each except when only one remains.

### V5 — Phase catalog

1. Open phase dropdown.

**Expect**: Options from C1–C20 and P1–P20; used types excluded on same cost item.

### V6 — Show more / Show less + add modal

1. Add phases until count is 13+ (after 12, Add opens the modal).
2. Confirm modal lists prior phases as names only and a new empty editable phase.
3. Close modal; confirm header area shows **Showing 12 of N results** and a **Show more** CTA above the grid.
4. Click **Show more**, then **Show less**.

**Expect**: Collapse/expand works; amount-sum validation still considers every phase.

### V7 — Design parity (manual)

Compare running UI to screenshot + README UI notes (Inter, Material icons, Cost Item naming, add-phase on header right, editable labels, Show more/less CTAs).

## Commands

```bash
npm run test       # Vitest
npm run typecheck  # TypeScript
npm run format     # Prettier
npm run build      # Production build
```

Quality smells/bugs/security: **SonarQube** in the IDE (and CI when configured). ESLint is not used in this repo.

## Contracts & model

- Data model: [data-model.md](./data-model.md)
- REST: [contracts/rest-api.md](./contracts/rest-api.md)
- Clarifications: mode clear on switch; Amount recompute on blur/Submit; phase visibility default **12** + Show more/less (not pagination); phase values must equal Amount; percent sum only when all Automatic
