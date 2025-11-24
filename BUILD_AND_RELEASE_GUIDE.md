# Build & Release Management Guide

**Version**: 1.0
**Date**: November 2025
**Purpose**: Step-by-step guide for building, testing, and releasing Smart Move AI

---

## 🏗️ Build Process Overview

The build pipeline consists of:
1. Source code (TypeScript/React Native)
2. Compilation (TypeScript → JavaScript)
3. Bundling (Expo tools)
4. Platform-specific build (iOS .ipa, Android .aab)
5. Signing (Developer certificates)
6. Upload to app stores
7. Review and publication

---

## 🚀 Local Development Build

### Quick Start

```bash
# Navigate to project
cd /Users/calebmambwe/robo2025/SmartMoveAI

# Install dependencies
npm install

# Start development server
npm start

# Scan QR code with Expo Go on device
```

### Development Commands

```bash
# Start for iOS
npm run ios

# Start for Android
npm run android

# Start for Web
npm run web

# Start with custom settings
npx expo start --clear --reset-cache
```

---

## 🔨 Production Build Setup

### Prerequisites

```bash
# Install EAS CLI for production builds
npm install -g eas-cli

# Verify installation
eas --version

# Login to Expo account
eas login

# Or create new account
eas auth:signup
```

### Configure EAS

Create `eas.json` in project root:

```json
{
  "build": {
    "production": {
      "node": "20.0.0",
      "npm": "10.2.4"
    },
    "preview": {
      "node": "20.0.0",
      "npm": "10.2.4"
    },
    "development": {
      "developmentClient": true
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleTeamId": "YOUR_TEAM_ID",
        "appleId": "your-email@icloud.com",
        "appleIdPassword": "@keychain:EXPO_APPLE_ID_PASSWORD"
      },
      "android": {
        "serviceAccountKeyPath": "path/to/service-account.json"
      }
    }
  }
}
```

---

## 📱 iOS Build Process

### Step 1: Prepare for iOS Build

```bash
# Update app.json with iOS configuration
cat > app.json << 'EOF'
{
  "expo": {
    "name": "Smart Move AI",
    "slug": "smartmoveai",
    "version": "1.0.0",
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTabletMode": true,
      "bundleIdentifier": "com.smartmoveai",
      "buildNumber": "1",
      "runtimeVersion": {
        "policy": "appVersion"
      }
    },
    "android": {
      "package": "com.smartmoveai",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFFFFF"
      }
    },
    "plugins": [
      [
        "expo-camera",
        {
          "cameraPermission": "Allow Smart Move AI to access camera for video recording"
        }
      ]
    ]
  }
}
EOF
```

### Step 2: Build for iOS

```bash
# Build for iOS App Store
eas build --platform ios --auto-submit

# Or without auto-submit (manual submission)
eas build --platform ios

# Monitor build progress
# Output will show: https://expo.dev/accounts/YOUR_USERNAME/builds/BUILD_ID
```

### Step 3: iOS Build Output

Build will generate:
- `.ipa` file (ready for App Store)
- Build log and diagnostics
- Submission URL for App Store Connect

```bash
# After build completes, you can:
# 1. View build status
eas build:list

# 2. Download build
eas build:download BUILD_ID

# 3. Submit to App Store
eas submit --platform ios --latest
```

### Step 4: Monitor iOS Submission

```bash
# Check submission status
eas submit:list --platform ios

# View detailed status
eas submit:view SUBMISSION_ID
```

---

## 🤖 Android Build Process

### Step 1: Create Android Keystore

```bash
# Generate keystore file for signing
keytool -genkey -v -keystore ~/smartmoveai-keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias smartmoveai-key

# When prompted:
# - Keystore password: [SECURE_PASSWORD]
# - Key password: [SAME_PASSWORD]
# - CN: Smart Move AI
# - OU: Development
# - O: Smart Move AI Inc.
# - L: City
# - ST: State
# - C: US

# Verify keystore
keytool -list -v -keystore ~/smartmoveai-keystore.jks
```

### Step 2: Configure EAS for Android Signing

```bash
# Create Google Play service account key
# 1. Go to Google Play Console → Settings → API Access
# 2. Create new service account
# 3. Download JSON key file
# 4. Save to: ~/.android/service-account.json

# Update eas.json with path
```

### Step 3: Build for Android

```bash
# Build AAB (Android App Bundle) for Play Store
eas build --platform android --auto-submit

# Or without auto-submit
eas build --platform android

# Monitor progress
eas build:list --platform android
```

### Step 4: Monitor Android Submission

```bash
# Check submission status
eas submit:list --platform android

# View detailed status
eas submit:view SUBMISSION_ID
```

---

## 🧪 Pre-Build Testing Checklist

Run before every build:

```bash
# 1. TypeScript compilation check
npx tsc --noEmit

# 2. Verify no console errors
npm start

# 3. Test on device
# - Run all features
# - Check for crashes
# - Verify performance

# 4. Clean build
npm run build:clean
npm install
npm start

# 5. Test all major features
# - Recording: ✅
# - Frame extraction: ✅
# - Inference: ✅
# - UI responsiveness: ✅
```

---

## 📊 Build Configuration

### Version Management

```json
// In app.json
{
  "expo": {
    "version": "1.0.0",  // Semantic versioning
    "ios": {
      "buildNumber": "1"   // Increment for each iOS release
    },
    "android": {
      "versionCode": 1     // Increment for each Android release
    }
  }
}
```

### Update Versions Script

```bash
#!/bin/bash
# update-version.sh
# Usage: ./update-version.sh 1.0.0

VERSION=$1
IOS_BUILD=$2
ANDROID_BUILD=$3

# Update app.json
jq ".expo.version = \"$VERSION\"" app.json > app.json.tmp
mv app.json.tmp app.json

jq ".expo.ios.buildNumber = \"$IOS_BUILD\"" app.json > app.json.tmp
mv app.json.tmp app.json

jq ".expo.android.versionCode = $ANDROID_BUILD" app.json > app.json.tmp
mv app.json.tmp app.json

echo "Updated to version $VERSION (iOS: $IOS_BUILD, Android: $ANDROID_BUILD)"
```

---

## 🔄 CI/CD Pipeline Setup (Optional)

### GitHub Actions for Automated Builds

Create `.github/workflows/build.yml`:

```yaml
name: Build and Deploy

on:
  push:
    branches: [ main, release/* ]
    
jobs:
  build:
    runs-on: macos-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm install
      
      - name: TypeScript check
        run: npx tsc --noEmit
      
      - name: Login to Expo
        run: npx eas-cli login --non-interactive
        env:
          EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}
      
      - name: Build iOS
        run: npx eas build --platform ios --non-interactive
        if: contains(github.ref, 'main')
      
      - name: Build Android
        run: npx eas build --platform android --non-interactive
        if: contains(github.ref, 'main')
      
      - name: Publish to stores
        run: |
          npx eas submit --platform ios --latest
          npx eas submit --platform android --latest
        if: contains(github.ref, 'release/')
        env:
          APPLE_ID: ${{ secrets.APPLE_ID }}
          APPLE_ID_PASSWORD: ${{ secrets.APPLE_ID_PASSWORD }}
```

---

## 📋 Release Checklist

### Before Every Release

- [ ] TypeScript compiles (0 errors)
- [ ] All tests pass
- [ ] No console warnings or errors
- [ ] Feature testing complete
- [ ] Performance testing done
- [ ] Security review complete
- [ ] Privacy policy updated
- [ ] Release notes written
- [ ] Screenshots prepared
- [ ] Version numbers updated

### Build Process

- [ ] Clean build succeeds
- [ ] iOS build succeeds
- [ ] Android build succeeds
- [ ] Builds uploaded to app stores
- [ ] Build logs reviewed

### Store Submission

- [ ] App details correct
- [ ] Screenshots acceptable
- [ ] Pricing correct
- [ ] Category selected
- [ ] Content rating complete
- [ ] Privacy policy linked
- [ ] Release notes added

### Post-Launch

- [ ] Monitor for crashes
- [ ] Check user reviews
- [ ] Monitor error tracking (Sentry)
- [ ] Document issues found
- [ ] Plan next updates

---

## 🚨 Troubleshooting Build Issues

### iOS Build Fails

```bash
# Clear cache and retry
rm -rf ~/Library/Caches/eas-cli
eas build --platform ios --clean

# Verify certificates are valid
eas credentials show --platform ios

# Check logs
eas build:view BUILD_ID
```

### Android Build Fails

```bash
# Clear Gradle cache
cd android && ./gradlew clean && cd ..

# Verify keystore
keytool -list -v -keystore ~/smartmoveai-keystore.jks

# Rebuild
eas build --platform android --clean
```

### TypeScript Compilation Error

```bash
# Strict mode checking
npx tsc --strict --noEmit

# Fix errors
npx tsc --noEmit

# Install types if needed
npm install --save-dev @types/node

# Clean and rebuild
rm -rf node_modules
npm install
npx tsc --noEmit
```

### App Store Submission Rejected

Common reasons and fixes:

1. **Crash on launch**
   - Check device logs
   - Test on target iOS version
   - Review console errors

2. **Missing privacy policy**
   - Add privacy policy URL to app.json
   - Ensure policy is accessible

3. **Camera permission not explained**
   - Add description in app.json plugins
   - Explain why camera is needed

4. **Performance issues**
   - Profile with Xcode/Android Studio
   - Optimize heavy operations
   - Reduce memory footprint

---

## 📦 Build Output Files

### iOS Build Outputs

```
.ipa file (iOS app package)
  ├── Contains compiled Swift/Objective-C code
  ├── Includes resources (images, fonts)
  ├── Signed with developer certificate
  └── Ready for App Store submission

Submission details:
  ├── Build ID
  ├── Size
  ├── Creation date
  └── Status
```

### Android Build Outputs

```
.aab file (Android App Bundle)
  ├── Contains compiled Java bytecode
  ├── Includes resources and assets
  ├── Optimized for Google Play
  └── Play Store generates APKs for different devices

Or .apk file (direct app package):
  ├── Runnable on specific device
  ├── Includes all required resources
  ├── Single app file per architecture
  └── Larger file size than AAB
```

---

## 🔐 Security Best Practices

### During Build

- [ ] Never commit keystore files
- [ ] Never expose API keys in code
- [ ] Use environment variables for secrets
- [ ] Verify certificate signing
- [ ] Enable code obfuscation
- [ ] Check for hardcoded credentials

### Secrets Management

```bash
# Set environment variables for sensitive data
export EXPO_TOKEN=your_token_here
export APPLE_ID=your_email@icloud.com
export APPLE_ID_PASSWORD=your_password

# Or use .env file (git-ignored)
cat > .env << 'EOF'
EXPO_TOKEN=...
APPLE_ID=...
APPLE_ID_PASSWORD=...
EOF
```

### Git Ignore

```
# .gitignore
node_modules/
.env
*.jks
*.p8
*.p12
*.mobileprovision
/dist/
/build/
```

---

## 📊 Build Metrics & Monitoring

### Track These Metrics

| Metric | Target | Tool |
|--------|--------|------|
| Build time | < 30 min | EAS CLI |
| App size | < 100 MB | App Store Connect |
| Crash rate | < 0.1% | Sentry |
| Time to publish | < 5 days | App Store/Play Store |
| Review time | iOS: 1-2 days | Monitor submissions |
| Approval rate | First submission | Track rejections |

### Monitoring Dashboard

```bash
# View build history
eas build:list --limit 20

# View submission history
eas submit:list --limit 20

# Export metrics
eas build:list --json > builds.json
```

---

## 🔄 Rollback Procedure

If critical issues found after release:

```bash
# 1. Identify issue
# Check crash reports and user feedback

# 2. Fix in code
# Update source files
# Fix bug completely

# 3. Increment version
# Update version in app.json
# Increment build number

# 4. Build and test
npm install
npx tsc --noEmit
npm start
# Test on device

# 5. Build for platforms
eas build --platform ios
eas build --platform android

# 6. Submit to stores
eas submit --platform ios
eas submit --platform android

# 7. Mark as urgent update in store
# Add note: "Critical bug fix"
```

---

## 📚 Build Resources

- **EAS CLI Documentation**: https://docs.expo.dev/build/introduction/
- **Expo Config Schema**: https://docs.expo.dev/versions/latest/config/app/
- **iOS Build Guide**: https://docs.expo.dev/build/setup/
- **Android Build Guide**: https://docs.expo.dev/build/setup/
- **Troubleshooting**: https://docs.expo.dev/build/troubleshooting/

---

## ✅ Quick Reference

### Common Commands

```bash
# Development
npm start                      # Start dev server
npm run ios                    # Start for iOS
npm run android                # Start for Android

# Production
eas build --platform ios       # Build for App Store
eas build --platform android   # Build for Play Store
eas submit --platform ios      # Submit to App Store
eas submit --platform android  # Submit to Play Store

# Management
eas build:list                 # View build history
eas submit:list                # View submission history
eas credentials show            # Show signing credentials
```

### Version Number Examples

- **Initial Release**: 1.0.0
- **Bug Fix**: 1.0.1
- **New Features**: 1.1.0
- **Major Update**: 2.0.0

---

**Status**: Ready for Production Builds ✅
**Last Updated**: November 2025
