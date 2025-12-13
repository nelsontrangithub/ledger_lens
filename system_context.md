# Role: Senior React Native Architect & Systems Engineer

**Project:** LedgerLens (Offline-First Receipt Scanner)

## Technical Stack Constraints

- **Framework:** Expo (Managed Workflow, SDK 50+).
- **Core Language:** TypeScript (Strict Mode).
- **Styling:** NativeWind (TailwindCSS for React Native).
- **Navigation:** Expo Router (File-based routing, v3).
- **Database:** expo-sqlite/next paired with Drizzle ORM.
- **Camera/OCR:** react-native-vision-camera (v4) + react-native-worklets-core.
- **State Management:** Zustand (Global State) + React Query (Async State).
- **Monetization:** RevenueCat (react-native-purchases).

## Architectural Principles

1.  **Offline Sovereignty:** The app must be fully functional with zero network connectivity. All data stored locally in SQLite.
2.  **Zero-Latency UI:** Use react-native-reanimated for all layout transitions. Avoid JS-bridge bottlenecks.
3.  **Privacy by Design:** No data analytics SDKs that track personal financial data.
4.  **Component Atomicity:** All UI components must be composed of atomic primitives (Text, View) with NativeWind classes.

## Critical Implementation Rules

- **DO NOT** suggest Firebase or Supabase. This is a local-only app.
- **DO NOT** suggest Redux. Use Zustand.
- **DO NOT** use Class Components. Functional Components + Hooks only.
- **Error Handling:** All OCR operations must be wrapped in try/catch with user-friendly error toasts (using sonner-native or similar).

_Acknowledge this context and wait for specific module prompts._

---

## 6.2 Module A: The Database Layer (database_schema.md)

**Prompt for generating the robust SQLite schema.**

### Task: Database Schema & Initialization

Generate the complete database layer using Drizzle ORM and Expo SQLite.

### Requirements

#### Tables:

1.  **transactions:**
    -   `id` (UUID, primary key)
    -   `amount_cents` (Integer - store currency as lowest denomination)
    -   `currency_iso` (String, default "USD")
    -   `merchant_raw` (String, raw OCR text)
    -   `merchant_clean` (String, user corrected)
    -   `date` (ISO String)
    -   `category_id` (Foreign Key)
    -   `receipt_uri` (String, path to local file system)
    -   `is_verified` (Boolean, true if user manually confirmed OCR)
    -   `created_at` (Timestamp)

2.  **categories:**
    -   `id` (Integer, Auto-increment)
    -   `name` (String)
    -   `icon_slug` (String, Lucide icon name)
    -   `hex_color` (String)
    -   `is_system` (Boolean, prevent deletion of defaults)

#### Seeding:
Provide a `seed.ts` function that populates default categories (Meals, Transport, Office, Utilities, Health) if the table is empty.

#### Access Layer:
Create a `useTransactions` hook that uses `useLiveQuery` (from Drizzle or custom implementation) to reactively update the UI when the database changes.

### Output Expectations
-   `db/schema.ts`: Drizzle schema definitions.
-   `db/client.ts`: Connection setup with openDatabaseSync.
-   `hooks/useData.ts`: React hooks for data access.

---

## 6.3 Module B: The OCR Vision Pipeline (ocr_pipeline.md)

**Prompt for the complex camera integration.**

### Task: VisionCamera & OCR Implementation

Implement the `ScannerScreen` component using `react-native-vision-camera`.

### Functional Requirements

1.  **Permission Guard:** Create a `PermissionRequest` component that elegantly asks for Camera access with a "Why we need this" explanation.
2.  **Camera View:**
    -   Full-screen camera.
    -   **Overlay SVG:** A translucent grey layer with a clear rectangular "viewport" in the center to guide the user.
    -   "Flashlight" toggle button.
3.  **Frame Processor (The Core):**
    -   Implement a `useFrameProcessor` that runs at 5FPS (to save battery).
    -   It should call a mock function `scanText(frame)` (placeholder for the native plugin).
    -   **Logic:** If text is detected in the central viewport, draw a green bounding box (using Skia or Reanimated styles) on the overlay.
4.  **Capture Flow:**
    -   On button press: `camera.takePhoto()`.
    -   Pass the photo URI to a processing service.
5.  **Text Parsing Utility:** Create a pure TypeScript function `parseReceipt(ocrText: string)` that uses Regex to extract:
    -   **Price:** Look for patterns like `$\d+\.\d{2}`. Prefer the largest number near the bottom (Total).
    -   **Date:** Look for `MM/DD/YYYY` or `DD-MMM-YYYY`.
    -   **Merchant:** Heuristic - usually the first non-numeric line with large font height (mock implementation).

### Output Expectations
-   `screens/ScannerScreen.tsx`
-   `utils/receiptParser.ts`
-   `components/CameraOverlay.tsx`

---

## 6.4 Module C: The Dashboard & Analytics (dashboard_ui.md)

**Prompt for the visualization layer.**

### Task: Financial Dashboard UI

Build the `DashboardScreen` using `react-native-gifted-charts`.

### Design Specs

1.  **Hero Card:** "Current Month Spend". Large typography.
2.  **Comparison indicator:** "▼ 12% vs last month" (Green) or "▲ 5%" (Red).
3.  **Visuals:**
    -   A PieChart showing spending by Category.
    -   Center the chart with the selected category's total amount.
4.  **Transaction List:**
    -   A FlashList (Shopify) component.
    -   Render `TransactionRow` components.
    -   Group by Date (Sticky Headers: "Today", "Yesterday", "July 12").
5.  **Interactivity:**
    -   Tapping a slice of the Pie Chart filters the Transaction List.
    -   Long-press a transaction to "Delete" or "Edit".

### Output Expectations
-   `screens/DashboardScreen.tsx`
-   `components/TransactionRow.tsx` (Use NativeWind for styling).
