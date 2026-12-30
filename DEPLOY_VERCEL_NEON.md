# Azzulle Café & Restaurant — Vercel + Neon Deployment Guide

## 1. Neon Postgres Setup (Free Tier)
1. Go to https://console.neon.tech and create a new project (e.g. `azzulle-cafe`).
2. Open **SQL Editor** in Neon.
3. Paste and run the full contents of [`db/schema.sql`](./db/schema.sql).
4. Go to **Connect** → copy your **Pooled Connection String** (`DATABASE_URL`).

## 2. Vercel Deployment
1. Push this folder (`azzulle-cafe-automation`) to a GitHub repository.
2. Go to https://vercel.com → **Add New Project** → import that repository.
3. In **Environment Variables**, add:
   - `DATABASE_URL` = your Neon pooled connection string
   - `OWNER_EMAIL` = your owner login email (e.g. `owner@azzulle.cafe`)
   - `OWNER_PASSWORD` = a strong password only you know
   - `AUTH_SECRET` = any random 32+ character secret string
4. Click **Deploy**.

## 3. First-Time Menu Seed into Neon
1. Open `https://your-project.vercel.app/?owner=1` (or click the tiny **Staff Login** lock link at the bottom footer).
2. Login with your `OWNER_EMAIL` and `OWNER_PASSWORD`.
3. In the **Menu & Rates** tab, click **Upload Default Menu to Neon**.
4. All 17 categories & items from the Azzulle PDF are now live in Neon Postgres!

## 4. QR Links for Customers vs Owner
- **Customer Table QR:** `https://your-project.vercel.app/?table=1`, `?table=2`, `?table=4`, `?table=5` ...
  - Customers only see: Top cafe info, auto-filled Table badge, full menu, WhatsApp bill order (`+919914994135`), and bottom cafe info.
  - Admin, QR Studio, and Valet tabs are **hidden** from customers.
- **Owner Login Portal:** `https://your-project.vercel.app/?owner=1` (or `/owner`)
  - Download **Table-Wise QR PNGs** & **Parking Gate QR PNG** (set your live Vercel domain inside QR Studio).
  - Add new items, **change rates/prices**, toggle In/Out of stock, delete items.
  - View incoming WhatsApp orders & manage **Valet Parking** (car number + mobile number + photo).
