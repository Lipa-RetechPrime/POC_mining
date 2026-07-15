# Feature Specification: Investment Estimation Form

**Feature Branch**: `001-investment-estimation-form`

**Created**: 2026-07-14

**Updated**: 2026-07-15

**Status**: Implemented (MVP + UX refinements)

**Input**: MCE Portal investment estimation form. Page holds multiple estimation blocks with sector, entity tabs, stacked cost items (formerly steps), and phases. Manual/Automatic calculation, page-level Submit, load/edit, validation, design aligned to screenshot with product refinements below.

## Terminology

| Spec / API term | UI label |
|---|---|
| Step | **Cost Item** |
| Step N of N pager | Removed — cost items stack vertically |
| Manpower / Qrts / Unit Cost | **Label 1** / **Label 2** / **Label 3** (user-renameable; values still map to manpower / qrts / unitCost) |
| Amount | **Amount** (fixed label, read-only) |
| Block title | **Estimated Investment:** {sector} |

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Capture a new residential investment estimate (Priority: P1)

A cost estimator opens the MCE Portal, starts a new cost estimation, fills Cost Item 1 (details + Label 1–3), adds investment phases with Manual or Automatic calculation, and submits the page so the estimate is saved.

**Why this priority**: Core value of the product — without create + submit there is no usable application.

**Independent Test**: With an empty form, user can add one estimation block, complete one cost item with valid phases, Submit, and see the estimation persisted and reloadable.

**Acceptance Scenarios**:

1. **Given** the portal is open, **When** the user clicks "+ Add New Cost Estimation", **Then** a new estimation block appears with one empty cost item and one empty phase (**Select Phase**).
2. **Given** Label 2 and Label 3 values are entered, **When** either value blurs, **Then** Amount updates to Label2 × Label3 (qrts × unitCost) and remains non-editable.
3. **Given** a phase is Automatic with percentage `0.20`, **When** Amount is `100`, **Then** the phase value shows `20` (read-only).
4. **Given** phase values sum to Amount (and, if all phases are Automatic, percentages sum to `1.0`) and required fields are filled, **When** the user clicks page-level Submit, **Then** the estimation is saved successfully.
5. **Given** required fields are missing, phase values do not sum to Amount, or all-Automatic percentages do not sum to `1.0`, **When** the user clicks Submit, **Then** Submit is blocked and inline errors are shown.

---

### User Story 2 - Multi cost-item and multi-phase editing within a block (Priority: P1)

The estimator adds multiple cost items stacked on the entity tab, and manages phases (add/remove, unique phase types from master) for each cost item.

**Why this priority**: Required by the domain model and footer (**N Cost Items**, **+ Add Cost Item**, **+ Add New Phase**).

**Independent Test**: User can create two cost items both visible stacked, add phases up to master catalog size, and remove a phase with ×.

**Acceptance Scenarios**:

1. **Given** an estimation block with one cost item, **When** the user clicks "+ Add Cost Item", **Then** a new cost item appears below with one empty phase; footer shows **2 Cost Items**.
2. **Given** a cost item already has phase C1 selected, **When** the user opens another phase dropdown on that cost item, **Then** C1 is not available for selection.
3. **Given** a cost item has fewer than 12 phases and room in the master catalog, **When** the user clicks "+ Add New Phase" (header right), **Then** a new phase card appears inline with **Select Phase**.
4. **Given** a cost item already has 12 phases, **When** the user clicks "+ Add New Phase", **Then** an Add Phase modal opens listing existing phases as read-only names and a new empty editable phase; further phases can be added via **+ Add Another Phase** in the modal.
5. **Given** more than 12 phases exist, **When** the grid is collapsed, **Then** the UI shows **Showing 12 of N results** above the grid with a **Show more** CTA; **Show less** collapses back to 12.
6. **Given** multiple cost items exist, **When** the user scrolls the block, **Then** all cost items’ details and phases are visible stacked (no step pager).

---

### User Story 3 - Multiple sectors / entity tabs and master data (Priority: P2)

The estimator adds multiple estimation blocks (different sectors), switches entity tabs (e.g. ECL / MDO) that come from sector master data, and keeps data scoped per tab.

**Independent Test**: Residential buildings → ECL / MDO tabs; data under ECL is not shown under MDO.

**Acceptance Scenarios**:

1. **Given** an estimation block for Residential buildings, **When** the block loads, **Then** entity tabs ECL and MDO are available from master data.
2. **Given** values entered under ECL, **When** the user switches to MDO, **Then** MDO shows its own cost-item/phase data.
3. **Given** the user adds another estimation block, **When** both blocks are on the page, **Then** page-level Submit validates and saves all blocks together.

---

### User Story 4 - Load and edit an existing estimation (Priority: P2)

The estimator opens a previously saved estimation, reviews or changes cost items/phases, and saves updates.

**Acceptance Scenarios**:

1. **Given** a saved estimation exists, **When** the user opens it for edit, **Then** all blocks, cost items (including field labels), phases, and entity selections are restored.
2. **Given** an opened estimation is edited, **When** the user clicks page-level Submit, **Then** the existing record is updated (not duplicated).

---

### Edge Cases

- Switching Manual → Automatic: percentage required; manual value cleared; value becomes derived.
- Switching Automatic → Manual: percentage cleared; value empty for re-entry.
- Amount / Automatic phase values recompute on blur of Label 2 / Label 3 (qrts / unitCost) or on Submit — not every keystroke.
- All-Automatic percentages ≠ `1.0`: Submit blocked with sum-to-100% error.
- Mixed Manual + Automatic: percentage-sum-to-1.0 rule does **not** apply; **sum of resolved phase values MUST equal Amount**.
- Empty phase type on Submit: blocked with “Select a phase”.
- Cannot remove the last phase or last cost item.
- More than 12 phases: grid shows 12 by default with **Showing 12 of N results** and **Show more** / **Show less** CTAs above the grid (no pagination); amount-sum validation still covers **all** phases.
- Adding a phase at/after 12: Add Phase modal shows prior phases as read-only names only; new empty phase is fully editable.
- Details: collapsed to one line when not focused; expands on focus; hover tooltip shows full text.
- Close (X): presentational discard control in v1.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present an MCE Portal shell (Inter + Material icons) with "+ Add New Cost Estimation" that adds a block (one empty cost item + one empty phase).
- **FR-002**: Each block MUST show **Estimated Investment:** {sector}, site subtitle, appendix label, countdown, and “All Values in Lakhs”.
- **FR-003**: Each block MUST show entity tabs from sector master data (v1: ECL, MDO); cost-item/phase data scoped per tab.
- **FR-004**: Each block MUST support multiple **cost items stacked vertically**; footer shows count and **+ Add Cost Item** (no step Prev/Next pager).
- **FR-005**: Each cost item MUST capture Details, Label 1–3 numeric values (stored as manpower / qrts / unitCost), and read-only Amount (= qrts × unitCost). Labels default to “Label 1”…“Label 3” and MUST be renameable via an edit icon on the **label**. Amount label is fixed. Empty numerics show placeholder `0` (not a stored zero). Amount recomputes on qrts/unitCost blur or Submit.
- **FR-005a**: When Amount recomputes, Automatic phase values MUST update to Amount × percentage at the same time.
- **FR-005b**: Details MUST use an auto-growing textarea: single-line when blurred, expand to full content when focused; tooltip shows full text when collapsed.
- **FR-006**: Each cost item MUST support multiple phases; **+ Add New Phase** sits on the right of the Phasing of Investment header; × removes a phase (minimum one retained). When the cost item already has **12 or more** phases, Add MUST open the Add Phase modal instead of only appending inline.
- **FR-007**: Phase types MUST come from master data (**C1–C20**, **P1–P20** — 40 types); unique within a cost item; default empty (**Select Phase**).
- **FR-008**: Each phase MUST support Manual or Automatic calculation mode.
- **FR-009**: Manual: user enters value (Lakhs); percentage not required.
- **FR-010**: Automatic: decimal percentage share (e.g. `0.20`); value read-only = Amount × percentage; `%` affordance in UI.
- **FR-011**: If **all** phases on a cost item are Automatic, percentages MUST sum to `1.0` (± tolerance) before Submit.
- **FR-011a**: For every cost item with phases, the sum of resolved phase values (manual value or Amount × %) MUST equal Amount (± money tolerance); live feedback when all phases have values.
- **FR-012**: Submit is page-level only for all blocks.
- **FR-013**: List / load / create / update / delete estimations.
- **FR-014**: Load master sectors, entities-by-sector, and phase types.
- **FR-015**: Validation for required fields, non-negative numerics, phase type uniqueness, manual/automatic rules, FR-011 / FR-011a, with inline errors.
- **FR-016**: UI aligned to design screenshot with documented refinements (typography Inter, Material icons, Cost Item naming, stacked items, editable labels, add-phase placement).
- **FR-017**: At most **12** phase cards are shown by default. When there are more, the UI MUST show **Showing {visible} of {total} results** **above** the phase grid, with outline CTA buttons **Show more** / **Show less** (no phase pagination). Adding a phase when **12+** already exist MUST open a modal where existing phases appear as **read-only phase names** and only the newly added empty phase is a full editable card; **+ Add Another Phase** may append further drafts from the modal. Amount-sum validation still covers all phases. Cost items are not paginated.
- **FR-018**: WCAG AA contrast/labels/focus; usable on mobile widths.

### Key Entities

- **Estimation**: Aggregate page record.
- **EstimationBlock**: Sector section with entity tabs and cost items.
- **EntityTab**: ECL / MDO scoped data.
- **Cost Item (Step)**: Details + fieldLabels + Label1–3 values + Amount + phases.
- **Phase**: Type, mode, value and/or percentage.
- **MasterData**: Sectors, entities, 40 phase types.

## Success Criteria *(mandatory)*

- **SC-001**: Create a valid single-block estimate with phases summing to Amount and Submit in under 3 minutes.
- **SC-002**: Invalid Submit attempts always show visible guidance.
- **SC-003**: Reload restores blocks, cost items, custom labels, and phases.
- **SC-004**: Visual structure matches design (+ documented refinements).
- **SC-005**: Multiple stacked cost items and phase Show more/less remain responsive with large phase counts.

## Assumptions

- Countdown is presentational/session-hint; hard timeout optional later.
- Site subtitle and appendix can be constants on the estimation.
- Mode switch clears the other mode’s fields (Q1).
- Amount / auto values recompute on blur or Submit (Q2).
- Phase visibility uses **12** default + Show more/less (supersedes earlier >8 pagination clarification Q3).
- Mixed Manual+Automatic: only amount-sum rule; percent-sum only when all Automatic.
- Auth out of scope for v1.
