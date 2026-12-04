# TEDI SHOP — Cloudflare Pages starter

A dark storefront starter with category filters, cart, account registration/login, order submission and D1 storage.

## Important before launch
- The included products, names, prices and news are demo content. Replace them with your real catalog.
- Checkout currently records orders and offers "pay on delivery" or "bank transfer after confirmation". It does **not** charge cards online. To accept online card payments, connect a payment provider (for example LiqPay or WayForPay) on the server side and verify payment callbacks. Never collect or store card numbers/CVV in this site.
- Configure customer-data handling, delivery, returns, privacy policy and contact details before taking real orders.
- This starter has basic security measures, but should be reviewed and tested before production.

## Deploy on Cloudflare Pages (dashboard)
1. Create a GitHub account and a new repository named `tedi-shop`.
2. Upload all files and folders from this project to the repository root (not the ZIP file itself).
3. In Cloudflare Dashboard, open **Workers & Pages → Create → Pages → Connect to Git**. Select `tedi-shop`.
4. Framework preset: **None**. Build command: leave empty. Build output directory: `/` (or `.` if the dashboard requires a value). Save and deploy.
5. Open **Workers & Pages → D1 SQL Database → Create database**. Name it `tedi-shop-db`.
6. Open the new D1 database → Console, paste all contents of `schema.sql`, and execute.
7. Open your Pages project → Settings → Functions → D1 database bindings. Add binding:
   - Variable name: `DB`
   - D1 database: `tedi-shop-db`
   Save, then trigger a new deployment.
8. Open the `*.pages.dev` URL. Test registration, logout/login, adding products to cart and submitting an order.

## Deploy with Wrangler CLI (alternative)
1. Install Node.js LTS and run `npm install -g wrangler`.
2. Run `wrangler login`.
3. In this folder run `wrangler d1 create tedi-shop-db`; copy the returned database ID into `wrangler.toml`.
4. Run `wrangler d1 execute tedi-shop-db --remote --file=schema.sql`.
5. Run `wrangler pages deploy . --project-name=tedi-shop`.
6. In Cloudflare Pages settings bind D1 as `DB`, then redeploy.

## Edit the store
- Products and prices: `app.js` (frontend) and `functions/api/orders.js` (server-side price catalogue). Keep IDs and prices in sync.
- Main design: `styles.css`.
- Main text and news: `index.html`.
- Categories are generated from the product list in `app.js`.

## Payment integration
Do not add raw card fields. Use a provider-hosted checkout/payment page. Create a server endpoint that creates a payment session using secret API credentials stored as Cloudflare secrets, then verify the provider's signed webhook before marking an order as paid.
