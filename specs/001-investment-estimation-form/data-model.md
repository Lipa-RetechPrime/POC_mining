# Data Model: Investment Estimation Form

**Feature**: `001-investment-estimation-form`  
**Date**: 2026-07-14  
**Updated**: 2026-07-15

## Entities

### Estimation (aggregate / page record)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Assigned on create |
| siteSubtitle | string | e.g. "Chuperbhita Simlong OCP" |
| appendixLabel | string | e.g. "APPENDIX A 2.2" |
| blocks | EstimationBlock[] | ≥ 1 on valid submit |
| createdAt | string (ISO) | |
| updatedAt | string (ISO) | |

### EstimationBlock

| Field | Type | Notes |
|-------|------|-------|
| id | string | Client-generated UUID ok |
| sectorId | string | Master data id |
| sectorName | string | Display / user-entered label |
| entityTabs | EntityTabState[] | Parallel data per entity |
| activeEntityId | string | Currently selected tab |

### EntityTabState

| Field | Type | Notes |
|-------|------|-------|
| entityId | string | e.g. `ecl`, `mdo` |
| entityCode | string | Display "ECL" / "MDO" |
| steps | Step[] | Cost items; ≥ 1; **all rendered stacked** (no UI pager) |
| currentStepIndex | number | Legacy field retained for payload; not used for navigation |

### Step (Cost Item)

| Field | Type | Notes |
|-------|------|-------|
| id | string | |
| details | string | Required on submit; UI expanding textarea |
| fieldLabels | `{ label1, label2, label3 }` | Defaults `"Label 1"`…`"Label 3"`; user-editable via label edit icon |
| manpower | number \| null | Label 1 value; null until entered |
| qrts | number \| null | Label 2 value; null until entered |
| unitCost | number \| null | Label 3 value; null until entered |
| amount | number | Derived: qrts × unitCost (0 when either null) |
| phases | Phase[] | ≥ 1; max = master phase-type count (40) |
| phasePageIndex | number | Legacy; UI uses Show more/less (not page index) |

### Phase

| Field | Type | Notes |
|-------|------|-------|
| id | string | |
| phaseType | `"" \| string` | Empty until selected (**Select Phase**); unique among non-empty on cost item; codes C1–C20 / P1–P20 |
| calculationMode | `"manual" \| "automatic"` | Default `manual` |
| value | number \| null | Manual editable; Automatic derived |
| percentage | number \| null | Decimal share for Automatic; null in Manual |

### Master: Sector

| Field | Type | Notes |
|-------|------|-------|
| id | string | |
| name | string | e.g. Residential buildings |

### Master: Entity

| Field | Type | Notes |
|-------|------|-------|
| id | string | |
| code | string | ECL / MDO |
| sectorId | string | FK |

### Master: PhaseType

| Field | Type | Notes |
|-------|------|-------|
| code | string | `C1`…`C20`, `P1`…`P20` (40 total, equal C/P) |
| label | string | Same as code in v1 |

## Relationships

```text
Estimation 1──* EstimationBlock
EstimationBlock 1──* EntityTabState
EntityTabState 1──* Step (Cost Item)
Step 1──* Phase
Sector 1──* Entity
```

## Validation Rules

1. Estimation: ≥ 1 block.
2. Block: `sectorName` non-empty trim; `activeEntityId` set when tabs exist.
3. Cost item: ≥ 1 per tab; `details` required; manpower/qrts/unitCost required ≥ 0 (null invalid on submit).
4. Phase: ≥ 1 per cost item; `phaseType` required non-empty on submit; unique per cost item among set types.
5. Manual: `value` required ≥ 0; `percentage` null.
6. Automatic: `percentage` required in `[0, 1]`; `value = amount × percentage` (set on blur/Submit).
7. If **all** phases are Automatic: sum of `percentage` = `1.0` ± `0.001`.
8. Sum of resolved phase values (manual value or amount×%) MUST equal `amount` ± `0.01`. Shown live when all phases have values; enforced on Submit.
9. Defaults: Add Estimation → 1 cost item + 1 empty phase; Add Cost Item → 1 empty phase; Add Phase → empty `phaseType`; fieldLabels → Label 1–3.

## State Transitions

### Calculation mode

| From | To | Side effects |
|------|-----|--------------|
| manual | automatic | `value → null`; require `percentage` |
| automatic | manual | `percentage → null`; `value → null` |

### Amount recompute

Triggered on blur of qrts/unitCost (Label 2 / Label 3) or pre-Submit: set `amount`; for each Automatic phase set `value = amount × percentage`.

### Pagination / visibility

- Cost items: **no pager** — all steps listed vertically.
- Phases:
  - Default visible count **12** (`PHASE_VISIBLE_DEFAULT` in `usePhaseVisibility`).
  - When `phases.length > 12`, show **Showing {visible} of {total} results** **above** the grid with outline CTAs **Show more** / **Show less**.
  - Adding when count ≥ 12 opens **Add Phase** modal: existing phases as read-only **name chips**; newest empty phase as full editable card.
  - Validation always uses the full phase list.
- `phasePageIndex` may remain on payload for compatibility; UI no longer uses page navigation.
