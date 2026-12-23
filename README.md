# FRAMMA Full Hotel Management System — Demo Starter

A responsive Vite + React prototype for demonstrating a hotel operations platform to hotel owners.

## Run locally
1. Install Node.js (LTS).
2. Extract this project.
3. Open a terminal in this folder.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the local URL printed by Vite.

## Build for deployment
Run `npm run build`. Vite outputs the production site into `dist/`.

## Deploy to Vercel
Import the GitHub repository into Vercel.
- Framework preset: Vite
- Root directory: `./`
- Build command: `npm run build`
- Output directory: `dist`

## Included in this demo
- Responsive admin shell and navigation
- Dashboard overview with illustrative KPIs and charts
- Reservations list and create-reservation modal
- Room inventory and editable room status
- Guest directory
- Front desk check-in/check-out status actions
- Restaurant order board and status updates
- Housekeeping task status updates
- Staff directory
- Finance, reports and settings views
- Browser localStorage persistence for demo interactions

## Important: demo limitations
This is a front-end demonstration, not production hotel software. Sample figures, names, room counts and transactions are fictional. Data is stored in the current browser only. There is no live authentication, shared database, payment processing, WhatsApp/email delivery, QR ticketing, payroll or multi-property isolation yet.

Before live deployment for a hotel, implement Supabase/PostgreSQL, authentication, server-side role permissions, row-level security, audit logs, backups, verified payment webhooks and privacy/security review. Never enter real guest personal or payment data into this demo.
