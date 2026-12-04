# KrishiBondhu AI: demo video (2:55)

The finished video is `KrishiBondhu-AI-demo.mp4` (1920 × 1080, 30 fps, 2 minutes 55.5 seconds). It comes with English
captions (`KrishiBondhu-AI-demo.srt`) and a thumbnail (`KrishiBondhu-AI-thumbnail.png`). It shows the pitch deck and the
live prototype. The narration is an AI-generated voice, and the label "Narration: AI-generated voice" is on screen for
the whole video.

| Time      | Part            | On screen                                             |
| --------- | --------------- | ----------------------------------------------------- |
| 0:00–0:28 | Introduction    | Deck slide 1 (cover), then slide 2 (the problem)      |
| 0:28–2:01 | How it works    | The live prototype on a phone-sized screen, 9 scenes  |
| 2:01–2:23 | Technology      | Deck slide 6 (architecture)                           |
| 2:23–2:42 | SDG Target 2.3  | Deck slide 7, left side                               |
| 2:42–2:56 | What comes next | Deck slide 7, right side, ending on the prototype link |

## Narration

### 0:00–0:28 · Introduction

> Hi, we're Error 404, and this is KrishiBondhu AI.
> In October 2025, the wholesale price of potatoes in northern Bangladesh fell to about eight taka a kilo: half of what
> it cost to grow them. And only seventeen percent of smallholder farmers can get a bank loan.
> The causes are simple: farmers lack fair price information, a safe way to sell to buyers they don't know, and a sales
> record a bank can trust.

### 0:28–2:01 · How it works

| Starts | Scene (signed in as)                                   | Narration                                                                                                                                                                                                                  |
| ------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:28   | Farmer home, switched to Bangla (Farmer)               | This is our working prototype, running on sample data in the browser. Farmers use it in Bangla, with pictures, taps and voice.                                                                                             |
| 0:37   | Karwan Bazar Traders: ৳28 offer, counters at ৳32 and ৳31, deal at ৳31 (Farmer) | Buyers negotiate in chat, and every offer is checked against today's market price and a seven-day forecast. This one is far below market, so the farmer sends a counter-offer, and can have any message read aloud. The buyer meets them partway, and the deal is agreed. |
| 0:57   | Spice Garden asks for a bKash number (Farmer)          | If anyone asks for an advance or a bKash number, the app shows a scam warning.                                                                                                                                           |
| 1:03   | 800 kg of potatoes, paid by bKash into escrow (Business buyer) | When a business orders, it pays into escrow. The money is held until the delivery is confirmed.                                                                                                                        |
| 1:15   | Accept the GreenBasket order, mark it shipped (Farmer) | The farmer accepts the order and ships it.                                                                                                                                                                                 |
| 1:20   | Truck on the map, Skip to arrival, Confirm delivery (Business buyer) | The buyer follows the truck on the map and confirms delivery, which releases the payment to the farmer.                                                                                                            |
| 1:28   | KrishiScore 842, Apply for a small loan (Farmer)       | Each delivered sale raises the farmer's KrishiScore: a transparent score from zero to a thousand, built from seven rules such as sales and delivery record. The farmer can share it and apply for a small loan.            |
| 1:43   | Review the application, Approve (Bank officer)         | A bank officer reviews the full score report and approves the loan.                                                                                                                                                        |
| 1:50   | Scan crop: tomato late blight, then Market prices (Farmer) | Farmers also get crop-disease checks from a photo, and price forecasts. In this prototype, these AI features return sample results.                                                                                    |

### 2:01–2:23 · Technology

> Under the hood: React, Vite and Tailwind, in English and Bangla, deployed on Vercel. All data flows through one API
> layer, so our planned FastAPI backend, PostgreSQL, payments and ML models can plug in without rewriting pages. The
> fair-price, escrow, scoring and scam rules are our own logic.

### 2:23–2:42 · SDG Target 2.3

> KrishiBondhu supports SDG Target 2.3: doubling the incomes of small-scale food producers, through access to markets
> and financial services. We will measure the price farmers get against the local farm-gate price, how fast they are
> paid, and how many get loans.

### 2:42–2:56 · What comes next

> Next, we build the backend with real escrow payments, pilot from Bogura and Rajshahi to buyers in Dhaka, and add a
> lending partner. Try KrishiBondhu today, at the link on screen.

## How it was made

- **Screen recordings:** the live prototype at <https://krishibondhu-ai-frontend.vercel.app>, recorded on a
  390 × 844 phone-sized screen. Everything runs in one browser tab, where the sample data lives. An amber ring marks each
  tap. Waiting time is sped up: the buyer's typing and the payment spinner. Nothing in the app was changed for the
  video.
- **Voice:** Kokoro, an open-source text-to-speech model (Apache 2.0), voice `af_heart`, run offline on our computer.
- **Slides:** the pitch deck, rendered at 1920 × 1080.
- **Editing:** ffmpeg.

## YouTube upload

- **Visibility:** Unlisted (or Public).
- **Title:** `KrishiBondhu AI: a Bangla-first marketplace for farmers in Bangladesh`
- **Description:**

  ```text
  KrishiBondhu AI helps smallholder farmers in Bangladesh sell directly to businesses, get paid through escrow, and
  build a KrishiScore credit record from their delivered sales.

  Live prototype: https://krishibondhu-ai-frontend.vercel.app
  Code: https://github.com/IFTI612/krishibondhu-ai-frontend

  This is a frontend prototype. All data is sample data stored in the browser, and the AI features (crop-disease
  detection and price forecasts) return sample results. Some waiting time in the screen recordings is sped up.

  Narration: AI-generated voice (Kokoro, open-source text-to-speech).
  ```

- **Captions:** _Subtitles_ > _Add language_ > English > _Upload file_ > _With timing_ > `KrishiBondhu-AI-demo.srt`.
- **Thumbnail:** `KrishiBondhu-AI-thumbnail.png`. YouTube allows custom thumbnails only after the channel is verified
  by phone; otherwise pick one of the suggested frames.

## Recording your own narration instead

Keep the timeline above, read each part in a quiet room with the microphone close, and lay the recording over the
video in Clipchamp in place of the AI voice. The "Narration: AI-generated voice" label is part of the picture, so a
version without it has to be rebuilt from the recordings; keep the label as long as any AI voice remains.
