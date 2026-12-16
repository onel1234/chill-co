This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

### Genie payments

Set `NEXT_PUBLIC_SITE_URL` to the public origin that receives the checkout return and webhook. Set `GENIE_APP_KEY`, `GENIE_MERCHANT_ID` and `SUPABASE_SERVICE_ROLE_KEY` in the server environment. The supplied Supabase policies allow customers to insert and read orders, while the server needs the service role to link transactions and update payment status. Keep this key private.

Use `GENIE_ENV=uat` and test credentials to check the amount and currency shown at checkout against the order total before enabling production. Orders store rupees. Genie receives and returns integer cents, so LKR 350.00 is sent and verified as `35000`. To recheck a linked transaction, open `/checkout/callback?orderId=<order-uuid>`. This checks the stored transaction with Genie without starting a new charge.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
