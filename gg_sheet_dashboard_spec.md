# Google Sheet KC Dashboard — Initial research & specification

## 1. Objective

Create an interactive, client-friendly dashboard for the public Google Sheet tab **`KC`**. The intended audience is non-technical: they should open a link (or a packaged HTML deliverable), not run `npm start`.

Source sheet:

- Spreadsheet ID: `1jlrQ4bHg4R5fVEJC85AjsSbSQ3-sYFlClhUlZ7n7hV0`
- Tab: `KC`
- GID: `338487331`
- URL: <https://docs.google.com/spreadsheets/d/1jlrQ4bHg4R5fVEJC85AjsSbSQ3-sYFlClhUlZ7n7hV0/edit?gid=338487331#gid=338487331>

## 2. Recommended technical approach

### Development and delivery

- Build with **React + Vite** for maintainable components, interactive filters, and charts.
- Build output is a static `dist/` folder containing `index.html` and compiled assets.
- The deliverable must have a clear entry file: the client opens `dist/index.html`; they must never need `npm run preview` or another command.
- A default Vite build is designed for a web server and may fail when opened as `file://`. For local handoff, make the build file-click compatible: relative asset paths plus a classic/IIFE JavaScript bundle rather than runtime ES-module imports. Test the exact double-click flow in Chrome before handoff.
- Local handoff has two acceptable packaging options:
  1. **`index.html` + `assets/` folder** (preferred): client double-clicks `index.html`; the containing assets folder must stay beside it.
  2. **Single-file `index.html`**: all dashboard code is embedded in one HTML file; use only if keeping a folder together would be inconvenient.
- Deploy that same static build later to GitHub Pages, Cloudflare Pages, or Netlify. The client then opens a normal URL; no Node.js or development command is required.

### Data access

Use the Google Visualization endpoint scoped to the KC tab:

```text
https://docs.google.com/spreadsheets/d/1jlrQ4bHg4R5fVEJC85AjsSbSQ3-sYFlClhUlZ7n7hV0/gviz/tq?gid=338487331&tqx=out:json
```

Research note: direct CSV export works for this public Sheet, but its response does not expose a CORS header. Therefore the browser client should **not** rely on `fetch()` of the CSV. Preferred options:

1. Load the Visualization response as JSONP in the static dashboard (recommended; no API key or backend required).
2. Use a small serverless proxy if JSONP becomes unsuitable or access is later restricted.

Do not include a Google API key in the static app unless there is a separate access/security reason and the key is restricted by referrer.

## 3. Refresh behaviour (confirmed)

Real-time updates are not required. The dashboard is a client-side snapshot view of Google Sheet data.

Confirmed behaviour:

- Poll in the background every **3–5 minutes**.
- Refresh immediately when the browser tab regains focus (`visibilitychange`).
- Add a cache-busting timestamp to the request.
- Normalize the incoming dataset and calculate a digest/hash.
- Update the React data state only when the digest changes.
- Preserve current filters, sorting, selected tab, and selected item when data refreshes.
- Show a subtle status such as `Đã cập nhật lúc 14:25`; never replace the whole page with a loading screen.

This approach prevents visible flashing and is appropriate for inventory monitoring. There is no need for WebSockets, Google Apps Script edit triggers, or a real-time service.

### Client-side state and persistence (confirmed)

- **No application database and no backend synchronization are required.** Google Sheet KC remains the sole source of truth.
- On initial load, the browser loads one Sheet snapshot, then stores the normalized raw rows and all derived dashboard datasets in client memory only.
- React state holds UI state (filters, sort, active tab, selected medicine, refresh status); memoized selectors calculate KPIs, tables, and charts from the in-memory snapshot.
- Every polling cycle replaces the in-memory snapshot only when its normalized digest has changed.
- `localStorage` is optional and may store the most recent successful snapshot only as a resilience/fast-open cache. It is not authoritative and does not sync back to Google Sheet.

## 4. Observed KC sheet structure

Initial inspection of the public export found:

- Approximately **958 data rows** and **48 columns**.
- Two header rows: a grouping row followed by month labels.
- Drug identity fields: `STT`, `Mã thuốc`, `Tên thuốc`, `Hoạt chất`, `Hàn lượng` (likely intended as `Hàm lượng`).
- Monthly export quantities for 2025 (months 1–12).
- Monthly export quantities for 2026 (months 1–12).
- Monthly ending inventory quantities for 2026 (months 1–12).
- Current inventory and derived inventory-use measures:
  - `Tồn hiện tại`
  - `Số tháng SD/12 tháng qua`
  - `Số lượng SD TB (12 tháng)`
  - `Số tháng không xuất`
  - `Số tháng còn lại`
  - `Phân loại`
  - `Ghi chú / Nguyên nhân`

Data-normalization requirements:

- Merge the two header rows into stable internal field names, e.g. `export_2026_01`, `ending_stock_2026_01`.
- Parse Vietnamese-formatted numbers (`1.500`, `1.092,0`) reliably.
- Treat blank cells deliberately as missing/not-recorded, rather than automatically as zero.
- Keep original values alongside calculated numeric values for traceability.
- Make the risk thresholds configurable in one place.

## 5. Initial data signals

These figures are useful as candidate top-level KPIs. They must be recalculated on every refresh and should be labelled with their exact filter logic in the dashboard.

| Signal | Initial count | Draft logic |
| --- | ---: | --- |
| Total current stock | 625,923 units | Sum of positive `Tồn hiện tại` |
| SKU currently in stock | 317 | `Tồn hiện tại > 0` |
| Out of stock with recorded average use | 628 | `Tồn hiện tại = 0` and average use > 0 |
| Low stock coverage | 212 | `0 < Số tháng còn lại <= 1.5` |
| Excess stock coverage | 14 | `Số tháng còn lại >= 12` and current stock > 0 |
| Stock with zero average use | 9 | Current stock > 0 and average use = 0 |
| In stock, no export for >= 3 months | 22 | Current stock > 0 and `Số tháng không xuất >= 3` |

The existing `Phân loại` column is mostly blank in the initial export, so it should not be used as the main dashboard classification without confirming its intended business rules.

## 6. Proposed dashboard (MVP)

### Tabs

1. **Tổng quan** — inventory and consumption health at a glance.
2. **Cảnh báo tồn kho** — actionable shortage, excess, and inactivity queues.
3. **Chi tiết thuốc** — searchable, sortable table and drill-down detail.

### Global controls

- Free-text search by medicine name, drug code, or active ingredient.
- Filter by active ingredient and hierarchical prefix of `Mã thuốc`.
- Filter by risk status and stock-coverage range.
- Reset filters.
- Last refreshed time and manual refresh action.

### Overview tab

- KPI cards: total current inventory, in-stock SKUs, low-coverage SKUs, inactive-stock SKUs.
- Aggregated line/bar chart: monthly exports, comparing 2025 with 2026.
- Distribution chart: number of drugs by months of stock coverage.
- Top current-stock table/chart.
- Click any card or chart segment to cross-filter all content.

### Inventory alert tab

- Risk matrix/scatter: average monthly use × months of stock coverage; point size represents current stock.
- Queues for:
  - out of stock but demand remains;
  - low coverage;
  - no export for a configured number of months;
  - excessive coverage;
  - stock with no recorded average use.
- A visible explanation of the risk rule used for each queue.

### Detail tab

- Virtualized/sortable table with the important identity and inventory fields.
- Conditional colour indicators for low stock, inactive stock, and excess stock.
- Click a row to open a detail drawer containing:
  - medicine identity and notes;
  - monthly export history (2025–2026);
  - 2026 monthly ending inventory history;
  - current stock, average use, months without export, and coverage.
- Export the currently filtered table to CSV.

## 7. UX principles

- Use a Tableau-like interaction model: chart clicks filter the table and other charts.
- Prioritize actionability over showing all 48 columns at once.
- Maintain a neutral inventory view; use red/amber/purple status colours only with text labels so meaning is accessible.
- Never blank or flash the dashboard during a background refresh.
- Ensure desktop-first presentation, while retaining readable mobile/tablet layout for quick checks.

## 8. Decisions to confirm before implementation

1. What exact stock-coverage thresholds define `critical`, `warning`, `healthy`, and `excess`?
2. Does blank monthly quantity mean zero, unavailable data, or not yet applicable?
3. Should `Tồn hiện tại` be treated as the source of truth over the latest monthly ending-inventory column?
4. What business grouping should replace or supplement `Mã thuốc` prefixes (e.g. department, therapeutic group, supplier)?
5. Who can see the dashboard? The public source Sheet means all data displayed by a purely static dashboard is also public.
6. Confirm whether a local-file handoff should include the optional single-file build, or whether `index.html` plus its `assets/` folder is sufficient.

## 9. Suggested implementation order

1. Confirm the business rules above and finalize the derived risk statuses.
2. Build a clickable MVP for the three tabs using the current KC export.
3. Add background refresh with change detection and refresh status.
4. Review with users, then add only the extra dimensions/charts that answer real inventory questions.
5. Hand off `dist/index.html` plus its `assets/` folder for local use, with a one-line instruction: “keep this folder intact and double-click `index.html`.”
6. Deploy the identical static build in a later phase and provide a normal dashboard URL.

## 10. Static deployment note (future phase)

Git is sufficient for deployment; it does not change the client-side/non-database architecture.

- Push the React project to a GitHub repository.
- GitHub Actions can run `npm ci` and `npm run build`, then publish `dist/` to GitHub Pages. Alternatively, connect the GitHub repository to Cloudflare Pages or Netlify and set the same build command/output directory.
- The resulting host serves only static HTML, JavaScript, and CSS. Browser RAM holds each snapshot; Google Sheet remains the source of truth; no database, server process, or sync service is added.
- The Google Sheet is public, therefore dashboard data is necessarily public in this architecture. Do not commit a secret/API key to the repository.
