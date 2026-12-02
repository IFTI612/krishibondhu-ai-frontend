# KrishiBondhu AI

**Grow Smarter. Sell Better. Earn More.**

An AI-powered agricultural marketplace for Bangladesh. Farmers list produce, businesses (wholesalers, supermarkets,
restaurants) buy it with escrow-protected payments, a **bank officer** can use each farmer's **KrishiScore** to decide on
small loans, and an administrator oversees everything.

> **Prototype.** This is the frontend only. AI (disease detection, price forecast, advice) and the backend are mocked with
> realistic sample data. The real FastAPI backend and ML models come in the next phase.

## Quick start

Requires Node 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build locally
```

### Scripts

| Script                              | What it does                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `npm run dev` / `build` / `preview` | Vite dev server, production build, local preview                                                 |
| `npm run check:i18n`                | English/Bangla key parity, keys used in code but missing, hardcoded JSX text                     |
| `npm run test:golden`               | API-level golden path (farmer -> business -> farmer -> business -> admin), disputes, mock AI     |
| `npm run test:ui`                   | The same golden path through the **real app** in a simulated browser (jsdom), all three roles    |
| `npm run test:pages`                | Visits every route as every role in English and Bangla; fails on error screens or console errors |
| `npm test`                          | All of the above                                                                                 |

### Deploy to Vercel

Import the repo in Vercel. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
`vercel.json` already rewrites every path to `/` so React Router deep links and refreshes work.

## Tech stack

Vite + React (JSX), React Router v6, Tailwind CSS v4 (`@tailwindcss/vite`), TanStack Query, Zustand, Recharts,
Leaflet + react-leaflet, react-i18next, lucide-react. No Redux, no CSS-in-JS, no extra UI framework.

## Demo accounts

Login has no password: tap a role card and you are signed in as the seeded user.

| Role          | Signs in as                                                | District | Notes                                                                                 |
| ------------- | ---------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------- |
| Farmer        | Abdul Karim (আব্দুল করিম)                                  | Rajshahi | Verified, trust 92. Has pending requests, a paid order to ship, a shipment in transit |
| Business      | GreenBasket Supermarkets                                   | Dhaka    | Verified, trust 95. Has a paid order, a delivered order and one disputed order        |
| Bank officer  | Tanvir Ahmed (তানভীর আহমেদ), fictional "Sabuj Krishi Bank" | Dhaka    | Reviews KrishiScores and decides on small-loan applications                           |
| Administrator | Nusrat Jahan (নুসরাত জাহান)                                | Dhaka    | Sees everything, resolves disputes, verifies users                                    |

Other seeded users (visible in Admin > Users): farmers Rahima Begum (Bogura) and Shahidul Islam (Jessore, unverified);
businesses Karwan Bazar Traders (Dhaka wholesaler) and Spice Garden Restaurants (Chattogram, unverified).

## Golden-path demo script (about 4 minutes)

State carries across role switches, no reload needed. Use the **Log out** button, then pick the next role on Login.

1. **Farmer: list a crop.** Sign in as Farmer. _Add product_ > crop **Potato**, 800 kg, ৳33/kg > _List product_.
   You land on _My Products_ with the new listing. (Tip: the form shows today's market price under the price field.)
2. **Business: find it and pay.** Log out, sign in as Business. The new potato listing is first in _Browse_ (try the
   map toggle and filters). Open it > _Place order_ > pick bKash > _Pay_ > _Confirm payment_. Watch the processing
   animation, then the success screen: _Payment held in escrow until delivery confirmed_.
3. **Farmer: accept and ship.** Log out, sign in as Farmer. _Orders_ > _Requests_ > **Accept**. Open the _Active_ tab >
   **Mark as shipped**.
4. **Business: track and confirm.** Log out, sign in as Business. _Orders_ > _Track order_. The truck drives along the
   route on the map. Press **Skip to arrival (demo)** (or wait ~10 s), then **Confirm delivery**. Try _Download contract_.
5. **Farmer: KrishiScore and a small loan.** Log out, sign in as Farmer. The dashboard shows the **KrishiScore** card; open
   _KrishiScore_. The score has gone up (about 780 -> 823) because of the order you just completed. Read the breakdown and the
   tips, then **Apply for a small loan**, tick the consent box and send it. It shows as _Under review_.
6. **Bank officer: decide.** Log out, sign in as Bank officer. _Loan applications_ lists the new application first. **Review**
   opens the full score report (breakdown and order summary). **Approve** (you can approve a smaller amount) or decline with a
   reason. _Farmer scores_ lists every farmer who agreed to share their score. Sign back in as Farmer to see _Approved_.
7. **Admin: oversee.** Log out, sign in as Administrator. _Overview_ shows the new order, GMV and 3% platform revenue.
   _Orders_ lists it as Confirmed. _Disputes_ shows the seeded dispute: open it, read both sides, refund or release.

### More things worth showing

- **Credit score is live.** Confirm another order, save a crop scan or get verified (Admin > Users) and the farmer's score
  moves. Rahima Begum (Bogura, Fair) and Shahidul Islam (Jessore, Building) show lower bands.
- **Disease Detection (AI).** Farmer > _Scan crop_. Use the sample buttons, or name a file `tomato-late-blight.jpg`,
  `rice-blast.jpg`, `healthy.jpg`. `wilt.jpg` triggers the **low-confidence "retake photo"** state. Results are
  deterministic (same file name + size gives the same result).
- **Market Prices (AI).** 30-day history, dashed 7-day AI forecast with confidence band, best-time-to-sell tip.
- **Language.** The EN / বাংলা toggle in the navbar switches everything, including disease advice and crop names.
- **Reset.** The footer ribbon has **Reset demo data** to start again from the seed data.

## KrishiScore: points that help a bank give small loans

A transparent, **rule-based** score from 0 to 1000, calculated from what a farmer actually did on the platform. It is not a
machine-learning model and it is a prototype, not an official credit rating. Every rule lives in `src/api/credit.js`.

| Category               | Max | How points are earned                                                                  |
| ---------------------- | --- | -------------------------------------------------------------------------------------- |
| Sales volume           | 250 | Confirmed sales, full marks at ৳3,00,000                                               |
| Delivery reliability   | 200 | Share of finished orders delivered successfully, scaled up to 5 finished orders        |
| Dispute record         | 150 | Starts full once an order is completed; -50 per open dispute, -75 per refunded dispute |
| Trusted buyers         | 100 | Different buyers who confirmed orders (20, 45, 65, 85, 100)                            |
| Verification and trust | 100 | Verified account (60) plus the trust score (up to 40)                                  |
| Listings and crop care | 100 | Active listings (10 each, up to 5) and crop-health scans (12.5 each, up to 4)          |
| Recent activity        | 100 | Orders in the last 30 days (25 each)                                                   |

| Band      | Points   | Indicative small-loan limit |
| --------- | -------- | --------------------------- |
| Building  | 0-399    | Not yet eligible            |
| Fair      | 400-549  | ৳15,000                     |
| Good      | 550-699  | ৳40,000                     |
| Very good | 700-849  | ৳75,000                     |
| Excellent | 850-1000 | ৳1,00,000                   |

- **Farmer** (`/farmer/credit`): gauge, band scale, a plain-language reason for every category, tips that name the categories with
  the most points still available, the indicative limit, a loan application (amount, purpose, repayment period, consent) and the
  status of past applications. A switch controls whether banks can see the score.
- **Bank officer** (`/bank`): application queue with stats, a full score report per applicant, approve (up to the amount
  requested) or decline with a reason, and a directory of farmers who chose to share their score (`/bank/farmers`).
- **Consent:** banks only see farmers who turned sharing on or applied for a loan. The farmer can switch it off again.
- **Fairness:** the rules use only marketplace behaviour (sales, deliveries, disputes, buyers, verification, activity). Nothing
  personal such as religion, gender or family. The bank always makes the final decision; the limit is an estimate.

## Folder overview

```
src/
  api/          Every data call. client.js (delay, current user, reset), db.js (shared in-memory database),
                auth / products / orders / disease / weather / prices / admin / credit (KrishiScore, loans, bank)
  mocks/        Seed data only; imported by src/api/db.js and nothing else
  store/        useAuthStore (fake session), useLangStore (language)
  i18n/         index.js, en.json, bn.json
  components/   Design system (Button, Card, Badge, StatCard, StatusStepper, ImageUpload, Navbar, Sidebar,
                BottomNav, EmptyState, Spinner, Toast, DemoRibbon, Modal, Drawer, Tabs, ...) + feature folders
                (business/, farmer/, disease/, tracking/, prices/, charts/, map/, weather/, admin/)
  layouts/      PublicLayout, FarmerLayout (bottom tabs on phones), BusinessLayout, AdminLayout, AppShell
  pages/        public/, farmer/, business/, admin/
  routes/       router.jsx, ProtectedRoute.jsx
  lib/          format (Bangla digits, dates, BDT), geo, contract, image, advice, crops, cn
  hooks/        useTrip (delivery vehicle simulation)
scripts/        check-i18n, golden-path, ui-golden, ui-pages, run
```

Rules the code follows: pages and components never import from `src/mocks/`; every visible string goes through
`t()`; files stay small; every list has a loading skeleton, an empty state and an error state.

## How the mock data works

All api functions read and write one shared object (`src/api/db.js`), so a farmer accepting an order is immediately
visible to the business and the admin. It is persisted to **`sessionStorage`**: a page refresh keeps your state,
closing the tab (or the _Reset demo data_ link) resets to the seed data. The fake login session lives in
`localStorage`. Pages never see this: they only call `async` functions that `await delay()` first.

Business rules in the mock (mirror these on the server):

- Placing an order with a payment holds the money in **escrow**; accepting a pre-paid order moves it straight to _paid_.
- Legal transitions only: requested -> accepted/rejected, accepted -> paid, paid -> shipped, shipped -> delivered,
  shipped/delivered -> confirmed. Anything else is ignored, so double clicks cannot duplicate timeline entries.
- Confirming delivery releases escrow to the farmer. A dispute can end with _refund buyer_ or _release to farmer_.
- Platform revenue is **3%** of GMV (orders that are not rejected or refunded).

## Phase 2 backend swap checklist

Function signatures are already backend-ready: only the bodies change from mock reads to `fetch()`.

1. **`src/api/client.js`**: replace `delay` with a `request(path, options)` wrapper (base URL from `VITE_API_URL`,
   `Authorization` header, JSON errors). Remove `currentUser()`; the server derives the user from the token.
2. **Delete `src/api/db.js` and `src/mocks/`** once every api file calls the server. Search for `db` and `mocks` to confirm.
3. **Map each function to an endpoint** (the same path is noted at the top of every api file):

   | Function                                                                | Endpoint                                                                                                                  |
   | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
   | `login(role)`                                                           | `POST /api/auth/login` (real credentials + JWT; keep role in the token)                                                   |
   | `getProducts`, `getProduct`, `getCropCatalog`                           | `GET /api/products`, `GET /api/products/:id`, `GET /api/crops`                                                            |
   | `addProduct`, `updateProduct`, `deleteProduct`, `getMyProducts`         | `POST/PATCH/DELETE /api/products`, `GET /api/farmers/me/products`                                                         |
   | `createOrder`, `getOrders`, `getOrder`                                  | `POST /api/orders`, `GET /api/orders?role=`, `GET /api/orders/:id`                                                        |
   | `updateOrderStatus`, `updateTracking`                                   | `PATCH /api/orders/:id/status`, `PATCH /api/orders/:id/tracking`                                                          |
   | `raiseDispute`, `getDisputes`, `resolveDispute`                         | `POST /api/orders/:id/dispute`, `GET /api/admin/disputes`, `PATCH /api/admin/disputes/:id/resolve`                        |
   | `detectDisease`, `getScanHistory`, `saveScan`                           | `POST /api/disease/detect` (multipart), `GET/POST /api/disease/history`                                                   |
   | `getWeather`, `getDistricts`                                            | `GET /api/weather?district=`, `GET /api/districts`                                                                        |
   | `getPrices`, `getForecast`                                              | `GET /api/prices?crop=`, `GET /api/prices/forecast?crop=` (ML service)                                                    |
   | `getCreditScore`, `setScoreSharing`                                     | `GET /api/credit/score?farmerId=`, `PATCH /api/credit/sharing`                                                            |
   | `getMyLoans`, `applyForLoan`                                            | `GET /api/loans`, `POST /api/loans`                                                                                       |
   | `getLoanApplications`, `decideLoan`, `getScoredFarmers`, `getBankStats` | `GET /api/bank/applications`, `PATCH /api/bank/applications/:id`, `GET /api/bank/farmers`, `GET /api/bank/stats`          |
   | `getAdminStats`, `getUsers`, `verifyUser`, `getMarketIntelligence`      | `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/verify`, `GET /api/admin/market-intelligence` |

4. **Move rules to the server**: the transition table above, escrow handling, the 3% commission, stock changes,
   role checks on every endpoint (`ProtectedRoute` is only a UX guard), and the rule-based weather advice.
5. **Disease and forecast**: `detectDisease(file)` keeps its shape (`confidence`, `lowConfidence`, `predictions`,
   `disease` with English and Bangla text). Return `lowConfidence: true` below 60%. Forecast points keep `{date, price, low, high}`.
6. **Images**: listings currently store a small data URL; switch to uploads to object storage and store the URL.
   The `image` field on a product already accepts a URL.
7. **Live tracking**: replace the `useTrip` simulation with polling or a websocket feeding `order.vehicle` / `order.progress`.
8. **Contract**: `lib/contract.js` builds printable HTML in the browser. A server-rendered PDF can replace it.
9. **Not persisted yet** (mock only): bulk requests (`Create bulk request` shows a confirmation), and the farmer's
   response to a dispute (no screen yet; the seeded dispute has one).
10. **KrishiScore on the server**: move `computeScore` and the band limits to the backend so the bank never trusts a number
    calculated in the browser. Store consent with a timestamp and an audit log of who viewed which score. Keep the rules
    explainable (the category breakdown is returned with every score). Check the final design with the partner bank and the
    relevant Bangladesh Bank / data-protection rules before any real lending decision. Add real bank accounts and roles.
11. **Cleanup**: remove the demo ribbon, the _Skip to arrival (demo)_ button, and the `resetDemo` helper.
    Replace the login role cards with a real login form and run the frontend `npm test` against a seeded test server.

## Known limitations

- Prototype stats on the landing page and all marketplace data are sample figures.
- Product photos are emoji tiles unless a farmer uploads a photo.
- Free text entered by users (for example a dispute description) is not translated. Seeded sample text is English.
- Price data exists for potato, tomato, rice, onion and brinjal only.
- KrishiScore rules, band limits and the bank ("Sabuj Krishi Bank") are illustrative. Loans are not disbursed and no repayment is tracked.
- Browser-level testing was done in jsdom; check the layout on a real 375px phone before the demo.
