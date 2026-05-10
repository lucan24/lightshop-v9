# Lightshop Backend Foundation

This document defines the backend work needed to replace browser-local demo state with production-ready services.

## Recommended Stack

- Node/Express can remain the first API layer because `server.js` already creates Stripe Checkout Sessions and verifies webhooks.
- Use Postgres for production. SQLite is fine only for a local prototype.
- Treat Stripe webhooks as the source of truth for paid orders.
- Keep card data inside Stripe Checkout or Stripe Elements only.

## Core Data Model

```sql
create table users (
  id uuid primary key,
  email text unique not null,
  password_hash text,
  display_name text not null,
  created_at timestamptz not null default now()
);

create table sellers (
  id uuid primary key,
  user_id uuid references users(id),
  handle text unique not null,
  store_name text not null,
  category text,
  bio text,
  verification_status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table follows (
  user_id uuid references users(id),
  seller_id uuid references sellers(id),
  created_at timestamptz not null default now(),
  primary key (user_id, seller_id)
);

create table products (
  id uuid primary key,
  seller_id uuid references sellers(id),
  sku text unique not null,
  name text not null,
  description text,
  amount_cents integer not null,
  currency text not null default 'usd',
  stock integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table streams (
  id uuid primary key,
  seller_id uuid references sellers(id),
  title text not null,
  status text not null default 'scheduled',
  starts_at timestamptz,
  ended_at timestamptz
);

create table inventory_holds (
  id uuid primary key,
  user_id uuid references users(id),
  product_id uuid references products(id),
  stream_id uuid references streams(id),
  quantity integer not null default 1,
  expires_at timestamptz not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table waitlists (
  user_id uuid references users(id),
  product_id uuid references products(id),
  stream_id uuid references streams(id),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id, stream_id)
);

create table orders (
  id uuid primary key,
  user_id uuid references users(id),
  seller_id uuid references sellers(id),
  stripe_session_id text unique not null,
  amount_total integer not null,
  currency text not null,
  status text not null,
  shipping jsonb,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key,
  order_id uuid references orders(id),
  product_id uuid references products(id),
  quantity integer not null,
  amount_cents integer not null
);

create table clips (
  id uuid primary key,
  user_id uuid references users(id),
  stream_id uuid references streams(id),
  product_id uuid references products(id),
  timestamp_seconds integer,
  note text,
  created_at timestamptz not null default now()
);

create table co_shop_rooms (
  id uuid primary key,
  stream_id uuid references streams(id),
  product_id uuid references products(id),
  room_code text unique not null,
  mode text not null,
  created_by uuid references users(id),
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table co_shop_room_members (
  room_id uuid references co_shop_rooms(id),
  user_id uuid references users(id),
  role text not null default 'guest',
  camera_enabled boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);
```

## API Surface

- `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /me`
- `GET /streams`, `GET /streams/:id`, `POST /streams`
- `GET /products`, `POST /products`, `PATCH /products/:id`
- `POST /follows/:sellerId`, `DELETE /follows/:sellerId`, `GET /me/follows`
- `POST /inventory-holds`, `DELETE /inventory-holds/:id`, `POST /waitlists`
- `POST /create-checkout-session`, `POST /webhook`
- `POST /clips`, `GET /me/clips`
- `POST /co-shop-rooms`, `GET /co-shop-rooms/:code`, `POST /co-shop-rooms/:code/join`

## Checkout Rules

- Resolve price from `products.sku` or `products.id` on the server.
- Never trust `amountCents` from the browser in production.
- Create or update `orders` only from verified Stripe webhooks.
- Use `stripe_session_id` as an idempotency key.
- Decrement stock after paid webhook succeeds, or reserve stock through `inventory_holds` before checkout.

## AI+ Service Design

Add `POST /ai/stream-assistant` with this input:

```json
{
  "streamId": "uuid",
  "productId": "uuid",
  "question": "Is this a good deal?",
  "viewerContext": {
    "budgetCents": 15000,
    "preferredCategories": ["Beauty", "Home"]
  }
}
```

The service should load:

- Product name, description, price, stock, and return policy.
- Seller verification, rating, fulfillment history, and dispute rate.
- Stream title, live chat excerpts, poll result, and current inventory pressure.
- User preferences, follows, clips, order history, and active holds.

The response should return structured data:

```json
{
  "summary": "Short shopper-facing answer.",
  "confidence": 0.87,
  "recommendation": "buy | wait | ask_seller",
  "reasons": ["Grounded reason 1", "Grounded reason 2"],
  "citations": ["products.amount_cents", "sellers.verification_status"]
}
```

## Event Handler Refactor Path

- Keep the current UI behavior while moving one surface at a time.
- Start with Watch and checkout because they are highest traffic and payment-adjacent.
- Replace repeated inline `onclick` strings with `data-action` attributes and one delegated listener per surface.
- Keep generated HTML escaped with the existing `escapeHtml`, `cmEscape`, and `wtEsc` helpers.
- After each surface is migrated, run `QA_CHECKLIST.md`.

