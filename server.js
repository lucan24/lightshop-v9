/**
 * Lightshop — Stripe Checkout sketch (Node + Express)
 *
 * Flow:
 * 1) Browser POSTs /create-checkout-session with amount + optional metadata (product id, host id).
 * 2) Server returns { url } → front-end does location.href = url.
 * 3) User pays on Stripe-hosted Checkout.
 * 4) Stripe POSTs checkout.session.completed to /webhook → you save order + shipping (never store raw cards).
 *
 * Run:
 *   cp .env.example .env   # fill in keys
 *   npm install && npm start
 *
 * Test webhook locally:
 *   stripe listen --forward-to localhost:4242/webhook
 *
 * Front-end (separate static server, e.g. python -m http.server 8765):
 *   fetch('http://localhost:4242/create-checkout-session', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ sku: 'air-trainer-pro', amountCents: 12900, shippingCents: 599, productName: 'Air Trainer Pro', successPath: '/lightshop.html' }) })
 *     .then(r => r.json()).then(({ url }) => { if (url) window.location.href = url; });
 */
require("dotenv").config();
const express = require("express");
const Stripe = require("stripe");

if (!process.env.STRIPE_SECRET_KEY) {
  console.error("Missing STRIPE_SECRET_KEY in .env (copy from .env.example)");
  process.exit(1);
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const app = express();

const configuredOrigins = String(process.env.CORS_ORIGIN || process.env.PUBLIC_URL || "")
  .split(",")
  .map(function (s) { return s.trim().replace(/\/$/, ""); })
  .filter(Boolean);
const DEV_ORIGINS = ["http://localhost:8765", "http://127.0.0.1:8765", "http://localhost:3000", "http://127.0.0.1:3000"];
const PRICE_BOOK = {
  "air-trainer-pro": { amountCents: 12900, name: "Air Trainer Pro" },
  "glow-up-kit": { amountCents: 6999, name: "Glow Up Kit" },
  "vintage-fender": { amountCents: 42000, name: "Vintage Fender" },
  "vintage-fender-collection": { amountCents: 42000, name: "Vintage Fender Collection" },
  "linen-throw-bundle": { amountCents: 5200, name: "Linen Throw Bundle" },
  "magsafe-stand-pro": { amountCents: 2900, name: "MagSafe Stand Pro" },
  "artisan-kitchen-set": { amountCents: 4500, name: "Artisan Kitchen Set" },
  "limited-linocut": { amountCents: 6800, name: "Limited Linocut" },
  "home-gym-kit": { amountCents: 8900, name: "Home Gym Kit" },
  "stacking-ring-set": { amountCents: 7200, name: "Stacking Ring Set" },
  "ultralight-daypack": { amountCents: 5800, name: "Ultralight Daypack" },
  "eco-toy-set": { amountCents: 3500, name: "Eco Toy Set" },
  "coffee-bundle": { amountCents: 3800, name: "Coffee Bundle" },
  "monstera-trio": { amountCents: 4800, name: "Monstera Trio" },
  "calm-ritual-set": { amountCents: 3400, name: "Calm Ritual Set" },
  "signed-debut-novel": { amountCents: 2200, name: "Signed Debut Novel" },
  "organic-treat-vault": { amountCents: 3900, name: "Organic Treat Vault" },
  "carbon-steel-chef-knife": { amountCents: 9500, name: "Carbon Steel Chef Knife" },
  "rpg-starter-chest": { amountCents: 5900, name: "RPG Starter Chest" },
  "letterpress-notebook-trio": { amountCents: 2600, name: "Letterpress Notebook Trio" },
  "candle-trio": { amountCents: 4100, name: "Candle Trio" },
  "recovery-ritual-kit": { amountCents: 4400, name: "Recovery Ritual Kit" },
  "detailing-starter-pack": { amountCents: 3200, name: "Detailing Starter Pack" },
  "modular-desk-lamp-kit": { amountCents: 5400, name: "Modular Desk Lamp Kit" }
};

function allowedOrigin(origin) {
  if (!origin) return "";
  var clean = String(origin).replace(/\/$/, "");
  var allow = configuredOrigins.length ? configuredOrigins : DEV_ORIGINS;
  return allow.indexOf(clean) !== -1 ? clean : "";
}

function resolveCheckoutItem(body) {
  var sku = String(body.sku || body.productId || "").trim().toLowerCase();
  var parsedAmount = parseInt(body.amountCents, 10);
  var demoAmount = Number.isFinite(parsedAmount) ? Math.min(500000, Math.max(50, parsedAmount)) : 0;
  var allowClientPrices = process.env.ALLOW_CLIENT_PRICES === "true" || process.env.NODE_ENV !== "production";
  if (sku && PRICE_BOOK[sku]) {
    if (allowClientPrices && demoAmount) {
      return {
        sku: sku,
        amountCents: demoAmount,
        productName: String(body.productName || PRICE_BOOK[sku].name).slice(0, 120)
      };
    }
    return {
      sku: sku,
      amountCents: PRICE_BOOK[sku].amountCents,
      productName: PRICE_BOOK[sku].name
    };
  }

  if (!allowClientPrices) {
    var err = new Error("Unknown product id");
    err.statusCode = 400;
    throw err;
  }

  // Local demo fallback only. Production should always resolve prices from a DB/catalog.
  return {
    sku: sku || "demo-item",
    amountCents: demoAmount || 5000,
    productName: String(body.productName || "Live stream purchase").slice(0, 120)
  };
}

app.use(function (req, res, next) {
  var origin = allowedOrigin(req.headers.origin);
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  } else if (req.headers.origin) {
    return res.status(403).json({ error: "Origin not allowed" });
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// Webhook must see raw body for signature verification (register BEFORE express.json()).
app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  function (req, res) {
    var secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) {
      console.warn("STRIPE_WEBHOOK_SECRET not set — webhook verification skipped (dev only)");
      return res.status(500).send("Configure STRIPE_WEBHOOK_SECRET");
    }
    var sig = req.headers["stripe-signature"];
    var event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, secret);
    } catch (err) {
      console.error("Webhook signature:", err.message);
      return res.status(400).send("Bad signature");
    }

    if (event.type === "checkout.session.completed") {
      var session = event.data.object;
      console.log("Paid session:", session.id, "amount:", session.amount_total);
      // session.customer_details has email + shipping address when collect_shipping_address is enabled
      // TODO: insert into your DB: order rows, seller notification, etc.
    }

    res.json({ received: true });
  }
);

app.use(express.json());

app.post("/create-checkout-session", async function (req, res) {
  try {
    var body = req.body || {};
    var item = resolveCheckoutItem(body);
    var host = String(body.host || "").slice(0, 80);
    var shippingCents = Math.min(5000, Math.max(0, parseInt(body.shippingCents, 10) || 0));

    var requestOrigin = allowedOrigin(req.headers.origin);
    var base =
      (process.env.PUBLIC_URL && String(process.env.PUBLIC_URL).replace(/\/$/, "")) ||
      requestOrigin ||
      "http://localhost:8765";
    var successPath = String(body.successPath || "/lightshop.html");
    var cancelPath = String(body.cancelPath || "/lightshop.html");

    var session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: base.replace(/\/$/, "") + successPath + "?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: base.replace(/\/$/, "") + cancelPath,
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: item.amountCents,
            product_data: {
              name: item.productName,
              description: host ? "Host: " + host : undefined
            }
          },
          quantity: 1
        }
      ].concat(shippingCents > 0 ? [{
        price_data: {
          currency: "usd",
          unit_amount: shippingCents,
          product_data: {
            name: "Estimated shipping"
          }
        },
        quantity: 1
      }] : []),
      // Collect shipping in Stripe’s UI (recommended vs rolling your own address form for card data)
      shipping_address_collection: { allowed_countries: ["US", "CA", "GB"] },
      phone_number_collection: { enabled: true },
      metadata: {
        host: host,
        sku: item.sku,
        source: String(body.source || "lightshop-demo")
      }
    });

    res.json({ url: session.url, id: session.id });
  } catch (err) {
    console.error(err);
    res.status(err.statusCode || 500).json({ error: err.message || "Stripe error" });
  }
});

app.get("/health", function (_req, res) {
  res.json({ ok: true });
});

var PORT = parseInt(process.env.PORT || "4242", 10);
app.listen(PORT, function () {
  console.log("Stripe sketch listening on http://localhost:" + PORT);
  console.log("POST /create-checkout-session  |  POST /webhook (raw JSON)");
});
