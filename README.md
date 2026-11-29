# KrishiBondhu AI (frontend prototype)

Grow Smarter. Sell Better. Earn More.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Progress
- Phase 1: scaffold, design system, layouts, Landing, Login, routing, i18n
- Phase 2: mocks, `src/api/*` layer, Farmer Dashboard, Disease Detection
- Phase 3: Weather, Market Prices (Recharts), Add Product, My Products
- Phase 4: Business Browse (filters + map), Product Detail, Checkout (mock payment + escrow), Orders
- Phase 5: Order Tracking (Leaflet), disputes, printable contract, farmer Orders
- Phase 6: Admin (Overview, Users, Orders, Disputes, Market Intelligence) and Business Insights
- Phases 3-7: see build plan. Full README (demo accounts, golden path, backend swap checklist) lands in Phase 7.

## Mock data
All api files share one in-memory database (`src/api/db.js`) persisted to `sessionStorage`
(survives a refresh, resets when the tab closes). Pages only call `src/api/*`, never `src/mocks/*`.

## Demo tip: disease detection
Results are deterministic. Use the sample buttons, or name a file with a hint such as
`tomato-late-blight.jpg`, `rice-blast.jpg`, `healthy.jpg`. `wilt.jpg` triggers the low-confidence "retake photo" state.
