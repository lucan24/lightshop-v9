# Lightshop Investor Demo Kit

Use this to keep investor meetings tight, honest, and resilient. The goal is to show the product vision clearly while framing the current build as a prototype with a credible backend roadmap.

## 3-5 Minute Live Demo

### 0:00 - 0:30 Problem

Online shopping is still mostly static: shoppers scroll, guess, and buy alone. Live shopping has energy, but most versions lack trust, product context, and social decision-making.

### 0:30 - 1:00 Solution

Lightshop turns shopping into a live, social, AI-assisted experience. A shopper can watch sellers, ask AI+ for deal context, invite a friend into a co-shopping room, and buy from the live moment.

### 1:00 - 2:15 Watch Flow

1. Open `Watch`.
2. Pick a stream.
3. Show the compact product bar, live chat, trust signals, inventory pressure, and AI+ panel.
4. Click `Best deal?`, `Compare`, and `Trust check`.
5. Click `Ask a friend` or `Co-shop` to show the collaborative buying moment.

Narration: "The shopper is not alone. AI+ summarizes the stream, checks trust, compares alternatives, and helps them decide while the seller is live."

### 2:15 - 3:15 Rounds

1. Open `Lightning`.
2. Open a creator tile.
3. Show the modal, product, live chat, AI+ buttons, no-camera co-shopping room, invite, and simulated friend.
4. Open `Golden` if time allows and mention the timed discount mechanic.

Narration: "Lightning and Golden create urgency and discovery. Instead of endless listings, shoppers get timed live rooms with real product context."

### 3:15 - 4:15 Creator Trust

1. Follow a creator.
2. Open `Following`.
3. Click the creator name.
4. Show the creator page and live popup.

Narration: "The creator page becomes the trust layer: profile, schedule, analytics, live popup, follow state, and seller context."

### 4:15 - 5:00 Checkout And Roadmap

1. Click `Buy now`.
2. Show the checkout modal.
3. Explain that raw card fields are not collected by Lightshop.
4. If Stripe API is running, continue to Stripe Checkout. If not, use the screenshot/video backup.

Narration: "This prototype now points at Stripe-hosted checkout. The next backend milestone is persistent accounts, products, inventory holds, orders, and webhooks."

## Backup Demo Video Shot List

Record a 2-minute backup screen capture before any investor call.

1. Home to Watch navigation.
2. Watch stream selection and AI+ answers.
3. Co-shopping room no-camera flow with invite and simulated friend.
4. Lightning tile to creator modal.
5. Following creator page with live popup.
6. Checkout modal showing `Continue to Stripe`.
7. End on the backend roadmap slide or `BACKEND_FOUNDATION.md`.

Keep the video in the repo or a reliable local folder and have it open before the meeting starts.

## Prototype Vs Next

### Prototype Today

- Interactive Watch feed, categories, search, stream switching, chat simulation, AI+ demo answers, trust badges, polls, inventory pressure, clips, co-shopping, creator pages, Lightning, Golden, Following, seller dashboard, and Stripe checkout handoff.
- Local browser state for accounts, follows, preferences, clips, and seller data.
- Demo/simulated realtime behavior for live streams, viewers, inventory, polls, AI+ intelligence, analytics, and friend co-shopping.

### Backend MVP Next

- Real auth and server sessions.
- Seller/product catalog in a database.
- Stripe Checkout Sessions wired to persisted orders.
- Stripe webhook idempotency and fulfillment records.
- Server-backed follows, inventory holds, waitlists, clips, and co-shopping rooms.
- AI+ endpoint grounded in catalog, seller policies, inventory, chat transcript, and order/shipping data.

## Meeting Safety Checklist

- [ ] Run `QA_CHECKLIST.md`.
- [ ] Open the site from `http://localhost`, not `file://`.
- [ ] Start the Stripe API only if test keys are configured.
- [ ] Have the backup video open.
- [ ] Use no-camera co-shopping if browser camera permissions are uncertain.
- [ ] Keep a clean browser tab on `Watch` ready as the reset point.
- [ ] Say "prototype" when describing simulated parts and "backend MVP" when describing the next build.

