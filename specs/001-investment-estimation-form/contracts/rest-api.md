# REST API Contract (MSW)

Base URL: `/api`  
Content-Type: `application/json`  
**Updated**: 2026-07-15

## Estimations

### GET `/api/estimations`

List estimations (v1 returns full aggregates).

**200** — array of `Estimation`

### GET `/api/estimations/:id`

**200** — full `Estimation` aggregate  
**404** — `{ "message": "Not found" }`

### POST `/api/estimations`

Body: `Estimation` without server `id` / timestamps.

**201** — created aggregate with server `id`  
**400** — `{ "message": string, "errors"?: Record<string, string> }`

### PUT `/api/estimations/:id`

Body: full aggregate.

**200** — updated aggregate  
**404** — not found  
**400** — validation failure

### DELETE `/api/estimations/:id`

**204** — deleted  
**404** — not found

## Master data

### GET `/api/master/sectors`

```json
[{ "id": "residential-buildings", "name": "Residential buildings" }]
```

### GET `/api/master/sectors/:sectorId/entities`

```json
[
  { "id": "ecl", "code": "ECL", "sectorId": "residential-buildings" },
  { "id": "mdo", "code": "MDO", "sectorId": "residential-buildings" }
]
```

### GET `/api/master/phase-types`

Returns **40** phase types: C1–C20 then P1–P20.

```json
[
  { "code": "C1", "label": "C1" },
  { "code": "C2", "label": "C2" },
  { "code": "C20", "label": "C20" },
  { "code": "P1", "label": "P1" },
  { "code": "P20", "label": "P20" }
]
```

## Estimation block payload (nested)

```json
{
  "id": "blk-1",
  "sectorId": "residential-buildings",
  "sectorName": "Residential buildings",
  "activeEntityId": "ecl",
  "entityTabs": [
    {
      "entityId": "ecl",
      "entityCode": "ECL",
      "currentStepIndex": 0,
      "steps": [
        {
          "id": "step-1",
          "details": "Foundation works",
          "fieldLabels": {
            "label1": "Label 1",
            "label2": "Label 2",
            "label3": "Label 3"
          },
          "manpower": 10,
          "qrts": 4,
          "unitCost": 25,
          "amount": 100,
          "phasePageIndex": 0,
          "phases": [
            {
              "id": "ph-1",
              "phaseType": "C1",
              "calculationMode": "automatic",
              "percentage": 0.2,
              "value": 20
            },
            {
              "id": "ph-2",
              "phaseType": "C2",
              "calculationMode": "automatic",
              "percentage": 0.8,
              "value": 80
            }
          ]
        }
      ]
    }
  ]
}
```

## Field notes

| Payload field | UI |
|---|---|
| `steps[]` | Cost Items (stacked) |
| `fieldLabels.label1..3` | Editable labels (edit icon on label) |
| `manpower` / `qrts` / `unitCost` | Values under Label 1 / 2 / 3 |
| `phaseType: ""` | Select Phase placeholder |
| `phases.length` ≤ 40 | Bound by master catalog |
| Phase UI | Default 12 visible; Show more/less; add modal after 12 |
