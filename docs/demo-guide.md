# Demo guide

KrishiBondhu runs entirely in the browser with sample data, so every role can be tried without an account.

- **Sign in:** open the [live demo](https://krishibondhu-ai-frontend.vercel.app/login) and tap a role card. No password
  is needed; the accounts are listed under [Demo accounts](../README.md#demo-accounts).
- **Switch roles:** state carries across role switches, no reload needed. Use the **Log out** button, then pick the next
  role on Login.
- **Start over:** the footer ribbon has **Reset demo data** to start again from the seed data. Closing the tab also
  resets it.

## Marketplace walkthrough (about 4 minutes)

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

## Messaging walkthrough (about 2 minutes)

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

## More to explore

- **Credit score is live.** Confirm another order, save a crop scan or get verified (Admin > Users) and the farmer's score
  moves. Rahima Begum (Bogura, Fair) and Shahidul Islam (Jessore, Building) show lower bands.
- **Disease Detection (AI).** Farmer > _Scan crop_. Use the sample buttons, or name a file `tomato-late-blight.jpg`,
  `rice-blast.jpg`, `healthy.jpg`. `wilt.jpg` triggers the **low-confidence "retake photo"** state. Results are
  deterministic (same file name + size gives the same result).
- **Market Prices (AI).** 30-day history, dashed 7-day AI forecast with confidence band, best-time-to-sell tip.
- **Language.** The EN / বাংলা toggle in the navbar switches everything, including disease advice and crop names.
