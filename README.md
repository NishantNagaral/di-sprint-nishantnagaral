# Gokula Morning Milk Circle

Use my connected Supabase project named gokula-dairy as the backend. Do NOT use Lovable Cloud or Lovable Database, and do not create a new database.

Build a mobile-first web app "Gokula Fresh Dairy" for a family dairy in Vijayanagar, Mysuru that delivers milk every morning to 180 households on monthly subscription at Rs 56 per litre. The tables households, pauses, deliveries and the views monthly_bills and paused_days_by_month ALREADY exist in that Supabase project: do not create or change the schema. No login in this demo. The home screen has three large cards: "Household", "Delivery Staff", "Owner", routing to /household, /staff, /owner. Clean green and white theme, large tap targets, Indian rupee formatting (e.g. Rs 1,736), dates like "5 Dec", timezone Asia/Kolkata. Set up routing and one shared Supabase client, then stop.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://gokula-morning-milk-circle.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b12b66bf-ce11-40ca-be5f-3c5ebe1d19d8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
