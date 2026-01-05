# Nimble Stock Lite

THE TEJ EXPERIENCE is a luxury salon inventory management demo built with Vite, React, and TypeScript. The app ships with a fully themed admin layout, mock authentication, and a local storage data layer so you can explore inventory workflows without a backend.

## Features
- Booking Management to orchestrate appointments, status transitions, and user notes
- Product Purchases workspace showcasing TEJ collections, demand forecasting, and fulfilment readiness
- Reviews & Feedback hub for capturing sentiment, coaching stylists, and celebrating loyalists
- Direct Messaging command center handling WhatsApp, Instagram, and SMS conversations in one place
- Franchise Management dashboard aligning Lekki, Ikeja, and future outlets with brand standards
- Payment Processing control room for settlement tracking, refunds, and secure collection flows
- Expansion Planning studio that models new city launches, scenarios, and strategic notes
- Admin Access console covering accounting, payroll, inventory governance, and compliance

## Tech Stack
- Vite 5 with the React SWC plugin
- React 18 and React Router 6
- TypeScript throughout the application
- Tailwind CSS with a custom "luxury salon" design system
- shadcn/ui component primitives and lucide-react icons
- TanStack Query prepared for future API integration

## Getting Started
1. Install dependencies
   ```sh
   npm install
   ```
2. Run the development server (listens on http://localhost:8080 by default)
   ```sh
   npm run dev
   ```
3. Build for production
   ```sh
   npm run build
   ```
4. Preview the production build locally
   ```sh
   npm run preview
   ```
5. Lint the project
   ```sh
   npm run lint
   ```

The project targets modern Node runtimes (Node 18 or newer is recommended).

## Signing In
- Navigate to `/login`
- Enter any display name and choose a role (Store Clerk is selected by default)
- On first login, `seedSampleData` populates sample items and warehouse records
- Successful login stores the session in `localStorage` and redirects to the dashboard
- Use the log out button in the app header to clear the session

To reset the demo data at any time, clear your browser's local storage keys that start with `tej_`.

## Project Structure
```
src/
  App.tsx              # Router setup and providers
  components/
    AppSidebar.tsx     # Application navigation
    Layout.tsx         # Protected shell and header
    ui/                # shadcn-based primitives (button, card, sidebar, chart, ...)
  hooks/               # Reusable hooks (toast, mobile viewport detection)
  lib/
    storage.ts         # LocalStorageAdapter, booking data, sample product records
    utils.ts           # Class name helper
  pages/
    Dashboard.tsx            # Executive overview landing
    Bookings.tsx             # Booking management workspace
    ProductPurchases.tsx     # Commerce and catalogue operations
    ReviewsFeedback.tsx      # Guest sentiment and coaching hub
    DirectMessaging.tsx      # Unified communications inbox
    FranchiseManagement.tsx  # Outlet performance insights
    PaymentProcessing.tsx    # Settlements, refunds, and rails monitoring
    ExpansionPlanning.tsx    # Growth modelling and scenario planning
    Admin.tsx                # Admin Access for accounting & compliance
    Login.tsx / NotFound.tsx # Auth flow & fallback
  types/               # Domain models for users, inventory, bookings, finance
```

## Data Layer
- `LocalStorageAdapter` (src/lib/storage.ts) implements a `DataAdapter` for authentication, bookings, product records, and audit trails
- Sample data seeds two experience centers, hero catalogue items, and a trio of bookings to accelerate demos
- Audit events are recorded locally whenever users sign in or perform booking actions
- Types in `src/types` model bookings, inventory, services, procurement, and reporting so the app can grow into an API-driven stack

## Styling and UI
- Tailwind tokens are defined in `src/index.css` and `tailwind.config.ts` to deliver the gold-and-chocolate salon palette
- The sidebar system in `src/components/ui/sidebar.tsx` supports collapsing, keyboard toggles, and mobile sheets
- Utility components (toasts, tooltips, sheets, skeletons, charts) live under `src/components/ui` for easy reuse

## Development Notes
- Most feature workspaces currently surface curated demo data; wire to APIs or databases as you productionize
- Currency figures display as formatted NGN strings; update the locale or formatter to adjust
- React Query scaffolding is in place and ready for real endpoints or caching strategies
- The data adapter is browser-only; swap in a server-backed implementation that honours the same interface for live deployments

Happy building!

