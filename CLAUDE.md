# LedgerLens - Claude Development Guide

## What is LedgerLens?

**LedgerLens** is a privacy-focused, offline-first personal finance app for mobile devices that helps users track expenses through receipt scanning.

### Core Purpose
- **Scan receipts** with phone camera and automatically extract transaction data (merchant, amount, date) using OCR
- **Track spending** against a monthly budget with visual analytics
- **Categorize expenses** (Meals, Transport, Office, Utilities, Health) to understand spending patterns
- **Maintain complete privacy** - all data stays local on device, zero cloud dependency, no tracking

### Key Differentiators
1. **Offline Sovereignty** - Fully functional without internet connection. All data stored in local SQLite database.
2. **Privacy by Design** - No analytics SDKs, no data collection, no third-party tracking of financial information.
3. **Receipt OCR** - Camera-based scanning eliminates manual data entry friction.
4. **Budget Awareness** - Visual dashboard with pie charts and spending indicators to stay on track.

### Target User
Someone who wants to:
- Track personal expenses without sharing financial data with cloud services
- Quickly capture receipt data via camera instead of manual entry
- Understand spending patterns by category
- Stay within a monthly budget with visual feedback

### How It Works
1. User scans receipt with camera → OCR extracts merchant/amount/date
2. Transaction saved to local SQLite database with category
3. Dashboard shows real-time budget status and category breakdown
4. All processing happens on-device, no network required

## Critical Information

**⚠️ This is NOT an Expo Go app. It requires a Development Build.**

This app uses custom native modules that are incompatible with Expo Go:
- `react-native-vision-camera` (v4) - Camera functionality
- `react-native-vision-camera-ocr-plus` (v1) - ML Kit text recognition (OCR)
- `expo-sqlite` (v16) - Local database
- `react-native-worklets-core` - Frame processors
- `react-native-reanimated` - Animations
- `expo-crypto` - UUID generation

## How to Run

### iOS (macOS only)
```bash
npx expo run:ios
```

### Android
```bash
npx expo run:android
```

**Do NOT use `npx expo start` and scan with Expo Go** - it will fail with native module errors.

### Useful Commands
```bash
# Clear Metro cache and restart
npx expo start -c

# View native code (generates ios/ and android/ folders)
npx expo prebuild

# Clean prebuild (removes ios/ and android/)
npx expo prebuild --clean

# Check Expo configuration
npx expo config

# Install pods (after adding native dependencies)
cd ios && pod install && cd ..
```

## Implementation Status

### ✅ Completed
- Database schema (transactions, categories)
- Database initialization with SQL
- Category seeding (5 default categories)
- Tab navigation (Dashboard, Scanner)
- Dashboard UI with budget card, pie chart, transaction list
- Scanner screen with camera permissions
- Camera overlay with SVG masking
- **Real OCR implementation** using ML Kit (react-native-vision-camera-ocr-plus)
- Receipt parser (regex-based heuristics for merchant/price/date extraction)
- Image picker from gallery
- **Saving scanned receipts to database** with UUID generation
- Transaction creation from scanned receipts
- NativeWind v4 configuration
- Reactive database queries (useLiveQuery)
- Processing UI with loading indicator
- Error handling with user-friendly messages

### ⚠️ Partially Implemented
- Transaction list renders but no edit/delete functionality
- Dashboard calculations work but use hardcoded budget ($2000)

### ❌ Not Implemented
- Editing/deleting transactions from UI
- Category filtering by pie chart tap
- Transaction grouping by date with sticky headers
- Zustand store (installed but not used)
- RevenueCat paywall/subscription flow
- Comparison indicators (▼ 12% vs last month)
- Dynamic monthly budget settings

## Project Architecture

### Tech Stack
- **Framework:** Expo SDK 54 (Development Build)
- **Language:** TypeScript (Strict Mode)
- **Styling:** NativeWind v4 (Tailwind for React Native)
- **Navigation:** Expo Router v6 (File-based)
- **Database:** expo-sqlite + Drizzle ORM
- **State:** Zustand (global) + React Query (async)
- **Camera/OCR:** react-native-vision-camera v4

### Key Principles
1. **Offline-First:** All data stored locally in SQLite, zero network dependency
2. **Privacy by Design:** No analytics/tracking of financial data
3. **Zero-Latency UI:** Use Reanimated for animations, avoid bridge bottlenecks
4. **Functional Components Only:** No class components

### Folder Structure
```
app/                  # Expo Router pages
  (tabs)/            # Tab navigation
    dashboard.tsx    # Main dashboard
    scanner.tsx      # Camera/OCR screen
db/                  # Database layer
  schema.ts          # Drizzle schema
  client.ts          # SQLite connection
  seed.ts            # Default categories
screens/             # Screen components
components/          # Reusable UI components
hooks/               # Custom React hooks
utils/               # Helper functions
```

## Common Issues & Solutions

### Styling Not Working
- Ensure `metro.config.js` exists with NativeWind configuration
- Ensure `nativewind-env.d.ts` exists
- Restart dev server with cache clear: `npx expo start -c`

### Camera Not Working
- Check `ios/app.json` has camera permissions in `infoPlist`
- Development build must be rebuilt after permission changes
- iOS Simulator camera won't work (use physical device or mock)

### Database Issues
- Database is initialized in `app/_layout.tsx` on mount
- Check `db/init.ts` and `db/seed.ts` for setup logic
- SQLite file location: device storage (not accessible in dev)

## Configuration Files

### Required for NativeWind v4
- `metro.config.js` - Metro bundler + CSS transform
- `nativewind-env.d.ts` - TypeScript support
- `tailwind.config.js` - Tailwind configuration
- `global.css` - Tailwind directives

### Expo Configuration
- `app.json` - Expo app config + native permissions
- `babel.config.js` - Reanimated + Worklets plugins

## Development Workflow

1. Make code changes
2. Metro bundler auto-reloads (Fast Refresh)
3. For native changes (permissions, native modules, OCR updates):
   - Rebuild: `npx expo run:ios` or `npx expo run:android`
   - OCR library requires native rebuild after first install
4. For config changes (metro, babel):
   - Clear cache: `npx expo start -c`

**⚠️ After adding OCR dependency:** You MUST rebuild the app with `npx expo run:ios` for ML Kit to be available.

## Don't Do This

❌ Don't suggest Firebase/Supabase (offline-first, local-only app)
❌ Don't suggest Redux (use Zustand)
❌ Don't use class components
❌ Don't try to run with Expo Go
❌ Don't skip error handling on OCR operations

## Monetization (Future)
- RevenueCat SDK installed (`react-native-purchases`)
- Not yet implemented in UI

## Code Patterns & Conventions

### Database Layer
- **No Drizzle Migrations:** Database uses manual SQL initialization in `db/init.ts`
- **Schema defined twice:** Once in Drizzle (`db/schema.ts`), once in raw SQL (`db/init.ts`)
- **Reactive Queries:** Uses `useLiveQuery` from `drizzle-orm/expo-sqlite` for real-time UI updates
- **WAL Mode:** SQLite uses Write-Ahead Logging (`PRAGMA journal_mode = WAL`) for better performance
- **Seeding:** Default categories auto-seed on first run if table is empty
- **UUID for transactions:** Transaction IDs are text UUIDs, category IDs are auto-increment integers

### Component Styling
- **Mixed Approach:** Dashboard uses NativeWind (`className`), Scanner uses StyleSheet
- **Icons:** `@expo/vector-icons` (FontAwesome) - no Lucide despite system_context.md mention
- **Colors:**
  - Primary blue: `#3B82F6`
  - Amber/orange: `#F59E0B`
  - Green: `#10B981`
  - Gray: `#6B7280`
  - Red: `#EF4444`

### Navigation
- **File-based routing:** Expo Router with `app/` directory
- **Root redirect:** `app/index.tsx` redirects to `/(tabs)/dashboard`
- **Tab structure:** Two tabs (Dashboard, Scanner) defined in `app/(tabs)/_layout.tsx`
- **Tab icons:** FontAwesome `pie-chart` and `camera`

### Camera & OCR
- **✅ Real OCR Implemented:** Uses `react-native-vision-camera-ocr-plus` with ML Kit
- **PhotoRecognizer:** Processes static images from gallery using on-device ML Kit
- **Text Extraction:** Concatenates all detected text blocks into single string
- **Frame Processor:** Mock `scanTextMock()` worklet for live camera (not connected to OCR yet)
- **Processing State:** Shows loading indicator while OCR runs, disables buttons to prevent double-tap
- **Fallbacks:**
  - iOS Simulator shows "Simulate Scan" button (camera unavailable)
  - Image picker from gallery works on all platforms
- **Visual feedback:** CameraOverlay border turns green when text detected (mock)
- **Overlay:** SVG mask creates centered viewport (80% width, 40% height)
- **Error handling:** User-friendly messages if no text found with actionable tips

### Data Flow
1. App starts → `app/_layout.tsx` initializes database & seeds categories
2. User picks/captures image → `processReceipt()` called with image URI
3. **PhotoRecognizer extracts text** using ML Kit OCR (on-device)
4. `parseReceipt()` extracts merchant/price/date with regex
5. Generate UUID with `expo-crypto`
6. Insert transaction into SQLite database
7. Database changes → `useLiveQuery` hooks auto-update dashboard
8. Navigate to dashboard to show new transaction

### Important Files Not Created Yet
- Live camera OCR (frame processor not connected to ML Kit yet, only static images work)
- Edit/delete transaction UI (marked as TODO in DashboardScreen)
- Zustand store (installed but not used - React Query handles async state only)
- RevenueCat integration in UI

### Git Structure
- **Ignored:** `ios/`, `android/` (generated by prebuild, not committed)
- **Expo generated:** `expo-env.d.ts` is gitignored
- **Custom added:** `nativewind-env.d.ts` is NOT gitignored (should be committed)

### TypeScript Configuration
- **Strict mode enabled**
- **Path alias:** `@/*` maps to project root
- **Includes:** All TS/TSX files + type definitions
- **Expo base:** Extends `expo/tsconfig.base`

### Default Categories (Seeded)
1. Meals - `utensils` - Amber `#F59E0B`
2. Transport - `car` - Blue `#3B82F6`
3. Office - `briefcase` - Gray `#6B7280`
4. Utilities - `zap` - Red `#EF4444`
5. Health - `heart-pulse` - Green `#10B981`

Note: These use icon slugs for FontAwesome but some icons may not exist (e.g., "heart-pulse" should be "heartbeat")

## Testing Notes
- **Physical device required** for real camera testing
- **Simulator limitations:** Camera not available, shows fallback UI
- **Image picker works** on both simulator and device
- **Database persists** across app restarts (stored in device SQLite)

## Known Gaps & TODOs

### High Priority
1. **Edit/delete transaction functionality** - UI exists but no handlers
2. **Live camera OCR** - Frame processor not connected to ML Kit (only static images work)
3. **Category filtering on pie chart tap** - Visual exists but no interactivity
4. **Transaction grouping by date with sticky headers** - FlashList shows flat list

### Medium Priority
5. **Dynamic budget settings** - Currently hardcoded to $2000
6. **Comparison indicators** - "▼ 12% vs last month" UI mentioned in system_context.md
7. **Transaction verification flow** - `isVerified` field exists but no UI to toggle it
8. **Category management** - Add/edit/delete custom categories

### Low Priority
9. **Zustand global state store** - Installed but unused (React Query handles everything)
10. **RevenueCat paywall implementation** - SDK installed, no UI or subscription logic
11. **Improve OCR accuracy** - Fine-tune regex patterns in `parseReceipt()` based on real receipts

## Debugging Tips

### Metro Bundler Issues
- Clear cache: `npx expo start -c`
- Kill all Metro processes: `pkill -f metro` or `lsof -ti:8081 | xargs kill`
- Clear watchman: `watchman watch-del-all`

### Native Module Issues
- Rebuild native app after adding dependencies: `npx expo run:ios`
- Check CocoaPods: `cd ios && pod install`
- For Android: `cd android && ./gradlew clean`

### Database Debugging
- Database location on iOS Simulator:
  `~/Library/Developer/CoreSimulator/Devices/[DEVICE_ID]/data/Containers/Data/Application/[APP_ID]/Library/LocalDatabase/`
- Console logs: `db/init.ts` and `db/seed.ts` log initialization
- Query the DB directly: Use `expoDb.execAsync()` with SELECT statements

### Camera Issues
- iOS Simulator: Camera hardware not available, use fallback/picker
- Permissions: Check `app.json` → `ios.infoPlist` → `NSCameraUsageDescription`
- After permission changes: Must rebuild app with `npx expo run:ios`

### NativeWind Not Working
1. Verify `metro.config.js` exists and includes `withNativeWind()`
2. Verify `nativewind-env.d.ts` exists
3. Verify `tsconfig.json` includes `nativewind-env.d.ts`
4. Clear Metro cache: `npx expo start -c`
5. Rebuild app: `npx expo run:ios`

## Key Dependencies & Versions

### Core
- expo: `~54.0.27`
- react: `19.1.0`
- react-native: `0.81.5`
- expo-router: `~6.0.17`
- typescript: `~5.9.2`
- expo-crypto: (latest) - UUID generation

### Data & State
- drizzle-orm: `^0.45.1`
- expo-sqlite: `^16.0.10`
- @tanstack/react-query: `^5.90.12`
- zustand: `^5.0.9` (installed but unused)

### UI & Styling
- nativewind: `^4.2.1`
- tailwindcss: `^3.4.19`
- @shopify/flash-list: `^2.2.0`
- react-native-gifted-charts: `^1.4.70`
- react-native-svg: `^15.15.1`
- @expo/vector-icons: `^15.0.3`

### Camera & OCR
- react-native-vision-camera: `^4.7.3`
- **react-native-vision-camera-ocr-plus: `^1.0.13`** - ML Kit text recognition
- react-native-worklets-core: `^1.6.2`
- expo-image-picker: `~17.0.10`

### Animation
- react-native-reanimated: `~4.1.1`

### Monetization (Not Implemented)
- react-native-purchases: `^9.6.10`

## OCR Implementation Details

### How It Works
The app uses **ML Kit** (Google's on-device machine learning) for text recognition:

1. **PhotoRecognizer API:**
   ```typescript
   const ocrResult = await PhotoRecognizer({
       uri: imageUri,
       orientation: 'portrait',
   });
   ```

2. **Text Extraction:**
   - ML Kit returns blocks of detected text
   - Each block contains text, position, confidence
   - We concatenate all blocks into a single string

3. **Parsing:**
   - `parseReceipt()` uses regex to extract:
     - **Price:** Largest number matching `$\d+\.\d{2}` pattern
     - **Date:** Matches `MM/DD/YYYY` or `DD-MMM-YYYY`
     - **Merchant:** First line with letters (not "TOTAL")

4. **Saving:**
   - Generate UUID with `expo-crypto`
   - Convert price to cents (avoid floating point)
   - Auto-assign to "Meals" category
   - Insert to SQLite with `receiptUri` reference

### Testing OCR

**On iOS Simulator:**
1. Drag a receipt image onto the simulator
2. Opens Photos app automatically
3. In LedgerLens, tap gallery icon
4. Select the receipt image
5. Watch console for OCR output

**On Physical Device:**
1. Take a photo of a receipt OR pick from gallery
2. App processes with ML Kit
3. Shows extracted data in alert

**Console Logs:**
```
Processing receipt from: file://...
OCR Result: { result: { blocks: [...] } }
Extracted OCR Text: [full text from receipt]
Saving transaction: { merchant: "...", amountCents: 3320, ... }
Transaction saved successfully!
```

### OCR Accuracy Tips
- **Good lighting** - Avoid shadows and glare
- **Flat surface** - Receipt should be flat, not crumpled
- **High contrast** - Dark text on light background works best
- **Clear photo** - Focus properly, avoid blur
- **Full receipt** - Capture entire receipt including total

### Known OCR Limitations
- Live camera OCR not implemented (frame processor not connected)
- Regex patterns are basic - may miss unusual receipt formats
- No ML model for merchant recognition (just takes first text line)
- No category auto-detection (always defaults to "Meals")
- Multi-currency not tested (assumes USD)

## Additional Context
See `system_context.md` for detailed architectural requirements and module specifications.
