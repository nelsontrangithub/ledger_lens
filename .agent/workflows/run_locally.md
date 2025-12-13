---
description: How to build and run LedgerLens locally on macOS (M3)
---

LedgerLens uses native modules (`react-native-vision-camera`, `expo-sqlite`) which **require a Development Build**. You cannot use the standard Expo Go app from the App Store.

## Prerequisites
- Xcode (latest) installed from the Mac App Store.
- Command Line Tools: `xcode-select --install`
- CocoaPods: `sudo gem install cocoapods` (often usually managed by Expo, but good to have).

## Steps to Run

1. **Install Dependencies** (if not already done)
   ```bash
   npm install
   ```

2. **Prebuild and Run on iOS Simulator**
   This command enables native code generation, pod installation, and builds the app for the simulator.
   ```bash
   // turbo
   npx expo run:ios
   ```
   *Note: This might take 10-15 minutes on the first run as it compiles the native iOS project.*

3. **Start the Metro Bundler**
   After the app launches in the simulator, ensure the Metro bundler is running in your terminal. If it didn't start automatically:
   ```bash
   npx expo start --dev-client
   ```

## Troubleshooting
- **"No simulator found"**: Open Xcode > Settings > Platforms and ensure iOS runtime is installed.
- **Pod install failures**: Run `npx expo prebuild --clean` to reset the native folders and try again.
