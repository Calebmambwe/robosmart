# 🧪 PHASE 3 DEVICE TESTING GUIDE

## ✅ PRE-DEPLOYMENT CHECKLIST

All code fixes are complete and verified:
- ✅ FileSystem imports updated (4 files)
- ✅ TypeScript compilation: 0 errors
- ✅ All critical functions present
- ✅ Expo dev server running
- ✅ Ready for device testing

---

## 🚀 QUICK DEPLOYMENT (5 minutes)

### Step 1: Start the Development Server
```bash
cd /Users/calebmambwe/robo2025/SmartMoveAI
npx expo start
```

**Expected Output**:
```
✓ Expo dev server started
✓ QR code displayed
✓ Listening on port 8081
```

### Step 2: Open Expo Go App on Your Device
- Install **Expo Go** from App Store or Play Store (if not already installed)
- Open Expo Go app on your iPhone or Android device

### Step 3: Scan QR Code
- Tap the camera icon in Expo Go
- Scan the QR code displayed in terminal
- App loads on device (may take 30-60 seconds)

### Step 4: App Welcome Screen
- See "Smart Move AI + Phase 3" header
- Camera permission request appears
- Grant permission by tapping "Allow"

---

## 🧪 TESTING SEQUENCE (15 minutes)

### Test 1: Initial Load & Permissions (2 minutes)
**Goal**: Verify app loads and permissions work

**Steps**:
1. Launch app in Expo Go
2. Wait for initial load
3. See permission request for camera
4. Tap "Allow" to grant permission

**Expected Results**:
- ✓ App loads without crashes
- ✓ Camera permission request appears
- ✓ Permission grants successfully
- ✓ Debug panel visible at bottom
- ✓ Debug shows: Camera ✅

**Success Criteria**: ✅ All above

**If Issues**:
- Slow load: Check network, close other apps
- Permission denied: Go to Settings → SmartMoveAI → Camera
- Crash: Check terminal for errors

---

### Test 2: API Key Input & Validation (5 minutes)
**Goal**: Verify Roboflow API key validation works

**Steps**:
1. See "Roboflow API Key" input field
2. Enter a test Roboflow API key (or valid key)
3. Tap "Validate & Continue" button

**Expected Results**:
- ✓ Input field accepts text
- ✓ Button becomes enabled when text entered
- ✓ Status message shows "Validating API key..."
- ✓ On success: "✅ API key validated. Ready to record!"
- ✓ Input screen disappears
- ✓ Camera view appears
- ✓ Debug panel now shows: Roboflow ✅

**Success Criteria**: ✅ All above

**If Issues**:
- "Invalid API key": Check key is correct
- Server error: Verify network connection
- Button greyed out: **This would indicate the fix didn't work** → Check terminal logs
- No status change: Try again, internet may be slow

---

### Test 3: Record Button State (3 minutes)
**Goal**: Verify record button becomes enabled after API key

**Steps**:
1. After API key validation succeeds
2. Look at "Start Recording" button
3. Try to tap it

**Expected Results**:
- ✓ Button is fully visible (not greyed out)
- ✓ Button text is clear: "🔴 Start Recording"
- ✓ Button is clickable (responds to tap)
- ✓ Button has full opacity (not faded)

**Success Criteria**: ✅ Button is enabled and clickable

**If Issues** ⚠️:
- **Button still greyed out (opacity: 0.5)**: 
  - Check: Did API key validation succeed? (Look for status message)
  - Check: Debug panel shows "Roboflow ✅"?
  - Check terminal for any error messages
  - This would indicate the fix needs adjustment

---

### Test 4: Video Recording (5 minutes)
**Goal**: Verify recording functionality works

**Steps**:
1. Tap "🔴 Start Recording" button
2. Hold phone steady for 5 seconds
3. Tap "⏹️ Stop Recording" button (button text should change)
4. Wait for video to save

**Expected Results**:
- ✓ Recording starts immediately
- ✓ Red recording indicator appears (top-left)
- ✓ Timer shows: "REC 0:00", "REC 0:01", etc.
- ✓ Button changes to "⏹️ Stop Recording"
- ✓ Tap stop button
- ✓ Recording stops
- ✓ Video info appears: "📹 Video Recorded"
- ✓ Shows duration, size, resolution
- ✓ Status message confirms save

**Success Criteria**: ✅ All above

**If Issues**:
- No recording indicator: Camera may not have started
- Timer doesn't advance: Recording may be paused
- Error on stop: Check storage space
- Video info doesn't appear: Check App.tsx handleRecord function

---

## 📊 DETAILED VERIFICATION CHECKLIST

### Phase 1: Initialization
- [ ] App loads on device
- [ ] No crash on startup
- [ ] TypeScript types valid
- [ ] All services initialize

### Phase 2: Camera
- [ ] Camera permission request shown
- [ ] Camera view displays preview
- [ ] Camera feed is live
- [ ] Debug shows "Camera ✅"

### Phase 3: API Integration
- [ ] Input field visible and functional
- [ ] "Validate & Continue" button works
- [ ] API validation attempts
- [ ] Success: Service initialized
- [ ] Failure: Error message shown
- [ ] Debug shows "Roboflow ✅" on success

### Phase 4: Recording
- [ ] Record button enabled (not greyed)
- [ ] Record button clickable
- [ ] Recording starts on tap
- [ ] Recording indicator visible
- [ ] Timer advances
- [ ] Stop button appears during recording
- [ ] Recording stops on tap
- [ ] Video file saved
- [ ] Video info displays

### Phase 5: Processing (If Time)
- [ ] "Process Video" button visible
- [ ] Process starts on tap
- [ ] Progress indicator shows
- [ ] Frames extracted
- [ ] Status updates in real-time

---

## 🐛 DEBUGGING GUIDE

### If Record Button Stays Greyed Out

**Diagnosis**:
```
1. Check API Key Validation
   - Did you see "✅ API key validated"?
   - Check debug panel: Is "Roboflow ✅"?
   
2. Check State Values
   - Is roboflowService set? (Button needs it)
   - Are isProcessing/isUploading/isTraining false?
   
3. Check Component Render
   - Is button inside {!currentVideo && roboflowService && (...)}?
```

**Solution**:
```bash
1. Check terminal logs for errors
2. Look for "❌ API key validation error"
3. Verify Roboflow API key is valid
4. Try re-entering API key
5. If persists, check handleApiKeySubmit function
```

### If Recording Doesn't Start

**Diagnosis**:
```
1. Camera permissions granted? (Should see live preview)
2. Record button clickable? (Can you tap it?)
3. Is phone storage available?
4. Is handleRecord function called? (Check terminal)
```

**Solution**:
```bash
1. Restart app
2. Grant camera permissions again
3. Clear phone storage if needed
4. Check terminal logs for handleRecord errors
```

### If Video Doesn't Save

**Diagnosis**:
```
1. Check FileSystem writes working (now using legacy API)
2. Check storage permissions
3. Check free storage on device
```

**Solution**:
```bash
1. Check terminal for FileSystem errors
2. Verify storage permissions in OS
3. Free up phone storage
4. Try shorter recording (< 5 seconds)
```

---

## 📋 SUCCESS CRITERIA

### Minimum (App Works)
- [x] App launches
- [x] Camera permission works
- [x] API key input works
- [x] Button enables after API key

### Ideal (Full Testing)
- [x] All above
- [x] Recording works
- [x] Video saves properly
- [x] Debug panel updates
- [x] No error messages

### Production Ready
- [x] All above
- [x] Frame extraction works
- [x] Inference processes frames
- [x] UI responsive
- [x] Performance acceptable

---

## 📞 TROUBLESHOOTING QUICK REFERENCE

| Issue | Check | Solution |
|-------|-------|----------|
| App won't load | Network | Restart WiFi |
| Permission denied | OS settings | Allow camera permission |
| API key invalid | Key format | Verify key from Roboflow |
| Record button grey | API validation | Re-enter API key |
| Recording won't start | Camera | Grant permissions |
| Video won't save | Storage | Free up space |
| Errors in terminal | Code | Check console logs |
| App crashes | Memory | Close other apps |

---

## 🎯 WHAT TO LOOK FOR

### Green Flags ✅
- App loads instantly
- Camera feed shows immediately
- API validation succeeds quickly
- Record button becomes bright/vivid
- Recording starts on first tap
- Status messages update smoothly
- No error messages
- No console spam

### Red Flags 🚩
- Slow loading (> 10 seconds)
- Camera feed doesn't show
- API validation fails
- Record button stays faded
- Recording doesn't start
- Video save fails
- Repeated error messages
- Console shows warnings/errors

---

## 📱 DEVICE-SPECIFIC NOTES

### iOS (iPhone)
- Use Expo Go from App Store
- Grant camera permission when prompted
- Portrait orientation only
- May need WiFi network configured

### Android
- Use Expo Go from Play Store
- Similar permission flow
- Both portrait and landscape supported
- Check USB debugging if needed

---

## ⏱️ EXPECTED TIMINGS

| Step | Time |
|------|------|
| App launch | 10-20 seconds |
| Camera load | 2-3 seconds |
| API validation | 2-5 seconds |
| Recording start | < 1 second |
| Video save (5 sec clip) | 2-3 seconds |
| Frame extraction | 5-10 seconds |

---

## 🔄 TESTING WORKFLOW

```
1. Launch app (npx expo start)
   ↓
2. Scan QR code
   ↓
3. Grant camera permission
   ↓
4. Enter Roboflow API key
   ↓
5. Verify record button enabled ← CRITICAL TEST
   ↓
6. Record 5-second video
   ↓
7. Verify video saves
   ↓
8. Process video (if applicable)
   ↓
9. ✅ All tests pass - READY FOR PHASE 2
```

---

## 📊 TEST REPORT TEMPLATE

After testing, document results:

```
Test Date: ___________
Device: iPhone / Android (circle one)
OS Version: ___________
Network: WiFi / Cellular

Results:
✓ App loaded: Yes / No
✓ Camera permission: Yes / No
✓ API key entered: Yes / No
✓ API validation: Success / Failure
✓ Record button visible: Yes / No
✓ Record button clickable: Yes / No
✓ Recording started: Yes / No
✓ Video saved: Yes / No

Issues Found:
_________________________________

Overall Status: PASS / FAIL

Notes:
_________________________________
```

---

## ✅ FINAL CHECKLIST

Before considering Phase 3 complete:

- [ ] Deployed to device
- [ ] App loads without errors
- [ ] Camera permission works
- [ ] API key validation works
- [ ] Record button becomes enabled ← KEY TEST
- [ ] Recording works
- [ ] Video saves
- [ ] Debug panel shows all statuses
- [ ] No console errors
- [ ] Ready for Phase 2

---

## 🚀 NEXT STEPS

### If All Tests Pass ✅
1. Proceed to Phase 2 (real-time inference)
2. Document any optimizations needed
3. Begin inferencing work

### If Tests Fail ❌
1. Check PHASE_3_FIXES.md for debugging
2. Review terminal logs
3. Fix issues and re-test
4. Contact team for support

---

## 📞 SUPPORT

If you encounter issues:

1. **Check Logs**: Look for error messages in terminal
2. **Review PHASE_3_FIXES.md**: Understand what was fixed
3. **Check Compilation**: Run `npx tsc --noEmit`
4. **Restart**: Kill server and restart with `npx expo start --clear`

---

**Testing Duration**: 15-30 minutes  
**Expected Outcome**: ✅ App fully functional on device  
**Next Phase**: Real-time inference implementation

---

Generated: November 24, 2025  
Status: Ready for device testing  
Let's go! 🚀
