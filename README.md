# IndiaMart E-Commerce Web App (Next.js App Router)

A full-stack e-commerce storefront and admin control center built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB/Mongoose, Auth.js (Credentials + Google), Zustand, React Hook Form, and Zod.

---

## Features

### Storefront (User Side)
- **Catalog & Discovery:** Home showcase (featured & new arrivals), paginated product listing with search, sort, category/subcategory, brand, and price range filters, plus nested category routes (`/categories/electronics`, `/categories/electronics/mobile`).
- **Product Details:** Variant selector, stock indicator, quantity controls, Add to Cart, Wishlist toggle, related products, and verified-buyer reviews.
- **Guest & Synced Cart:** Persistent guest cart in `localStorage` via Zustand; automatic merge-sync with MongoDB on login and live DB persistence while signed in.
- **Wishlist:** Save/remove favorite products with local persistence and DB sync when logged in.
- **Cash on Delivery Checkout:** Server-verified stock checks and total calculations (`React Hook Form` + `Zod`), order success screen, order tracking timeline, self-service cancellation (`PENDING` / `CONFIRMED`), and 7-day return requests (`DELIVERED`).
- **Verified Reviews:** Only customers with a `DELIVERED` order for a product can submit, edit, or delete a review; product rating and review count recalculate automatically.

### Admin Panel (`/admin`)
- **Dashboard:** MongoDB-aggregated order counters, Revenue Ledger cards (Today, Yesterday, This Week, Last Week, 7-day chart), low-stock alerts, and recent orders.
- **Order Management:** Default Pending tab + status filters, search by order # or customer email, and strictly validated state-machine transitions with history logging.
- **Product CRUD:** Add/Edit forms using `React Hook Form` + `Zod` + Server Actions with `.bind(null, id)` on edit, automatic storefront revalidation, and order-safe soft deletion (`isActive: false` when past orders exist).
- **Users & Reviews:** View registered users with order/spend counts and moderate reviews.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database:** MongoDB + Mongoose
- **Authentication:** Auth.js v5 (`next-auth`) — Credentials + Google OAuth
- **Client State:** Zustand (`persist` middleware)
- **Forms & Validation:** React Hook Form, `@hookform/resolvers`, Zod
- **Backend:** Server Actions + App Router Route Handlers + Shared Service Layer

---

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your values:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/indiamart_ecommerce
   AUTH_SECRET=your-random-32-char-secret
   AUTH_URL=http://localhost:3000
   AUTH_GOOGLE_ID=your-google-client-id
   AUTH_GOOGLE_SECRET=your-google-client-secret
   ```

3. **Seed the database:**
   Imports products from `data/products.json` and creates demo Admin & Customer accounts plus sample orders:
   ```bash
   npm run seed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

---

## Demo Test Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@indiamart.demo` | `Admin@123` |
| **Customer** | `user@indiamart.demo` | `User@123` |

---

## Order Status Transition Table

All transitions are enforced on the server from the single source of truth in `src/lib/order-status.ts`:

| From | To | Allowed Role | Reason Required | Side Effects |
| :--- | :--- | :--- | :--- | :--- |
| `PENDING` | `CONFIRMED` | `ADMIN` | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | `ADMIN` | Yes | Restores product stock |
| `PENDING` | `CANCELLED` | `USER` or `ADMIN` | Yes | Restores product stock |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes | Restores product stock |
| `CONFIRMED` | `CANCELLED` | `USER` or `ADMIN` | Yes | Restores product stock |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | Sets `deliveredAt`, creates `SALE` `RevenueEntry` (`+total`) |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (within 7 days) | Yes | Appends `statusHistory` |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | No | Restores product stock, creates `REFUND` `RevenueEntry` (`-total`) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes | Appends `statusHistory` |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) permit no further transitions.

---

## Revenue Ledger Rules

Because all orders use **Cash on Delivery (COD)**, revenue is tracked as an immutable `RevenueEntry` ledger rather than inferred from order totals:
- `DELIVERED` creates a `SALE` entry with `+order.total`.
- `RETURNED` creates a `REFUND` entry with `-order.total`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` do not count toward revenue.
- Dashboard ranges (`Today`, `Yesterday`, `This Week` starting Monday 00:00, and `Last Week`) are computed consistently via `src/lib/date-ranges.ts`.

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist:** Cart and wishlist items must survive page reloads and be readable across navbar badges, product cards, and `/cart` without prop drilling. Zustand's `persist` middleware stores guest selections in `localStorage` with a `_hasHydrated` flag to prevent SSR/CSR hydration mismatches.
- **Why no React Context Provider is needed for Zustand:** Zustand stores live outside the React tree as module singletons, so components subscribe directly to fine-grained slices without wrapping the app in state providers. (`SessionProvider` is used solely for Auth.js client session state and cart-sync triggers.)
- **Why local UI state stays local:** Ephemeral interactions (selected product variant, quantity picker before adding, mobile menu toggle, form inputs, confirmation prompts) belong to individual components and stay in `useState` / `React Hook Form`.
- **Why backend product data is not stored as truth in Zustand:** Product prices, active status, and stock levels change on the server. Catalog queries render directly from MongoDB in Server Components, and checkout always re-validates prices and stock on the server from the DB cart.
- **How Cart Sync works:** Guests shop in `localStorage`. Immediately upon signing in, `CartSyncBridge` pushes local items to `PUT /api/cart` (`mode: "merge"`), which merges quantities by `(product, variant)` capped at live stock, drops unavailable products, saves the merged DB cart, and replaces the Zustand store. Subsequent logged-in cart updates persist directly to MongoDB, and logging out clears only the local Zustand cache while keeping the DB cart intact for the next login.
