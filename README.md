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
support COD, VNPay, voucher codes, and bank-transfer QR. Voucher discounts are
validated against the cart before checkout and shown in the order total. QR
transfers require staff verification. Customers can track order status,
carrier, tracking number, and estimated delivery date. Staff use `/staff`;
admin-only settings and role controls appear only for admins. Store managers
can manage catalog/inventory, vouchers, orders, and manual shipping details
without a carrier API integration.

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

The homepage introduces product categories; customers can search and browse
the paginated catalog at `/products`. Product reviews and account data use the
PostgreSQL-backed backend. `/staff` is the shared staff console, with extra
tabs for admins; inventory is also available independently at
`/staff/inventory`, and `/admin` redirects to `/staff`. UI access controls are
for navigation only; the backend enforces every staff permission.
