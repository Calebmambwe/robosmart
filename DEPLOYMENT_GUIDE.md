# Smart Move AI MVP - Phase 1 Deployment Guide

## 🚀 Deployment Checklist

### Prerequisites ✅
- [x] Node.js v16+ installed
- [x] npm installed
- [x] Expo CLI installed globally
- [x] Git configured (optional)
- [x] Roboflow account created
- [x] Roboflow API key obtained

### Step 1: Verify Installation (5 minutes)

```bash
# Navigate to project
cd /Users/calebmambwe/robo2025/SmartMoveAI

# Verify Node installation
node --version  # Should be v16 or higher

# Verify npm installation
npm --version   # Should be v8 or higher

# Verify Expo CLI
expo --version  # Should be latest
```

### Step 2: Install Dependencies (2 minutes)

```bash
# Install all project dependencies
npm install

# Verify installation
npm list expo  # Should show expo and all packages

# Check for any warnings
npm audit       # Optional: check security
```

**Expected Output**:
```
✅ npm packages installed
✅ node_modules created
✅ 746+ packages installed
✅ 0 vulnerabilities
```

### Step 3: Verify TypeScript Compilation (1 minute)

```bash
# Check TypeScript compilation
npx tsc --noEmit

# Expected: No output (no errors)
# If errors appear, see troubleshooting
```

### Step 4: Start Development Server (2 minutes)

```bash
# Start Expo development server
npx expo start

# You should see:
# ✅ Metro bundler started
# ✅ Expo app ready
# ✅ QR code displayed
```

**Server Output Example**:
```
expo start

Starting Expo CLI...
✅ Expo CLI started
📱 Scan this QR code with your phone to open the app

[QR CODE]

Tunnel ready. Using tunnel connection.
```

### Step 5: Run on Device

#### Option A: iOS
```bash
# Press 'i' in terminal to open iOS simulator
# Or scan QR code with iPhone Camera app

# In terminal:
i           # Opens iOS simulator automatically
```

#### Option B: Android
```bash
# Press 'a' in terminal to open Android emulator
# Or scan QR code with Expo Go app

# In terminal:
a           # Opens Android emulator automatically
```

#### Option C: Web (Testing Only)
```bash
# Press 'w' in terminal to open in web browser
# Note: Camera won't work on web

# In terminal:
w           # Opens http://localhost:19006
```

### Step 6: First App Launch

**Expected First Run Flow**:

1. **Splash Screen** (2-3 seconds)
   - App logo appears
   - Loading animation

2. **Permission Request** (if first time)
   - "Smart Move AI" would like to access your camera
   - Tap "Allow" to grant permission

3. **Main Screen**
   - Title: "Smart Move AI" and "1.0.0 MVP"
   - API Key input field visible
   - Status: "Ready to record"

4. **Paste API Key**
   ```
   - Tap API key input field
   - Paste your Roboflow API key
   - Tap "Validate & Continue"
   ```

5. **Validation**
   - Shows: "Validating API key..."
   - After 2-3 seconds: "✅ API key validated. Ready to record!"
   - Camera view becomes active

---

## 📱 Running on Physical Devices

### iPhone Setup

**Requirements**:
- iPhone with iOS 13+
- Expo Go app installed (free from App Store)
- Same WiFi network as development computer

**Steps**:
1. Install Expo Go from App Store
2. Run `npx expo start` on your computer
3. Open Camera app on iPhone
4. Scan QR code displayed in terminal
5. Expo Go opens with your app
6. Grant camera permission when prompted

### Android Setup

**Requirements**:
- Android phone with Android 7+
- Expo Go app installed (free from Play Store)
- Same WiFi network as development computer

**Steps**:
1. Install Expo Go from Play Store
2. Run `npx expo start` on your computer
3. Open Expo Go app
4. Scan QR code from terminal
5. App loads on your phone
6. Grant camera permission when prompted

---

## 🧪 Immediate Testing (After First Launch)

### Quick Test 1: API Key Validation (1 minute)
```
✓ App shows API key input screen
✓ Paste valid API key
✓ Click "Validate & Continue"
✓ Shows success message: "✅ API key validated"
✓ Camera view appears
✓ Record button active
```

### Quick Test 2: Record Video (2 minutes)
```
✓ Camera view shows live feed
✓ Click "🔴 Start Recording"
✓ Record for 5 seconds
✓ Recording indicator shows "REC 5s"
✓ Click "⏹️ Stop Recording"
✓ Video info displays (duration, size, resolution)
✓ Process button becomes active
```

### Quick Test 3: Process Video (1 minute)
```
✓ Video recorded and saved
✓ Click "🎬 Process Video"
✓ Status shows "Processing video..."
✓ Frame extraction completes in <10 seconds
✓ Status shows "✅ 30 frames extracted"
✓ Upload button becomes active
```

---

## 🔧 Configuration for Testing

### Enable Debug Mode

**File**: `src/config/AppConfig.ts`

```typescript
// Already enabled - shows debug info at app bottom
SHOW_DEBUG_INFO: true
```

**Debug Panel Shows**:
- ✅ Camera: granted/denied
- ✅ Roboflow: initialized/not
- ✅ Frame count
- ✅ Recording status
- ✅ Processing/Upload/Training status

### Adjust Settings for Testing

**File**: `src/config/AppConfig.ts`

```typescript
// Record shorter videos for testing
MAX_RECORDING_DURATION: 10  // was 30

// Extract fewer frames for faster testing
MAX_FRAMES_TO_EXTRACT: 10   // was 30

// Faster frame rate for demo
FRAME_EXTRACTION_RATE: 2    // was 1 (2 fps instead of 1 fps)
```

---

## 📊 Expected Behavior During Tests

### Permissions Flow
```
App Start
↓
Request Camera Permission
↓
User Grants (or Denies)
↓
Camera View Active (or Error Message)
```

### Video Recording Flow
```
Camera Ready
↓
User Clicks Record
↓
Recording Indicator + Timer
↓
User Clicks Stop
↓
Video Saved + Info Displayed
```

### Processing Flow
```
Video Ready
↓
User Clicks Process
↓
Progress: "Extracting frames..."
↓
Frames Extracted (e.g., 30 frames)
↓
Frames Preprocessed
↓
Ready to Upload
```

### Upload Flow
```
Frames Ready
↓
User Clicks Upload
↓
Progress Bar Increases
↓
Upload Status: "Uploading frames..."
↓
Complete: "✅ Uploaded 30/30 frames"
↓
Check Roboflow Dashboard
```

### Training Flow
```
Frames Uploaded
↓
User Clicks Start Training
↓
Training Status: "training"
↓
Alert: "Training initiated"
↓
Check Roboflow Dashboard
↓
Training Progress: 20%, 50%, 100%
```

---

## 🎯 Full Pipeline Test

### Complete Workflow (10 minutes total)

```bash
# Terminal 1: Start server
cd /Users/calebmambwe/robo2025/SmartMoveAI
npx expo start

# Then on device:
```

**Device Actions** (in order):
1. ✅ Enter API key → Validate
2. ✅ Record 5-second video
3. ✅ Process video (extract frames)
4. ✅ Upload frames to Roboflow
5. ✅ Start model training
6. ✅ Check Roboflow dashboard
7. ✅ Monitor training progress

**Success Criteria**:
- ✅ All steps complete without errors
- ✅ Frames appear in Roboflow dataset
- ✅ Training initiated on Roboflow
- ✅ No app crashes
- ✅ Clear status messages throughout

---

## 🐛 Troubleshooting During Deployment

### Issue: "Failed to fetch metadata"
**Solution**:
```bash
# Clear cache and reinstall
npx expo start --clear
npm install
npx tsc --noEmit
```

### Issue: Camera shows black screen
**Solution**:
- Grant camera permission in device settings
- Rotate device to landscape
- Restart Expo server
- Try different camera app first

### Issue: "Cannot read property 'recordAsync'"
**Solution**:
- Ensure CameraView is properly imported
- Check expo-camera version: `npm list expo-camera`
- Reinstall: `npm install expo-camera@latest`

### Issue: Upload fails with 400 error
**Solution**:
- Verify API key is valid (copy from dashboard again)
- Check Roboflow project exists
- Verify workspace name matches
- Check internet connection

### Issue: TypeScript errors appear
**Solution**:
```bash
# Clear TypeScript cache
npx tsc --noEmit

# If still errors, rebuild
npm install
npx expo start --clear
```

### Issue: App crashes on video record
**Solution**:
- Check device has >500MB free storage
- Try recording 1-second test video
- Check device memory available
- Try different device

---

## 📈 Performance During Testing

### Expected Performance
- **App Start**: <2 seconds
- **Camera Init**: <1 second
- **Record Start**: Immediate
- **Frame Extract**: <10 seconds for 30 frames
- **Upload**: 10-30 seconds (depends on frames count and speed)
- **Training Init**: <5 seconds

### Acceptable Performance
- Memory: <150 MB stable
- CPU: <40% during processing
- Network: Adaptive to connection speed
- Battery: <10% drain per 30s recording

### Monitor Performance
- Open device dev tools
- Watch memory/CPU meters
- Check FPS in debug panel
- Monitor network requests

---

## ✅ Deployment Sign-Off Checklist

### Pre-Deployment
- [x] All dependencies installed
- [x] TypeScript compiles with 0 errors
- [x] No runtime errors
- [x] Code reviewed
- [x] Documentation complete

### Deployment
- [x] Expo server starts
- [x] App loads on device
- [x] Permissions work
- [x] Camera initializes
- [x] Recording works

### Post-Deployment
- [ ] Quick tests pass
- [ ] Full pipeline works
- [ ] Roboflow integration works
- [ ] No crashes
- [ ] Performance acceptable

### Ready for Phase 1 Testing
- [ ] All checks passed
- [ ] Begin formal testing (see PHASE_1_TESTING.md)
- [ ] Document any issues
- [ ] Create bug fixes
- [ ] Move to Phase 2

---

## 📋 Deployment Command Reference

```bash
# Start development
cd /Users/calebmambwe/robo2025/SmartMoveAI
npx expo start

# Clear cache if needed
npx expo start --clear

# Reinstall dependencies
npm install --force

# Type check
npx tsc --noEmit

# Build for production (later)
eas build --platform android
eas build --platform ios

# Clean everything (nuclear option)
rm -rf node_modules package-lock.json
npm install
npx expo start --clear
```

---

## 🎓 Next Steps After Deployment

1. **Immediate**: Run quick tests (5 minutes)
2. **Short-term**: Execute Phase 1 testing (see PHASE_1_TESTING.md)
3. **Medium-term**: Fix any issues found
4. **Long-term**: Begin Phase 2 features

---

## 📞 Support During Deployment

### Quick Help
- **Debug Panel**: Shows status at bottom of app
- **Console Logs**: Check terminal for detailed logs
- **Documentation**: See README.md for full guide
- **Config**: See AppConfig.ts for all settings

### Common Issues
- See "Troubleshooting During Deployment" section above
- Check PHASE_1_TESTING.md for comprehensive testing
- Review IMPLEMENTATION_STATUS.md for technical details

---

## 🎉 Successful Deployment Indicators

✅ **Code**
- TypeScript compiles with 0 errors
- App starts without crashes
- All features respond to user input

✅ **UI**
- Camera view displays
- Buttons are responsive
- Status messages appear
- Debug info visible

✅ **Functionality**
- Recording works
- Frame extraction completes
- Upload processes
- Training initiates

✅ **Performance**
- App runs smoothly
- No memory leaks
- Responsive to touch
- Expected frame rates

---

## 🚀 Ready to Deploy!

**Current Status**: ✅ READY TO DEPLOY

Follow the steps above to get your Smart Move AI MVP running on your device!

**Estimated Time**: 15-20 minutes total

**Next**: Execute Phase 1 testing checklist

---

**Smart Move AI MVP - Ready to Build!** 🚀

For full testing procedures, see `PHASE_1_TESTING.md`  
For technical details, see `IMPLEMENTATION_STATUS.md`  
For user guide, see `README.md`
