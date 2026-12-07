#!/usr/bin/env bash
# Builds the debug app, installs it on an iOS simulator and launches it.
# Replaces `react-native run-ios`, which tries to open Xcode's Simulator.app;
# current Xcode no longer ships that app, so the CLI fails before building.
# Usage: npm run ios [-- "iPhone 18 Pro"]
set -euo pipefail
cd "$(dirname "$0")/.."

DEVICE_NAME="${1:-iPhone 18 Pro}"
BUNDLE_ID="org.reactjs.native.example.BoxingApp"

UDID=$(xcrun simctl list devices available | grep -F "$DEVICE_NAME (" | head -1 | grep -oE '[0-9A-F-]{36}')
if [ -z "$UDID" ]; then
  echo "No available simulator named \"$DEVICE_NAME\". Available:" >&2
  xcrun simctl list devices available | grep -i iphone >&2
  exit 1
fi

xcrun simctl boot "$UDID" 2>/dev/null || true   # already booted is fine

# Start Metro in the background unless it's already running.
if ! curl -s localhost:8081/status | grep -q running; then
  echo "Starting Metro (log: /tmp/boxingapp-metro.log)…"
  nohup npx react-native start > /tmp/boxingapp-metro.log 2>&1 &
fi

echo "Building for ${DEVICE_NAME}…"
xcodebuild \
  -workspace ios/BoxingApp.xcworkspace \
  -scheme BoxingApp \
  -configuration Debug \
  -destination "id=$UDID" \
  -derivedDataPath ios/build \
  -quiet

xcrun simctl install "$UDID" ios/build/Build/Products/Debug-iphonesimulator/BoxingApp.app
xcrun simctl launch "$UDID" "$BUNDLE_ID"
open -a DeviceHub 2>/dev/null || true
echo "Launched on ${DEVICE_NAME}."
