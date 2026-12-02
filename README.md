# KrishiBondhu AI

**Grow Smarter. Sell Better. Earn More.**

An AI-powered agricultural marketplace for Bangladesh. Farmers list produce, businesses (wholesalers, supermarkets,
restaurants) buy it with escrow-protected payments and bargain with farmers in a **chat built for farmers who read little**
(one-tap replies, voice notes, read-aloud, a fair-price check), a **bank officer** can use each farmer's **KrishiScore** to
decide on small loans, and an administrator oversees everything.

> **Prototype.** This is the frontend only. AI (disease detection, price forecast, advice) and the backend are mocked with
> realistic sample data. The real FastAPI backend and ML models come in the next phase.

**Round 1 rules (§3.2, §5.3).** This repository holds only the Round 1 frontend prototype and its documentation. It has
no server, no database, no backend or third-party API integrations and no AI or machine-learning code; only map tiles and
web fonts load from outside. Every "AI" result in the app is pre-written sample output, and all data is sample data kept
in the browser (`src/api/mockStore.js`). The files in
`src/api/` are the frontend's data layer: in Round 3 their bodies become `fetch()` calls to the backend built from
December 11.

## Why it matters

KrishiBondhu works toward **UN SDG Target 2.3**: double the incomes of small-scale food producers through access to
markets and financial services (indicator 2.3.2, average income of small-scale food producers).

| Fact                                                                                                                                 | Source                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 45.33% of employed people in Bangladesh work in agriculture                                                                          | BBS Labour Force Survey 2022 ([The Business Standard, 29 Mar 2023](https://www.tbsnews.net/economy/unemployment-drops-36-increased-womens-participation-607726))                                                              |
| 1.68 crore (16.8 million) farm households                                                                                            | BBS Agriculture Census 2019, final results ([The Daily Star, 27 Dec 2022](https://www.thedailystar.net/business/economy/news/bbs-unveils-results-agriculture-census-last-3206691))                                            |
| 85% of farmers sought credit, but only 17% of smallholders have access to bank loans                                                 | FAO Missing Middle Initiative survey, 788 households in 16 districts ([The Financial Express, 1 May 2019](https://today.thefinancialexpress.com.bd/print/only-17pc-smallholder-farmers-have-access-to-bank-loans-1556648893)) |
| Potatoes sold for Tk 25–30/kg in Dhaka markets while cold stores sold them for Tk 14–15/kg (July 2025)                               | TCB data and the Bangladesh Cold Storage Association ([The Daily Star, 15 Jul 2025](https://www.thedailystar.net/business/news/potato-prices-rise-bringing-slight-relief-farmers-3940501))                                    |
| In October 2025 wholesale potato prices fell to Tk 8/kg, about half the Tk 14.5–16/kg cost of growing them                           | DAE estimate for the northern districts ([The Daily Star, 15 Oct 2025](https://www.thedailystar.net/business/news/potato-farmers-left-lurch-prices-crash-4011241))                                                            |
| 89.6% of people aged 5 and over use a mobile phone; 99% of households have access to one and 75.1% to a smartphone (April–June 2026) | BBS ICT Access and Use Survey 2025-26 ([The Daily Star, 20 Sep 2026](https://thedailystar.net/news/technology/news/mobile-phone-use-reaches-896-bangladesh-bbs-4278021))                                                      |

The landing page shows the first four, with their sources.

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
| `npm run test:golden`               | API-level golden path, KrishiScore and loans, disputes, chat and price offers, mock AI           |
| `npm run test:ui`                   | The golden path and a chat negotiation through the **real app** in a simulated browser (jsdom)   |
| `npm run test:pages`                | Visits every route as every role in English and Bangla; fails on error screens or console errors |
| `npm test`                          | All of the above                                                                                 |

### Deploy to Vercel

Import the repo in Vercel. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
`vercel.json` already rewrites every path to `/` so React Router deep links and refreshes work.

## Tech stack

Vite + React (JSX), React Router v6, Tailwind CSS v4 (`@tailwindcss/vite`), TanStack Query, Zustand, Recharts,
Leaflet + react-leaflet, react-i18next, lucide-react. No Redux, no CSS-in-JS, no extra UI framework.

## AI and outside tools (rulebook §7.2)

- **AI used to build this:** Claude (Anthropic), through Claude Code, helped write and review the code, the tests, the
  sample data (users, listings, orders, chats) and this documentation. No other AI tool was used.
- **AI inside the app:** none yet. Disease results, price forecasts and the market prices behind the fair-price check
  are pre-written sample data. KrishiScore (`src/api/credit.js`) and the sample users' chat replies
  (`src/api/autoReply.js`) are plain rules.
- **Outside services the app loads:** Google Fonts (Inter and Noto Sans Bengali, SIL Open Font License) and
  OpenStreetMap map tiles (© OpenStreetMap contributors). Voice notes and read-aloud use the browser's own MediaRecorder
  and speechSynthesis.
- **Open-source libraries:** React, React Router, TanStack Query, Zustand, Recharts, i18next, react-i18next, Vite,
  Tailwind CSS (all MIT), Leaflet (BSD-2-Clause), react-leaflet (Hippocratic License 2.1), lucide-react (ISC). Tests use
  jsdom and esbuild (MIT).
- **Numbers:** every figure in [Why it matters](#why-it-matters) links to its source; the landing page names the same sources.

## Demo accounts

Login has no password: tap a role card and you are signed in as the seeded user.

| Role          | Signs in as                                                | District | Notes                                                                                 |
| ------------- | ---------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------- |
| Farmer        | Abdul Karim (আব্দুল করিম)                                  | Rajshahi | Verified, trust 92. Has pending requests, a paid order to ship, a shipment in transit |
| Business      | GreenBasket Supermarkets                                   | Dhaka    | Verified, trust 95. Has a paid order, a delivered order and one disputed order        |
| Bank officer  | Tanvir Ahmed (তানভীর আহমেদ), fictional "Sabuj Krishi Bank" | Dhaka    | Reviews KrishiScores and decides on small-loan applications                           |
| Administrator | Nusrat Jahan (নুসরাত জাহান)                                | Dhaka    | Sees everything, resolves disputes, verifies users                                    |

Other seeded users (visible in Admin > Users): farmers Rahima Begum (Bogura) and Shahidul Islam (Jessore, unverified);
businesses Karwan Bazar Traders (Dhaka wholesaler) and Spice Garden Restaurants (Chattogram, unverified). These four
**answer chat messages on their own** a few seconds later (plain rules, see [Messaging](#messaging-a-chat-for-farmers-who-read-little)),
so one person can demo both sides of a conversation. The four demo logins never answer automatically.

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

## Messaging: a chat for farmers who read little

Buyers and farmers talk inside the app, the way they already use IMO or WhatsApp, but the price, the deal and the payment
stay protected by escrow. Every step works with pictures, taps and voice; reading and typing are optional.

- **One-tap replies.** Chips with a picture and the exact sentence that will be sent (⚖️ "I have 2,000 kg ready."). The
  likely answers to the last message come first.
- **Each side reads its own language.** One-tap messages, offers and order updates are stored as keys, so the farmer reads
  Bangla and the Dhaka buyer reads English. Typed text stays as written.
- **🔊 Listen** beside every incoming message reads it aloud with the phone's own voice, in Bangla or English
  ("৳32/kg" is read as "32 taka per kilo").
- **🎤 Voice notes.** Tap the mic, speak (up to 60 s), tap send.
- **Price offers without typing.** − / + buttons for price and quantity, 100 / 500 / 1,000 / All kg presets, and the total in taka.
- **Fair-price check.** Every offer is compared with today's market price and the 7-day AI forecast, for example
  "9% less than today's market price (৳32/kg)" or "may rise to ৳35/kg within 7 days".
- **Scam warning.** A phone number (Bangla digits too) or words like bKash, Nagad, advance, বিকাশ, অগ্রিম show a red warning:
  take payment only through KrishiBondhu escrow.
- **Order updates in the chat.** Requested, accepted, paid, shipped, delivered and disputed appear as lines in the
  conversation, so the whole deal is in one place.
- **Familiar signals.** ✓ sent, ✓✓ seen, "typing…", an unread badge on _Messages_ (its own tab in the farmer's bottom bar)
  and an alert on the farmer dashboard.

### Messaging demo (about 2 minutes)

1. **Farmer inbox.** Sign in as Farmer (switch to বাংলা to see what a farmer sees). _Messages_ shows **6** unread from three buyers.
2. **Bargain.** Open **Karwan Bazar Traders**: their offer of ৳28/kg for 1,500 kg potatoes is marked _Far below market
   price_. Tap **Counter**, set ৳32, send. They read it (✓✓ turns blue), type, and meet you halfway at ৳30. Counter
   at ৳31: they accept and place the order on their own, paid into escrow. The order update appears in the chat and the
   order waits under _Orders_.
3. **Scam warning.** Open **Spice Garden Restaurants**: they ask for a bKash number, and a red warning appears under the message.
4. **Listen and reply.** Tap 🔊 to hear a message. Tap a one-tap reply, or the mic to send a voice note.
5. **Business side.** Log out, sign in as Business, open **Rahima Begum's potatoes (৳30/kg)** and tap **Make a price offer**
   (or **Message farmer**). Sample farmers accept within 5% of their price (৳29), meet halfway down to 15% below (৳27 gets a
   counter at ৳29) and decline lower offers (৳24). After an accept, **Place order at ৳X/kg** opens checkout at the agreed
   price, with the listed price struck through.
6. **Admin evidence.** Sign in as Administrator > _Disputes_ > the damp-paddy dispute. The buyer–farmer chat (photos,
   messages, order updates) is shown read-only as evidence. Admins cannot write in chats.

The demo logins never answer on their own. To play both sides with them, send a message as Business, then log out and
sign in as Farmer to see the badge and reply.

### How it works without a backend

- Conversations, messages, offers and read markers live in the same in-browser sample data as orders (`src/api/messages.js`).
  Photos and voice notes are data URLs under their own `kb-media-*` sessionStorage keys, so the main data stays small.
- New messages arrive by polling: the open chat every 2.5 s, the inbox every 5 s, the badge every 8 s. Phase 2 replaces
  this with a WebSocket.
- Sample users are plain rules in `src/api/autoReply.js`, not AI: they read after 1.5 s, show "typing…" and answer at 4.5 s.
- Browser built-ins only: MediaRecorder (voice notes), speechSynthesis (read aloud), FileReader and Canvas (photos).
  The app itself calls no external service. (Some browsers' own voices, such as Edge's natural voices, are online.)

Rules in the mock (mirror these on the server):

- One conversation per farmer–business pair. Its topic follows the latest listing or order they talk about.
- Offers are whole numbers, on an active listing of that farmer, for no more than its stock. A new offer replaces the
  older pending one in the same chat.
- An accepted offer can be ordered **once**, only by that buyer, for that product and quantity, at the agreed price.
- Phone numbers are never part of a chat response. Admins read a chat only through its order (dispute evidence).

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
  api/          Every data call. client.js (delay, current user, reset), mockStore.js (sample data kept in the browser),
                auth / products / orders / disease / weather / prices / admin / credit (KrishiScore, loans, bank),
                messages (chats, offers). chatStore, orderCore and autoReply are mock internals behind them
  mocks/        Seed data only; imported only by files in src/api/
  store/        useAuthStore (fake session), useLangStore (language)
  i18n/         index.js, en.json, bn.json
  components/   Design system (Button, Card, Badge, StatCard, StatusStepper, Stepper, ImageUpload, Navbar, Sidebar,
                BottomNav, NavBadge, EmptyState, Spinner, Toast, DemoRibbon, Modal, Drawer, Tabs, ...) + feature folders
                (business/, farmer/, chat/, credit/, disease/, tracking/, prices/, charts/, map/, weather/, admin/)
  layouts/      PublicLayout, FarmerLayout (bottom tabs on phones), BusinessLayout, BankLayout, AdminLayout, AppShell
  pages/        public/, farmer/, business/, bank/, admin/, messages/ (shared by farmers and businesses)
  routes/       router.jsx, ProtectedRoute.jsx
  lib/          format (Bangla digits, dates, BDT), geo, contract, image, advice, crops, credit, cn,
                chat (one-tap replies, scam and fair-price checks), speech (read aloud)
  hooks/        useTrip (delivery vehicle simulation), useRecorder (voice notes), useVoice, useUnreadCount, useChatRefresh
scripts/        check-i18n, golden-path, ui-golden, ui-pages, run
```

Rules the code follows: pages and components never import from `src/mocks/`; every visible string goes through
`t()`; files stay small; every list has a loading skeleton, an empty state and an error state.

## How the mock data works

All api functions read and write one shared object (`src/api/mockStore.js`), so a farmer accepting an order is immediately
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
2. **Delete `src/api/mockStore.js` and `src/mocks/`** once every api file calls the server. Search for `mockStore` and `mocks` to confirm.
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
   | `getPrices`, `getForecast`, `getMarketSnapshot`                         | `GET /api/prices?crop=`, `GET /api/prices/forecast?crop=` (ML service), `GET /api/prices/snapshot?crop=`                  |
   | `getConversations`, `getConversation`, `startConversation`              | `GET /api/conversations`, `GET /api/conversations/:id`, `POST /api/conversations`                                         |
   | `sendMessage`, `markRead`, `getUnreadCount`                             | `POST /api/conversations/:id/messages`, `POST /api/conversations/:id/read`, `GET /api/messages/unread-count`              |
   | `respondToOffer`, `getOffer`, `getOrderConversation`                    | `POST /api/messages/:id/respond`, `GET /api/offers/:id`, `GET /api/orders/:id/conversation`                               |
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
9. **Not persisted yet** (mock only): the farmer's formal response to a dispute (no screen yet; the seeded dispute has
   one). Farmers can already answer in the chat, which the admin sees as evidence. Bulk requests are saved as request
   cards in the chat.
10. **Messaging**: push new messages over a WebSocket instead of polling (the `refetchInterval`s of 2.5 s, 5 s and 8 s),
    and upload photos and voice notes to object storage (`media` then holds a URL instead of a data URL). Delete
    `src/api/autoReply.js`: real people answer. On the server, post order updates into the chat from the order
    transitions, enforce the offer rules (agreed price, stock, ordered once), never return phone numbers, run the scam
    check (`isRisky` in `lib/chat.js`) on every message, keep flagged chats for moderation, and log every admin read.
11. **KrishiScore on the server**: move `computeScore` and the band limits to the backend so the bank never trusts a number
    calculated in the browser. Store consent with a timestamp and an audit log of who viewed which score. Keep the rules
    explainable (the category breakdown is returned with every score). Check the final design with the partner bank and the
    relevant Bangladesh Bank / data-protection rules before any real lending decision. Add real bank accounts and roles.
12. **Cleanup**: remove the demo ribbon, the _Skip to arrival (demo)_ button, and the `resetDemo` helper.
    Replace the login role cards with a real login form and run the frontend `npm test` against a seeded test server.

## Known limitations

- All marketplace data (users, listings, orders, chats, prices, scores) is sample data. The facts on the landing page are
  real and sourced (see [Why it matters](#why-it-matters)).
- Product photos are emoji tiles unless a farmer uploads a photo.
- Free text entered by users (for example a dispute description) is not translated. Seeded sample text is English.
- Price data exists for potato, tomato, rice, onion and brinjal only.
- KrishiScore rules, band limits and the bank ("Sabuj Krishi Bank") are illustrative. Loans are not disbursed and no repayment is tracked.
- Chat: voice notes need a microphone and a secure page (HTTPS or localhost); without them the mic button is replaced by
  _Send_. 🔊 Listen uses the browser's own voices and is hidden for a language the device has no voice for. Check the
  demo phone; on Android a Bangla voice can be added in the text-to-speech settings.
- Sample users answer with scripted rules, not AI, and only to the latest message. Chat photos and voice notes live in
  sessionStorage; if it fills up (about 5 MB), new media is kept in memory only and is gone after a page refresh.
- Automated UI tests run in jsdom (no real microphone or speech). The chat screens were also checked in headless Edge at
  375 px and 1280 px. Check the layout, voice notes and read-aloud on the real demo phone.

## License

[MIT](LICENSE). The libraries listed under [AI and outside tools](#ai-and-outside-tools-rulebook-72) keep their own licenses.
