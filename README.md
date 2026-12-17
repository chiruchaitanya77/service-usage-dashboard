# Service Usage Dashboard

A dashboard for an operations lead: what needs attention in 30 days of usage data for eight services?

## Run
```bash
npm start
```
Open http://localhost:3000

## Test
```bash
npm test
```

## What it shows
- KPI cards: requests, error rate, average p95 latency, cost
- Attention alert: service with the biggest error-rate worsening (last 7 days vs first 7)
- Daily error-rate chart
- Service table ranked by worsening error rate
- Filters: service and date range

## API
`GET /api/summary?service=search&from=2026-10-01&to=2026-10-30`

## Data rough edges handled
- `Payments-API` normalized to `payments-api`
- Duplicate payments-api row on 2026-10-12: kept later row, noted
- Negative cost ignored (treated as missing, not zero-earning)
- Missing p95 values excluded from latency average, noted
- Missing web-gateway day remains missing; totals use available rows only

## Stack
Node.js built-in HTTP server (no dependencies), vanilla JS + canvas chart. Chosen so it runs with one command and every part is easy to explain.

## With more time
Add alert thresholds per service and week-over-week cost-per-request, plus deploy a live demo.
