# PointsTracker - Reward & Flight Search Project

## Project Overview
PointsTracker is a comprehensive web application built to help users manage credit card rewards, track benefit usage, and find award flights using aggregated point balances.

## Tech Stack
- **Framework:** Next.js 15+ (App Router, TypeScript)
- **Database:** PostgreSQL (v15-alpine)
- **ORM:** Prisma (v6)
- **Authentication:** Auth.js (NextAuth)
- **Styling:** Tailwind CSS 4 & shadcn/ui
- **State/Theme:** next-themes
- **External Data:** rss-parser (Industry News)
- **Deployment:** Docker & Docker Compose

## Current Architecture
The project follows a standard Next.js App Router structure with server actions for data mutations and Prisma for database access.

### Core Modules
1. **Admin Catalog:** Manage global Reward Programs, Credit Cards, Benefits, and Transfer Partners.
2. **User Wallet:** Users add catalog cards to their personal wallet with acquisition dates and renewal tracking.
3. **Reward Tracking:** Users track point balances and see total estimated value.
4. **Benefit Tracking:** Advanced sliders for partial credit usage tracking (Monthly/Quarterly/Semi-Annual).
5. **Flight Search:** Real-time award search via Seats.aero API with detailed flight numbers, segment breakdowns, and affordability checks.
6. **Functional Dashboard:** Real-time aggregation of wallet value, net position, recent activity, and live Points & Miles news feed.

## Key Accomplishments (May 17, 2026)

### 1. Wallet Enhancements & Lifecycle Tracking
- **Acquisition Dates:** Added the ability to track when a card was obtained.
- **Renewal Countdowns:** Implemented dynamic countdown badges for annual fee renewals with urgency warnings (30-day threshold).
- **Wallet Management:** Added full 'Edit Date' and 'Remove Card' functionality to the user wallet.

### 2. Enhanced Flight Search Data
- **Flight Numbers:** Integrated specific flight numbers directly into the search results table.
- **Detailed Segments:** Added a detailed "Flight Legs" view in the search dialog, showing aircraft types, connection points, and departure times for each segment.
- **Parallel Trip Fetching:** Optimized performance by fetching trip details in parallel for top search results.

### 3. Dashboard Intelligence & Dark Mode
- **Live News Feed:** Implemented an aggregated RSS feed on the dashboard pulling from Frequent Miler, OMAAT, Doctor of Credit, and View from the Wing.
- **Full Dark Mode:** Comprehensive dark mode implementation across the entire site using `next-themes` and Tailwind 4.
- **Theme Toggle:** Added a polished animated theme switcher to the navigation sidebar.

### 4. Dynamic Configuration & Security
- **Admin Config UI:** Created a new "System Configuration" section in the admin panel.
- **Database-Backed Settings:** Moved sensitive config like the Seats.aero API key to the database (`AppConfig` model), allowing dynamic updates without redeployment.
- **Key Priority Logic:** Implemented smart key resolution (Database > Environment Variables) and removed hardcoded personal keys for distribution safety.

## Key Accomplishments (May 15, 2026)

### 1. Flight Search & API Integration
- **Seats.aero Mapping:** Fixed data mapping from the `partnerapi/search` endpoint. Corrected field names for mileage costs and route data.
- **Program Alias Mapping:** Implemented a robust alias map (e.g., "flyingblue" -> "Air France-KLM Flying Blue") to ensure affordability checks work correctly across all sources.
- **Advanced Filters:** Added date range selection and multi-cabin selection (Economy, Business, etc.).
- **Booking Integration:** Added direct "Book on [Program]" links and a detailed flight view dialog.
- **Saved Searches:** Implemented a system to save and revisit frequent search routes and filters.

### 2. Credit Card Catalog Expansion
- **Expanded Database:** Added 25+ popular travel and cash-back cards from Amex, Chase, Capital One, Citi, Wells Fargo, and Bilt (including the new Bilt 2.0 lineup).
- **Earning Rates:** Implemented structured earning rates and categories (e.g., 4x Dining, 5x Flights) visible in the UI.
- **Transfer Rules:** Wiped and rebuilt the transfer partner database with accurate 2025 ratios, including specialized rates like Amex to Hilton (1:2) and Capital One to JAL (4:3).

### 3. Benefit Tracking Overhaul
- **Partial Usage (Sliders):** Replaced binary checkboxes with local-state sliders for tracking exact dollar amounts used for credits.
- **Frequency Logic:** Implemented `BI_YEARLY` support to split semi-annual credits into H1/H2 periods.
- **Collapsible UI:** Redesigned the "My Cards" page to use collapsible benefit sections for a cleaner wallet overview.

### 4. Database Schema Updates
- **Cascade Deletion:** Updated foreign key relations to allow `onDelete: Cascade` for cards, programs, and benefits.
- **New Models:** Added `EarningRate`, `SavedSearch`, and updated `UserBenefitUsage` with `amountUsed`.

## Environment Variables
- `DATABASE_URL`: PostgreSQL connection string.
- `NEXTAUTH_SECRET`: Randomly generated secret for Auth.js.
- `AUTH_TRUST_HOST`: Set to `true` for container environments.
- `SEATS_AERO_API_KEY`: Professional API key for Seats.aero.

## Command Reference
- **Start Project:** `docker-compose up -d --build`
- **Stop Project:** `docker-compose down`
- **Sync DB:** `docker exec points-app-1 npx prisma db push`
- **Seed DB:** `docker exec points-app-1 npx tsx prisma/seed.ts`
- **View Logs:** `docker logs -f points-app-1`
