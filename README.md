# Tiệm Len Của Ly storefront

The storefront uses the Next.js Pages Router, React, Tailwind CSS 4, and
Lucide icons. Domain code lives under `src/features`; route files in
`src/pages` stay thin and compose those features.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_API_URL` and the Google OAuth web client ID. Add the
   frontend origin to the Google OAuth client's authorized JavaScript origins.
3. Install dependencies with `npm install`.
4. Start the frontend with `npm run dev`.

Customers sign in with Google and get a personal dashboard for orders,
addresses, account details, favorites, and saved items. The cart and checkout
support COD, VNPay, voucher codes, and bank-transfer QR. QR transfers require
staff verification. Staff use `/staff`; admin-only settings and role controls
appear only for admins. Store managers can manage catalog/inventory, vouchers,
orders, and delivery tracking.

## Structure

- `src/pages`: Next.js Pages Router routes; each page can compose a shared
  layout with `getLayout`.
- `src/components/layouts`: reusable storefront and staff-role page shells.
- `src/features/products`: product/category API, types, and product UI.
- `src/features/inventory`: staff dashboard, inventory UI, and API.
- `src/features/auth`: Google sign-in UI and shared authentication errors.
- `src/features/storefront`: storefront navigation and header behavior.
- `src/api` and `src/lib`: shared API clients, constants, and utilities.
- `src/styles/globals.css`: Tailwind 4 theme tokens and global styles.

Product browsing, category tabs, search, product reviews, and pagination use
the PostgreSQL-backed backend. UI access controls are for navigation only;
the backend enforces every staff permission.
# tiembelen
# tiemlen-fe
# tiemlen-fe
# tiemlen-fe
