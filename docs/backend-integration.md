# Backend integration guide

The frontend reads and writes data only through the `async` functions in `src/api/`. In the prototype, these functions
work on sample data stored in the browser (`src/api/mockStore.js`; see [Data layer](../README.md#data-layer)). Function
signatures are already backend-ready: only the bodies change from mock reads to `fetch()`.

## Integration steps

1. **`src/api/client.js`**: replace `delay` with a `request(path, options)` wrapper (base URL from `VITE_API_URL`,
   `Authorization` header, JSON errors). Remove `currentUser()`; the server derives the user from the token.
2. **Delete `src/api/mockStore.js` and `src/mocks/`** once every api file calls the server. Search for `mockStore` and `mocks` to confirm.
3. **Map each function to an endpoint** (the same path is noted at the top of every api file); see the
   [endpoint map](#endpoint-map).
4. **Move rules to the server**: the [order transitions](#orders-and-escrow), escrow handling, the 3% commission, stock
   changes, role checks on every endpoint (`ProtectedRoute` is only a UX guard), and the rule-based weather advice.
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

## Endpoint map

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

## Rules to enforce on the server

The prototype already enforces these rules in the browser; the server must enforce the same rules.

### Orders and escrow

- Placing an order with a payment holds the money in **escrow**; accepting a pre-paid order moves it straight to _paid_.
- Legal transitions only: requested -> accepted/rejected, accepted -> paid, paid -> shipped, shipped -> delivered,
  shipped/delivered -> confirmed. Anything else is ignored, so double clicks cannot duplicate timeline entries.
- Confirming delivery releases escrow to the farmer. A dispute can end with _refund buyer_ or _release to farmer_.
- Platform revenue is **3%** of GMV (orders that are not rejected or refunded).

### Messaging

- One conversation per farmer–business pair. Its topic follows the latest listing or order they talk about.
- Offers are whole numbers, on an active listing of that farmer, for no more than its stock. A new offer replaces the
  older pending one in the same chat.
- An accepted offer can be ordered **once**, only by that buyer, for that product and quantity, at the agreed price.
- Phone numbers are never part of a chat response. Admins read a chat only through its order (dispute evidence).

## How the prototype simulates messaging

- Conversations, messages, offers and read markers live in the same in-browser sample data as orders (`src/api/messages.js`).
  Photos and voice notes are data URLs under their own `kb-media-*` sessionStorage keys, so the main data stays small.
- New messages arrive by polling: the open chat every 2.5 s, the inbox every 5 s, the badge every 8 s. The backend
  replaces this with a WebSocket (step 10).
- Sample users are plain rules in `src/api/autoReply.js`, not AI: they read after 1.5 s, show "typing…" and answer at 4.5 s.
- Browser built-ins only: MediaRecorder (voice notes), speechSynthesis (read aloud), FileReader and Canvas (photos).
  The chat itself calls no external service. (Some browsers' own voices, such as Edge's natural voices, are online.)
