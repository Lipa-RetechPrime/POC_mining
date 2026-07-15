# Requirements Quality Checklist: Investment Estimation Form

**Purpose**: Validate completeness, clarity, and consistency of requirements (unit tests for the English spec)
**Created**: 2026-07-14
**Feature**: [spec.md](../spec.md)
**Depth**: Standard | **Audience**: Author / PR reviewer | **Focus**: UX, validation, domain math, API load/edit

## Requirement Completeness

- [x] CHK001 Are page-level Submit vs per-block actions explicitly required? [Completeness, Spec §FR-012]
- [x] CHK002 Are create, load, and update flows specified for the first delivery? [Completeness, Spec §FR-013]
- [x] CHK003 Are master-data sources for sectors, entities, and phase types documented? [Completeness, Spec §FR-014]
- [x] CHK004 Are defaults for Add Estimation / Add Step / Add Phase documented? [Completeness, Spec §Add defaults / Assumptions]
- [x] CHK005 Are entity-tab data scoping requirements defined? [Completeness, Spec §FR-003]

## Requirement Clarity

- [x] CHK006 Is percentage format clarified as decimal shares (e.g. 0.20) without a typed `%`? [Clarity, Spec §FR-010]
- [x] CHK007 Is Automatic value formula specified as Amount × percentage? [Clarity, Spec §FR-010]
- [x] CHK008 Is Amount derivation and non-editability specified? [Clarity, Spec §FR-005]
- [x] CHK009 Is recalculation timing (blur / Submit, not every keystroke) specified? [Clarity, Spec §FR-005a, Clarify Q2]
- [x] CHK010 Is mode-switch field clearing behavior defined both directions? [Clarity, Spec Edge Cases, Clarify Q1]
- [x] CHK011 Is phase visibility (default 12, Show more/less CTAs above grid, add modal after 12) specified while validation covers all phases? [Clarity, Spec §FR-017]

## Requirement Consistency

- [x] CHK012 Do hierarchy rules (page → blocks → steps → phases) agree across Domain Model and FRs? [Consistency]
- [x] CHK013 Do Manual vs Automatic rules stay consistent with mixed-mode percentage-sum assumption? [Consistency, Spec Assumptions]
- [x] CHK014 Does design screenshot reference stay consistent across FR-016 and Success Criteria SC-004? [Consistency]

## Acceptance Criteria Quality

- [x] CHK015 Are success criteria measurable without naming frameworks? [Measurability, Spec §SC-001–SC-005]
- [x] CHK016 Can “pixel match / design parity” be assessed via stakeholder comparison criteria? [Measurability, Spec §SC-004]
- [x] CHK017 Is Submit-blocking on invalid percentage sum objectively testable? [Measurability, Spec §SC-002]

## Scenario & Edge Coverage

- [x] CHK018 Are primary create/submit acceptance scenarios defined for US1? [Coverage, Spec US1]
- [x] CHK019 Are multi-step navigation scenarios defined for US2? [Coverage, Spec US2]
- [x] CHK020 Are multi-block and entity-tab scenarios defined for US3? [Coverage, Spec US3]
- [x] CHK021 Are load/edit scenarios defined for US4? [Coverage, Spec US4]
- [x] CHK022 Are empty phase type, sum ≠ 1.0, and last phase/step minimum covered? [Edge Case, Spec Edge Cases]
- [ ] CHK023 Are unsaved Close (X) confirmation requirements intentionally deferred for v1? [Assumption, Spec Edge Cases]

## Non-Functional Requirements

- [x] CHK024 Are WCAG AA and mobile-responsive requirements stated? [NFR, Spec §FR-018]
- [x] CHK025 Is responsiveness under multi-step / multi-phase editing addressed? [NFR, Spec §SC-005]
- [x] CHK026 Is “All Values in Lakhs” required in UI chrome? [NFR, Spec §FR-005]

## Dependencies & Ambiguities

- [x] CHK027 Is authentication explicitly out of scope for v1? [Assumption, Spec Assumptions]
- [x] CHK028 Are site subtitle / appendix label sourcing assumptions documented? [Assumption]
- [ ] CHK029 Is list UI for choosing an estimation to edit specified beyond GET capability? [Gap, Spec §FR-013 — minimal list acceptable for v1]

## Notes

- Defaults used (user said continue): Standard rigor; UX + validation + domain focus.
- CHK023 / CHK029 are known soft gaps; acceptable for MVP with in-app list or route-by-id.
