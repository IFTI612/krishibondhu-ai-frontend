<div align="center">

# KrishiBondhu AI

**Grow Smarter. Sell Better. Earn More.**

An agricultural marketplace for Bangladesh that connects farmers directly with businesses and banks.

[![Live demo](https://img.shields.io/badge/demo-live-16a34a)](https://krishibondhu-ai-frontend.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Languages: English and Bangla](https://img.shields.io/badge/languages-English%20%7C%20Bangla-f59e0b)

[Live demo](https://krishibondhu-ai-frontend.vercel.app) · [Demo guide](docs/demo-guide.md) · [Backend integration guide](docs/backend-integration.md)

</div>

KrishiBondhu AI helps farmers in Bangladesh sell their produce directly to wholesalers, supermarkets and restaurants,
with payments held in escrow until delivery. Buyers and farmers negotiate in a chat that works with pictures, taps and
voice, so reading and typing are optional. Every completed sale builds the farmer's **KrishiScore**, a transparent
credit score that a partner bank can use to approve small loans, and administrators oversee the marketplace and resolve
disputes. Farmers also get crop-disease detection, price forecasts and weather advice; in this prototype, those AI
features return sample results.

> [!NOTE]
> **Prototype scope.** This repository contains the web frontend only. It has no server, no database, no backend or
> third-party API integrations, and no AI or machine-learning code; only map tiles and web fonts load from external
> services. Every AI result in the app is pre-written sample output, and all data is sample data stored in the browser
> (`src/api/mockStore.js`). The functions in `src/api/` form the frontend's data layer: when the backend is ready, their
> bodies become `fetch()` calls (see the [backend integration guide](docs/backend-integration.md)).

## Screenshots

![KrishiBondhu landing page with the headline Grow Smarter. Sell Better. Earn More.](docs/screenshots/landing.png)

|                                                          Price offer with a fair-price check                                                           |                                               Farmer home in Bangla                                                |                                        KrishiScore                                         |
| :----------------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------: |
| ![Chat with a buyer: a price offer of ৳28/kg flagged as far below the market price, with Accept, Counter and Decline](docs/screenshots/chat-offer.png) | ![Farmer home screen in Bangla with weather, earnings and the bottom tab bar](docs/screenshots/farmer-home-bn.png) | ![KrishiScore of 780 out of 1,000 in the Very good band](docs/screenshots/krishiscore.png) |

|                                        Business marketplace                                         |                                              Bank officer: loan review                                              |
| :-------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------: |
| ![Business marketplace with search, filters and produce listings](docs/screenshots/marketplace.png) | ![Bank officer reviewing a loan application with the farmer's KrishiScore report](docs/screenshots/bank-review.png) |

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

The landing page shows the first four facts with their sources.

## Features

### For farmers

- List crops with a photo, with today's market price shown under the price field
- Accept orders, mark them as shipped and get paid when the buyer confirms delivery
- **Disease detection:** photograph a crop and get a diagnosis with treatment advice in Bangla or English
- **Market prices:** 30-day price history, a 7-day forecast with a confidence band and a best-time-to-sell tip
- Weather for their district, with farming advice
- **KrishiScore** and small-loan applications

### For businesses

- Browse listings with filters or on a map
- Message farmers, make price offers and send bulk requests
- Pay into escrow; the payment is released to the farmer only after delivery is confirmed
- Track deliveries on a live map, confirm delivery and download the contract
- Business insights

### For bank officers

- A queue of loan applications with summary statistics
- A full KrishiScore report for each applicant
- Approve (up to the amount requested) or decline with a reason
- A directory of farmers who chose to share their score

### For administrators

- An overview of orders, gross merchandise value (GMV) and the 3% platform revenue
- User verification, order monitoring and market intelligence
- Dispute resolution (refund the buyer or release the payment to the farmer), with the buyer–farmer chat as evidence

### Across the app

- A complete English and Bangla interface, switched with the EN / বাংলা toggle, including Bangla numerals
- Mobile-first layouts, with a bottom tab bar for farmers on phones
- Loading, empty and error states on every list

## Accessible messaging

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

## KrishiScore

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

## Getting started

Requires Node.js 18 or later.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build locally
```

### Scripts

| Script                              | What it does                                                                                                                      |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev` / `build` / `preview` | Vite dev server, production build, local preview                                                                                  |
| `npm run check:i18n`                | Checks that English and Bangla have the same keys, that every key used in code exists and that no text is hardcoded               |
| `npm run test:golden`               | End-to-end checks of the data layer: orders and escrow, KrishiScore and loans, disputes, chat and price offers, sample AI results |
| `npm run test:ui`                   | Runs the main marketplace flow and a chat negotiation through the real app in a simulated browser (jsdom)                         |
| `npm run test:pages`                | Visits every route as every role in English and Bangla; fails on error screens or console errors                                  |
| `npm test`                          | All of the above                                                                                                                  |

### Demo accounts

Sign-in needs no password: tap a role card on the login page and you are signed in as that sample user.

| Role          | Signs in as                                                | District | Notes                                                                                 |
| ------------- | ---------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------- |
| Farmer        | Abdul Karim (আব্দুল করিম)                                  | Rajshahi | Verified, trust 92. Has pending requests, a paid order to ship, a shipment in transit |
| Business      | GreenBasket Supermarkets                                   | Dhaka    | Verified, trust 95. Has a paid order, a delivered order and one disputed order        |
| Bank officer  | Tanvir Ahmed (তানভীর আহমেদ), fictional "Sabuj Krishi Bank" | Dhaka    | Reviews KrishiScores and decides on small-loan applications                           |
| Administrator | Nusrat Jahan (নুসরাত জাহান)                                | Dhaka    | Sees everything, resolves disputes, verifies users                                    |

Other sample users (visible in Admin > Users): farmers Rahima Begum (Bogura) and Shahidul Islam (Jessore, unverified);
businesses Karwan Bazar Traders (Dhaka wholesaler) and Spice Garden Restaurants (Chattogram, unverified). These four
**answer chat messages on their own** a few seconds later (plain rules, see [Accessible messaging](#accessible-messaging)),
so one person can try both sides of a conversation. The four demo accounts never answer automatically.

### Quick tour

1. **Farmer:** list a crop, then open **Messages** and answer Karwan Bazar Traders' price offer.
2. **Business:** order the new listing and pay; the payment is held in escrow until delivery.
3. **Farmer:** accept the order and mark it as shipped.
4. **Business:** follow the truck on the map and confirm delivery; escrow is released to the farmer.
5. **Farmer, then bank officer:** the completed sale raises the farmer's KrishiScore; apply for a small loan, then approve
   it as the bank officer.
6. **Administrator:** see the new order and the platform revenue, and resolve the sample dispute with the chat as evidence.

Use **Log out** to switch roles; everything you do carries across roles in the same browser tab. The
[demo guide](docs/demo-guide.md) covers every step in detail, plus a messaging walkthrough.

## Tech stack

| Area                | Libraries                                          |
| ------------------- | -------------------------------------------------- |
| Framework and build | React 18, Vite 6                                   |
| Styling and icons   | Tailwind CSS 4 (`@tailwindcss/vite`), lucide-react |
| Routing and data    | React Router 6, TanStack Query 5, Zustand 5        |
| Charts and maps     | Recharts, Leaflet with react-leaflet               |
| Localization        | i18next with react-i18next (English and Bangla)    |
| Testing             | jsdom, esbuild                                     |

## Architecture

### Data layer

All api functions read and write one shared object (`src/api/mockStore.js`), so a farmer accepting an order is immediately
visible to the business and the admin. It is persisted to **`sessionStorage`**: a page refresh keeps your state,
closing the tab (or the _Reset demo data_ link) resets to the sample data. The sign-in session lives in
`localStorage`. Pages never see this: they only call `async` functions that `await delay()` first, so moving to a real
backend changes the function bodies, not the pages. The [backend integration guide](docs/backend-integration.md) maps
every function to its endpoint.

### Project structure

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

### Conventions

Pages and components never import from `src/mocks/`; every visible string goes through `t()`; files stay small; every
list has a loading skeleton, an empty state and an error state.

## Deployment

Import the repository in Vercel with the **Vite** framework preset (build command `npm run build`, output directory
`dist`). `vercel.json` already rewrites every path to `/`, so React Router deep links and page refreshes work.

## Known limitations

- All marketplace data (users, listings, orders, chats, prices, scores) is sample data. The facts on the landing page are
  real and sourced (see [Why it matters](#why-it-matters)).
- Product photos are emoji tiles unless a farmer uploads a photo.
- Free text entered by users (for example a dispute description) is not translated. Sample text is in English.
- Price data exists for potato, tomato, rice, onion and brinjal only.
- KrishiScore rules, band limits and the bank ("Sabuj Krishi Bank") are illustrative. Loans are not disbursed and no
  repayment is tracked.
- Voice notes need a microphone and a secure page (HTTPS or localhost); without them, the mic button is replaced by
  _Send_. 🔊 Listen uses the device's own voices and is hidden for a language the device has no voice for; on Android, a
  Bangla voice can be added in the text-to-speech settings.
- Sample users answer with scripted rules, not AI, and only to the latest message. Chat photos and voice notes live in
  sessionStorage; if it fills up (about 5 MB), new media is kept in memory only and is gone after a page refresh.
- Automated UI tests run in jsdom, which has no microphone or speech engine. The chat screens and voice notes were also
  checked in Microsoft Edge at phone (375 px) and desktop (1280 px) widths.

## Roadmap

- A FastAPI backend with real sign-in (JWT) and role checks on every endpoint
- Crop-disease detection and price-forecasting models served by a machine-learning service
- Real-time messaging over WebSocket, with photos and voice notes in object storage
- KrishiScore computed on the server, with consent records and an audit log, reviewed with a partner bank against
  Bangladesh Bank and data-protection rules
- Live delivery tracking and server-generated PDF contracts

## AI assistance

This project was built with the help of **Claude** (Anthropic), used through Claude Code to write and review the code,
the tests, the sample data (users, listings, orders and chats) and this documentation. Claude also drafted the pitch
deck and the demo video's script, and edited the demo video together from screen recordings of the prototype. The
video's narration is an AI-generated voice made with **Kokoro**, an open-source text-to-speech model (Apache 2.0); the
video labels it on screen. No other AI tool was used.

The app itself contains no AI yet. Disease results, price forecasts and the market prices behind the fair-price check
are pre-written sample data. KrishiScore (`src/api/credit.js`) and the sample users' chat replies
(`src/api/autoReply.js`) are plain rules.

## Acknowledgements

- **Data sources:** Bangladesh Bureau of Statistics (BBS), FAO, the Trading Corporation of Bangladesh (TCB), the
  Bangladesh Cold Storage Association and the Department of Agricultural Extension (DAE), as reported by The Business
  Standard, The Daily Star and The Financial Express (linked under [Why it matters](#why-it-matters)).
- **Maps:** map tiles © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- **Fonts:** Inter and Noto Sans Bengali (SIL Open Font License), served by Google Fonts.
- **Open-source libraries:** React, React Router, TanStack Query, Zustand, Recharts, i18next, react-i18next, Vite and
  Tailwind CSS (MIT); Leaflet (BSD-2-Clause); react-leaflet (Hippocratic License 2.1); lucide-react (ISC). Tests use
  jsdom and esbuild (MIT).
- **Browser APIs:** voice notes and read-aloud use the browser's built-in MediaRecorder and speechSynthesis.

## License

Released under the [MIT License](LICENSE). Third-party libraries keep their own licenses, listed under
[Acknowledgements](#acknowledgements).
