# KrishiHaat Client

The KrishiHaat client is a responsive Next.js App Router application for a Bangladesh farm-to-home harvest pre-order platform. Buyers browse real harvest batches and track orders, operators manage their own batches, and administrators manage crops and operator verification.

The client does not make authorization or payment decisions. It sends the BetterAuth-issued API JWT to the Express API; the backend validates roles, verification, prices, stock, and payment callbacks.

## Features

- Public home, about, how-it-works, and harvest marketplace pages.
- Server-side batch search, crop-category and district filters, sorting, and pagination. Filter values are kept in the URL.
- `/batches` is the assignment route. `/harvests` remains available for compatibility.
- Buyer checkout creates an order through the API and redirects to the configured SSLCommerz provider. The client never submits an authoritative amount.
- Payment-result pages read the order back from the API; browser query parameters alone do not mark an order paid.
- Buyer dashboard: order/payment history, delivery profile updates, and the database-backed Gemini harvest assistant.
- Operator dashboard: batch creation/editing, allowed status transitions, batch-specific orders, and farm profile updates. The API requires a verified operator for batch mutations.
- Admin dashboard: platform statistics, crop management, operator verification, batches, and payment records.
- BetterAuth cookie-session restoration, API JWT refresh, protected API retry, and role-aware route guards.
- Responsive role dashboards and a custom 404 page.

## Requirements

- Node.js compatible with the installed Next.js version.
- npm.
- The KrishiHaat Express server running and reachable from the browser.

## Local development

From PowerShell:

```powershell
Set-Location .\krishihaat-client
npm ci
Copy-Item .env.example .env.local
```

Set the public API origin in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Then start the client:

```powershell
npm run dev
```

Open `http://localhost:3000`. Start and configure the server separately; marketplace, dashboard, payment, and AI data come from its API.

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Public marketplace home |
| `/batches` | Searchable and paginated public harvest batches |
| `/batches/[id]` | Batch details |
| `/checkout/[id]` | Protected buyer order creation and payment initiation |
| `/payment/[status]` | Server-verified payment outcome |
| `/login`, `/register` | BetterAuth email/password flows |
| `/dashboard/user` | Buyer orders, payments, assistant, and profile |
| `/dashboard/operator` | Operator batches, fulfillment orders, and profile |
| `/dashboard/admin` | Platform overview and administration |

## Verification

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

There is no client test script or existing client unit-test suite in this repository. Payment-provider behavior must be tested with configured sandbox credentials and the server's callback URL.

## Deployment

1. Deploy the Express server and configure its production environment first.
2. Set `NEXT_PUBLIC_API_URL` to the public HTTPS API origin and `NEXT_PUBLIC_APP_URL` to the public client origin.
3. Configure the server's `CLIENT_ORIGIN`, `BETTER_AUTH_URL`, and BetterAuth trusted origin to match those deployed origins.
4. Build and deploy the Next.js application:

   ```powershell
   npm ci
   npm run build
   npm start
   ```

5. Verify a nested dashboard URL can be loaded directly, session restoration survives a page reload, and the sandbox payment callback returns to the deployed client.

All `NEXT_PUBLIC_*` values are public configuration. Never put BetterAuth, MongoDB, SSLCommerz, or Gemini secrets in this client repository or its build environment.
