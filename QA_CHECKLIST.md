# Lightshop QA Checklist

Use this after frontend changes and before a public demo. Run from a local static server, not `file://`, so camera and routing behave like production.

## Setup

- [ ] Start the static site, for example `python3 -m http.server 8765`.
- [ ] Open `http://localhost:8765/lightshop.html` or the deployed equivalent.
- [ ] If testing checkout, start the API with `npm install && npm start` and configure `.env`.
- [ ] Use a fresh browser profile or clear site data when testing first-run auth and local storage.

## Watch

- [ ] Top nav `Watch` opens the Watch page and hides the mini player.
- [ ] Category chips filter the directory and keep a visible stream selected.
- [ ] Watch search finds creators, products, categories, and stream titles.
- [ ] Stream rows switch the hero player, product bar, chat, AI+, polls, trust, and inventory pressure.
- [ ] `Buy now` opens the checkout modal and `Continue to Stripe` attempts `/create-checkout-session`.
- [ ] `Ask a friend`, `Co-shop`, `Clip`, `Best deal?`, `Compare`, and `Trust check` all update the visible UI.
- [ ] Product sheet actions close or switch panels without navigating away unexpectedly.

## Following And Creator Pages

- [ ] Signed-out follow actions open sign-in.
- [ ] Signed-in follow actions toggle button state and persist after refresh.
- [ ] Following page lists followed creators.
- [ ] Clicking a creator name opens that creator page, not the livestream directly.
- [ ] Live creators show a livestream popup from the creator page.
- [ ] `Tune in live`, `AI+ stream help`, `Co-shop live`, `Follow`, and `Remind me` all respond.

## Lightning And Golden

- [ ] Lightning and Golden nav buttons render their round grids.
- [ ] Tile click opens the creator modal with matching product, price, host, and round label.
- [ ] Creator modal `Follow`, `Buy now`, `Book 1:1`, `Full screen`, and close controls work.
- [ ] `Camera room` requests browser camera permission on `http://localhost` or HTTPS.
- [ ] If camera permission is blocked, the room falls back to no-camera mode and stays usable.
- [ ] `No-camera`, `Copy invite`, and `Simulate friend` update the room state.

## Checkout

- [ ] Checkout page never asks for raw card number, expiry, or CVC.
- [ ] `Continue to Stripe` disables while the request is in flight.
- [ ] With API running, Stripe Checkout opens in the browser.
- [ ] With API stopped, the checkout modal shows a clear setup error and the button re-enables.
- [ ] Unknown products fail in production mode unless added to the server price book or catalog.

## Accessibility And Mobile

- [ ] Keyboard can open and close modals, including checkout and creator modal.
- [ ] Focus is visible on primary buttons, form fields, tabs, and close controls.
- [ ] iOS Safari and Android Chrome can browse Watch, open modals, and use no-camera co-shopping.
- [ ] Camera flow is tested on HTTPS or localhost only.

