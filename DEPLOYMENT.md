# Standup Tokyo deployment

This branch preserves the existing application screens and restores the ten original database tables to an independent Supabase project. It requires a dedicated administrator account.

## Environment variables (Vercel project settings)

- `NEXT_PUBLIC_SUPABASE_URL`: URL of the new Supabase project.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: its publishable key (not the service-role or secret key).
- `OPENAI_API_KEY` (optional): server-side key for GPT translation. Never use a public prefix.

The original project and the `main` Git branch remain independent. The restore SQL is stored under `supabase/migrations`. Do not apply it to a database which already holds the original tables.

## Access

Create the intended administrator in Supabase Authentication through the dashboard. Set the user's trusted app metadata `standup_admin` to boolean true using the Auth administration API or a restricted SQL update from the project administrator. Sign out and sign back in after the change. Do not assign the claim to all authenticated users. The public database tables require this claim through RLS. Disable open signups if only designated staff need access.

Only product pictures belong in the public `product` Storage bucket. Never place orders, delivery labels, invoices or other customer data there.

## First-use configuration

No old product, order, tracking-number or HS code data is imported. Populate the required business settings in `constants` after confirming the exchange rate (KRW per 100 JPY), margin, delivery price, Naver charge, and Naver shipping charge. The application does not estimate these values. The order spreadsheet password is entered locally when importing and is not saved in the frontend code.

## Verification

Run `npm ci`, `npx tsc --noEmit`, and `npm run build` before deployment. Then test login, product image upload, first product creation and the order-sheet workflow with non-customer test data before operating with real orders. The GPT feature requires a server-side key.

## Maintenance

The Next.js 14 release used by the original repository is unsupported. This recovery branch uses the current patched Next.js 15 maintenance release to preserve compatibility with the existing React 18 interface. Next.js 15 maintenance support is scheduled to end on January 31, 2027; plan a tested upgrade to the then-supported release before that date. Keep the lockfile and re-run dependency audits periodically.
