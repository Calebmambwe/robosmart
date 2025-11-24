# Phase 4 - Deployment & App Store Setup Guide

**Status**: Phase 3 Complete - Ready for Phase 4 Planning
**Version**: 1.0
**Date**: November 2025
**Next Phase**: Deployment & Production Release

---

## 📋 Phase 4 Overview

Phase 4 focuses on preparing the Smart Move AI app for production deployment on both iOS App Store and Google Play Store.

### Timeline Estimate
- **Week 1-2**: Testing & bug fixes
- **Week 2-3**: App Store configuration
- **Week 3-4**: Submission & review
- **Week 4-5**: Production release & monitoring

### Success Criteria
- ✅ 0 TypeScript errors
- ✅ All tests passing
- ✅ Performance optimized
- ✅ App Store/Play Store ready
- ✅ Comprehensive documentation
- ✅ Error handling complete

---

## 🍎 iOS Deployment Setup

### Prerequisites

1. **Apple Developer Account**
   - Cost: $99/year
   - Signup: https://developer.apple.com/enroll/
   - Required for App Store submission

2. **Mac Requirements**
   - macOS 12.5+
   - Xcode 14+ (from App Store)
   - Command Line Tools: `xcode-select --install`

3. **Device Requirements**
   - iPhone running iOS 14.1+
   - Test device must be registered with Apple

### Step 1: Setup Xcode & Signing

```bash
# Install Xcode Command Line Tools
xcode-select --install

# Verify Xcode installation
xcode-select -p
# Should output: /Applications/Xcode.app/Contents/Developer

# Open Xcode and accept license
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -license accept
```

### Step 2: Configure App Signing

```bash
# Create signing certificate
# 1. Open Xcode
# 2. Go to Preferences (⌘,)
# 3. Accounts tab
# 4. Sign in with Apple ID
# 5. View Details → Create Certificate

# Or from command line:
# Generate Certificate Signing Request (CSR)
# 1. Open Keychain Access
# 2. Keychain Access → Certificate Assistant → Request Certificate
# 3. Enter email, common name, save to disk
```

### Step 3: Create App on App Store Connect

1. Visit https://appstoreconnect.apple.com
2. Click "My Apps"
3. Click "+" → "New App"
4. Fill in:
   - Platform: iOS
   - Name: "Smart Move AI"
   - Primary Language: English
   - Bundle ID: com.smartmoveai (unique identifier)
   - SKU: smartmoveai-001
   - User Access: Full Access

5. Click "Create"

### Step 4: Update Xcode Project

```bash
# In app.json, update iOS configuration:
{
  "ios": {
    "bundleIdentifier": "com.smartmoveai",
    "supportsTabletMode": true,
    "buildNumber": "1"
  }
}
```

### Step 5: Build for iOS

```bash
# Build for App Store
eas build --platform ios --auto-submit

# Or manually:
# 1. eas build --platform ios
# 2. Upload .ipa to App Store Connect
```

### Step 6: Submit to App Store

1. Go to App Store Connect
2. Fill in app details:
   - Description
   - Keywords
   - Category: Utilities or Photography
   - Pricing: Free
   - Rating: Age 4+

3. Upload screenshots:
   - 2436x1125px (for 5.8" iPhone)
   - 2208x1242px (for 6.5" iPhone)
   - 1242x2208px (standard)

4. Click "Submit for Review"
5. Apple reviews (typically 24-48 hours)
6. App published to App Store

---

## 🤖 Android Deployment Setup

### Prerequisites

1. **Google Play Developer Account**
   - Cost: $25 one-time fee
   - Signup: https://play.google.com/apps/publish/
   - Required for Play Store submission

2. **Android Requirements**
   - Android SDK (installed via Android Studio)
   - Java SDK 11+ (for build tools)
   - Device with Android 5.0+ (for testing)

3. **Build Tools**
   - Android Studio or command-line tools
   - Gradle (included with Android Studio)

### Step 1: Setup Android SDK

```bash
# Install Android Studio
# https://developer.android.com/studio

# Or install command-line tools
# https://developer.android.com/studio/command-line/sdkmanager

# Set up SDK paths in ~/.zshrc:
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$ANDROID_HOME/platform-tools:$PATH
export PATH=$ANDROID_HOME/tools:$PATH

# Reload shell
source ~/.zshrc

# Install required packages
sdkmanager "platforms;android-34" "build-tools;34.0.0"
```

### Step 2: Generate Keystore for Signing

```bash
# Create keystore file for signing APK/AAB
keytool -genkey -v -keystore ~/smartmoveai-keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias smartmoveai-key

# When prompted, enter:
# - Password: (secure password)
# - First/Last Name: "Smart Move AI"
# - Organization: "Your Company"
# - City: "Your City"
# - State: "Your State"
# - Country Code: "US"

# Verify keystore was created
ls -la ~/smartmoveai-keystore.jks
```

### Step 3: Create App on Google Play Console

1. Go to https://play.google.com/apps/publish/
2. Create new application
3. Fill in:
   - App name: "Smart Move AI"
   - Default language: English
   - App category: Photography
   - Content rating: Required questionnaire

### Step 4: Update app.json for Android

```json
{
  "android": {
    "package": "com.smartmoveai",
    "versionCode": 1,
    "adaptiveIcon": {
      "foregroundImage": "./assets/adaptive-icon.png",
      "backgroundColor": "#FFFFFF"
    },
    "permissions": [
      "CAMERA",
      "READ_EXTERNAL_STORAGE",
      "WRITE_EXTERNAL_STORAGE"
    ]
  }
}
```

### Step 5: Build for Android

```bash
# Build AAB (Android App Bundle) for Play Store
eas build --platform android

# Or with keystore signing:
eas build --platform android --auto-submit

# This creates .aab file for Play Store
```

### Step 6: Submit to Google Play Store

1. Go to Google Play Console
2. Select app → Production release
3. Click "Create new release"
4. Upload AAB file
5. Fill in release notes
6. Add screenshots:
   - 1080x1920px (portrait, minimum 2 required)
   - 1920x1080px (landscape)
7. Set pricing: Free
8. Review content rating questionnaire
9. Click "Review and roll out to production"

---

## 📝 App Store Listing Content

### App Description

```
Smart Move AI - Real-Time Object Detection for iOS & Android

Detect, analyze, and understand objects in real-time video.

Features:
• Record videos with device camera
• Extract frames at 20-30 FPS
• Run AI inference for real-time object detection
• View detection statistics and confidence scores
• Download pre-trained AI models
• Works completely on-device (no data sent to cloud)
• Support for hundreds of object types

Perfect for:
• Security monitoring
• Industrial inspection
• Wildlife observation
• Sports analysis
• Research and education

Powered by Roboflow AI Platform.
```

### Keywords

```
Object detection, Computer vision, AI, Machine learning, Video analysis, 
Camera, Real-time detection, Deep learning, Neural networks, Image recognition
```

### Screenshots

Screenshots should show:
1. Camera preview screen
2. Video recording interface
3. Frame extraction progress
4. Detection results with annotations
5. Statistics dashboard
6. Settings/configuration screen

### Support & Privacy

- Privacy Policy: [Link to privacy policy]
- Support Email: support@smartmoveai.com
- Website: https://smartmoveai.com (if applicable)

---

## 🔐 Security & Privacy Checklist

### Before Submission

- [ ] Privacy policy written and accessible
- [ ] Terms of service created
- [ ] Data collection disclosed
- [ ] No personal data stored without consent
- [ ] HTTPS enforced for API calls
- [ ] Sensitive data not logged
- [ ] API keys not exposed in client code
- [ ] Permissions only requested when needed
- [ ] No tracking without disclosure
- [ ] Compliance with GDPR/CCPA verified

### Privacy Policy Template

```
PRIVACY POLICY

Last Updated: [DATE]

1. INFORMATION WE COLLECT
   - Videos and frames collected by user
   - Device model and OS version
   - API usage statistics (anonymized)

2. HOW WE USE INFORMATION
   - To provide object detection service
   - To improve app performance
   - To track application errors

3. DATA STORAGE
   - All video processing happens on-device
   - No video data sent to servers
   - Model files stored locally on device
   - Results may be cached temporarily

4. THIRD PARTIES
   - Roboflow API for ML models
   - No data shared with third parties
   - See Roboflow privacy policy

5. SECURITY
   - End-to-end encryption for API calls
   - Secure storage for sensitive data
   - Regular security audits

6. USER RIGHTS
   - Users can delete data anytime
   - No long-term data retention
   - Users can opt-out of analytics

7. CONTACT
   Email: privacy@smartmoveai.com
```

---

## ✅ Pre-Submission Checklist

### Functionality
- [ ] App runs without crashes
- [ ] All features work as described
- [ ] No TypeScript errors
- [ ] Camera permission handling works
- [ ] Video recording works
- [ ] Frame extraction works
- [ ] Inference completes successfully
- [ ] Results display correctly
- [ ] UI is responsive and smooth

### Performance
- [ ] App starts in < 5 seconds
- [ ] Recording doesn't freeze UI
- [ ] Inference doesn't crash on low-memory devices
- [ ] Battery drain is acceptable
- [ ] No memory leaks (tested for 30+ minutes)
- [ ] Frame rate stays > 20 FPS

### UX/UI
- [ ] All buttons are tappable and responsive
- [ ] Text is readable (min 14pt)
- [ ] Icons are clear and meaningful
- [ ] Loading indicators show progress
- [ ] Error messages are helpful
- [ ] App works in portrait mode
- [ ] Layout works on all screen sizes

### Content
- [ ] App description is accurate
- [ ] Screenshots are clear and representative
- [ ] Keywords are relevant
- [ ] Contact info is correct
- [ ] Privacy policy is complete
- [ ] No inappropriate content
- [ ] No copyright violations

### Technical
- [ ] Minimum OS version set correctly
- [ ] All permissions declared
- [ ] No hardcoded API keys
- [ ] No test/debug code visible
- [ ] Code is production-ready
- [ ] Dependencies are up-to-date
- [ ] No warnings in build output

---

## 🚀 Release Process

### Day 1: Final Testing
```bash
# Run comprehensive tests
npm test

# Build for both platforms
eas build --platform ios
eas build --platform android

# Test on real devices
# Run through entire feature workflow
```

### Day 2: Build & Sign
```bash
# Create production builds
eas build --platform ios --auto-submit
eas build --platform android --auto-submit

# Builds are automatically uploaded to stores
# Check status on App Store Connect / Google Play Console
```

### Day 3: Review & Submit
- Review app details on both stores
- Upload promotional materials if needed
- Submit for review
- Wait for Apple/Google approval (24-48 hours)

### Day 4-5: Monitoring
- Monitor for crash reports
- Check user reviews
- Respond to initial feedback
- Plan first update if needed

---

## 📊 Versioning Strategy

### Version Number Format: `MAJOR.MINOR.PATCH`

**Example**: `1.0.0`

- **MAJOR** (1): Breaking changes, new features
- **MINOR** (0): New features, backward compatible
- **PATCH** (0): Bug fixes, minor improvements

### Version Updates

```json
// In app.json
{
  "expo": {
    "version": "1.0.0"
  },
  "ios": {
    "buildNumber": "1"
  },
  "android": {
    "versionCode": 1
  }
}
```

### Release Schedule

- **v1.0.0**: Initial release (MVP)
- **v1.1.0**: User feedback improvements (2-4 weeks)
- **v1.2.0**: New features (4-8 weeks)
- **v2.0.0**: Major redesign (3+ months)

---

## 📈 Post-Launch Monitoring

### Metrics to Track

1. **Performance**
   - Crash rate (should be < 0.1%)
   - Average session duration
   - Frame rate consistency
   - Memory usage patterns

2. **User Engagement**
   - Daily active users (DAU)
   - Monthly active users (MAU)
   - Feature usage statistics
   - Retention rates

3. **Quality**
   - User ratings (target: 4.0+)
   - Top crash reports
   - Most common errors
   - User feedback themes

### Tools

- Sentry: Error tracking (https://sentry.io)
- Firebase Analytics: User analytics
- App Store Analytics: Download/rating data
- Google Play Console: Performance metrics

### Response Plan

| Severity | Response Time | Action |
|----------|---------------|--------|
| Critical (app crashes) | 24 hours | Emergency patch |
| High (major feature broken) | 48 hours | Hotfix release |
| Medium (minor bugs) | 1 week | Next release |
| Low (UX improvements) | 2 weeks | Plan update |

---

## 🔄 Update Process

### For Bug Fixes

```bash
# 1. Update version patch
# In app.json: "version": "1.0.1"

# 2. Build and test
eas build --platform ios
eas build --platform android

# 3. Submit to stores
eas submit --platform ios --latest
eas submit --platform android --latest

# 4. Stores approve and publish
# iOS: 24-48 hours
# Android: 2-4 hours
```

### For New Features

```bash
# 1. Develop and test feature
# 2. Update version minor
# In app.json: "version": "1.1.0"

# 3. Update release notes
# 4. Build and test thoroughly
# 5. Submit to stores
# 6. Monitor for issues
```

---

## 📞 Support & Feedback

### Support Channels

1. **Email**: support@smartmoveai.com
2. **GitHub Issues**: [GitHub repository]
3. **In-App Feedback**: Leave review on store

### Feedback Collection

- Monitor App Store/Play Store reviews
- Track user ratings over time
- Collect crash reports
- Analyze feature usage data
- Monthly user survey (optional)

### Response Strategy

- Acknowledge reviews within 48 hours
- Thank users for positive feedback
- Address concerns in negative reviews
- Commit to fixes for bugs
- Plan requested features

---

## 📋 Post-Launch Deliverables

### Week 1-2
- [ ] Monitoring dashboard setup
- [ ] Crash report analysis
- [ ] Initial user feedback collected
- [ ] Bug fix prioritization

### Week 3-4
- [ ] First patch released (if needed)
- [ ] Performance optimization done
- [ ] User documentation expanded
- [ ] Community feedback addressed

### Month 2
- [ ] First feature update planned
- [ ] Analytics dashboard implemented
- [ ] Support processes established
- [ ] Marketing materials created

---

## 🎯 Success Metrics

### Targets for Phase 4

| Metric | Target |
|--------|--------|
| App Store Approval | ✅ First submission |
| Play Store Approval | ✅ First submission |
| Launch Rating | 3.5+ stars |
| Crash Rate | < 0.1% |
| First Week Users | 100+ |
| First Month Users | 500+ |
| Review Response | < 48 hours |

---

## 📚 Additional Resources

- **Expo Publishing**: https://docs.expo.dev/submit/introduction/
- **App Store Guidelines**: https://developer.apple.com/app-store/review/guidelines/
- **Play Store Guidelines**: https://play.google.com/about/developer-content-policy/
- **GDPR Compliance**: https://gdpr.eu/
- **App Security**: https://owasp.org/www-project-mobile-top-10/

---

## Next Steps

1. ✅ Complete Phase 3 testing (current)
2. ⏳ Configure app signing certificates
3. ⏳ Create app listings (descriptions, screenshots, keywords)
4. ⏳ Write privacy policy and terms
5. ⏳ Build for iOS and Android
6. ⏳ Submit to App Store Connect and Google Play Console
7. ⏳ Monitor submissions and respond to feedback
8. ⏳ Publish to stores after approval

---

**Current Status**: Phase 3 Complete ✅
**Next Phase**: Phase 4 - Deployment (Begin when Phase 3 testing complete)

Generated: November 2025
