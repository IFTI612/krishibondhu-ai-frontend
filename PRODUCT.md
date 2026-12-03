# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

KrishiBondhu serves four roles. Farmers are the primary users; the other three work around their sales.

- **Farmers.** Smallholder farmers in Bangladesh. Many have limited reading ability and use low-cost Android phones
  outdoors, in Bangla, often on slow mobile data. Their jobs:
  - list produce;
  - check fair prices;
  - chat with buyers by text and voice notes, and answer offers;
  - follow orders and escrow payments;
  - check a crop disease from a photo;
  - see the weather;
  - build a KrishiScore credit profile.
- **Businesses.** Restaurants, shops, wholesalers and processors. They browse produce, negotiate with farmers in chat,
  order and pay into escrow, track delivery and read supply insights.
- **Bank officers.** They review farmers' loan applications with the KrishiScore report.
- **Administrators.** They manage users, orders, disputes (with the chat as evidence) and market intelligence.

## Product Purpose

Farmers sell directly to businesses and earn more. Success means a farmer gets a fair price without a middleman, is
paid safely, and builds a credit history that a bank can use.

## Positioning

Three mechanisms work together:

- every offer is checked against market prices, so a farmer can see when an offer is unfair;
- payment is held in escrow and released to the farmer only after the buyer confirms delivery;
- completed sales build the farmer's KrishiScore, a transparent credit signal for farmers who have no formal credit
  history, which a bank officer can use to approve small loans.

## Operating Context

- **Farmers:** one hand, bright daylight, small and dim screens. Bangla is their default language.
- **Businesses, bank officers and administrators:** desktops and laptops at work, mostly in English.

## Capabilities and Constraints

- The product is a web app: responsive, and designed phone first for farmers.
- It is a frontend prototype built with React, Vite and Tailwind CSS 4. There is no backend yet; all data is sample
  data stored in the browser.
- Crop-disease results and price forecasts are sample results, marked with the AI badge.
- The app is fully bilingual, English and Bangla, on every screen.
- Terminology: **KrishiScore** (the farmer's credit score), **escrow** (payment held until delivery is confirmed), the
  **AI badge** (marks AI features), and the **sample-data ribbon** (the prototype note shown across the app).

## Brand Commitments

- The name **KrishiBondhu** is fixed.
- The tagline is fixed word for word (`landing.t1`–`t3`) and is visible on the landing page's first screen:
  - English: "Grow Smarter. Sell Better. Earn More."
  - Bangla: "স্মার্টভাবে চাষ করুন। ভালো দামে বেচুন। বেশি আয় করুন।"
- These stay word for word: the four sourced facts and their sources line on the landing page (`landing.stats.*`), the
  AI badge on AI features, and the prototype and sample-data notes (`DemoRibbon`).
- The logo mark (`src/components/Logo.jsx`, an SVG) may be redrawn to fit a new identity.

## Evidence on Hand

- The sourced statistics on the landing page (`landing.stats.*` in `src/i18n/en.json` and `bn.json`), with their
  sources listed in the README.
- There are no real users, partners, testimonials, awards or traction, and no prices outside the app's sample data.
  None of these may be invented.

## Product Principles

1. Every task can be done with icons and voice, not only text.
2. Bangla is equal to English on every screen.
3. Prices and fees are shown before anyone commits.
4. Sample data is labelled honestly.
5. The app works on a cheap phone, in sunlight, on slow data.

## Accessibility & Inclusion

- WCAG 2.2 AA contrast.
- Touch targets of at least 44 × 44 px.
- Reduced motion is honoured.
- Labels for screen readers.
- Read-aloud for incoming messages, using the browser's own speech engine (`src/lib/speech.js`).
- Bangla body text is at least 16 px on phones, with a line-height of at least 1.6.
