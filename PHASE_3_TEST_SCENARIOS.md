# Phase 3 Testing Scenarios & Test Cases

**Version**: 1.0
**Status**: Ready for Testing
**Last Updated**: January 2025

---

## 📋 Test Case Format

Each test case includes:
- **ID**: Unique identifier
- **Feature**: Which component/feature is being tested
- **Preconditions**: What must be true before test
- **Steps**: Sequential actions to perform
- **Expected Result**: What should happen
- **Pass/Fail Criteria**: How to determine success
- **Priority**: Critical/High/Medium/Low

---

## 🎥 Phase 1: Video Recording & Frame Extraction Tests

### TC-P1-001: App Initialization
**Priority**: Critical
**Feature**: App startup and permission handling

**Preconditions**:
- Fresh app install or first launch
- Camera permission not yet granted

**Steps**:
1. Launch Smart Move AI app
2. Wait for app to fully load
3. Observe permission prompts

**Expected Result**:
- App starts without crashes
- Camera permission prompt appears
- "Ready to record" status message shown
- All UI elements render correctly

**Pass/Fail**: PASS if all steps complete without errors

---

### TC-P1-002: Camera Permission Grant
**Priority**: Critical
**Feature**: Camera permission handling

**Preconditions**:
- App is running
- Camera permission prompt visible

**Steps**:
1. Tap "Allow" on camera permission prompt
2. Wait for camera feed to load
3. Observe live camera preview

**Expected Result**:
- Permission granted
- Camera preview appears
- Live video stream is smooth
- No crashes or errors

**Pass/Fail**: PASS if camera feed displays correctly

---

### TC-P1-003: Video Recording Start
**Priority**: Critical
**Feature**: Video recording initiation

**Preconditions**:
- App is running
- Camera permissions granted
- Camera preview is visible

**Steps**:
1. Observe "Record Video" button
2. Tap "Record Video" button
3. Wait 3 seconds
4. Observe recording indicator

**Expected Result**:
- Button text changes to "Stop Recording"
- Recording timer starts counting up
- Red recording indicator appears
- Video frames are being captured

**Pass/Fail**: PASS if recording starts and timer updates

---

### TC-P1-004: Video Recording Duration
**Priority**: High
**Feature**: Video length tracking

**Preconditions**:
- Video recording is in progress
- Timer is visible

**Steps**:
1. Let video record for 10 seconds
2. Observe timer increments
3. Count seconds and compare with timer

**Expected Result**:
- Timer accurately tracks recording duration
- Timer updates every second
- Format is MM:SS or similar

**Pass/Fail**: PASS if timer matches actual elapsed time

---

### TC-P1-005: Video Recording Stop
**Priority**: Critical
**Feature**: Video recording termination

**Preconditions**:
- Video is currently recording
- Timer is counting up

**Steps**:
1. Tap "Stop Recording" button
2. Wait 2 seconds for processing
3. Observe status message

**Expected Result**:
- Button text changes back to "Record Video"
- Timer stops
- Status shows video file information
- No errors appear

**Pass/Fail**: PASS if recording stops and status updates

---

### TC-P1-006: Frame Extraction Progress
**Priority**: High
**Feature**: Frame extraction from video

**Preconditions**:
- Video has been recorded and stopped
- Status message shows video file info

**Steps**:
1. Observe "Extract Frames" button
2. Tap "Extract Frames" button
3. Watch for progress indicator
4. Wait for extraction to complete

**Expected Result**:
- Progress bar appears showing extraction progress
- Status updates with frame count
- Extraction completes without errors
- Frame count is reasonable (e.g., 150+ for 5-second video)

**Pass/Fail**: PASS if frames extracted and count displayed

---

### TC-P1-007: Frame Count Validation
**Priority**: Medium
**Feature**: Correct frame extraction calculation

**Preconditions**:
- Frames have been extracted
- Frame count is displayed

**Steps**:
1. Note recording duration (e.g., 5 seconds)
2. Note frame count (e.g., 150 frames)
3. Calculate FPS: frames / duration
4. Verify FPS is reasonable (20-30 FPS typical)

**Expected Result**:
- Frame count = recording duration × frame rate
- FPS is between 15 and 30
- No missing or duplicate frames in extraction

**Pass/Fail**: PASS if frame count is accurate

---

### TC-P1-008: Multiple Recordings
**Priority**: Medium
**Feature**: Sequential recording capability

**Preconditions**:
- First recording has been extracted
- App is ready for new recording

**Steps**:
1. Tap "Record Video" again
2. Record for 5 seconds
3. Tap "Stop Recording"
4. Extract frames from new recording

**Expected Result**:
- New recording overwrites previous video file
- Frame extraction works on new video
- No errors or conflicts
- New frame count is accurate

**Pass/Fail**: PASS if second recording works correctly

---

## 🤖 Phase 2: AI Inference & Model Management Tests

### TC-P2-001: API Key Input
**Priority**: Critical
**Feature**: Roboflow API key configuration

**Preconditions**:
- Frames have been extracted
- App shows API key input field

**Steps**:
1. Click API key input field
2. Type valid Roboflow API key
3. Tap somewhere else or press Enter
4. Observe status message

**Expected Result**:
- Input field accepts text
- API key is stored in state
- Status shows "API key set" or similar
- No validation errors for valid key format

**Pass/Fail**: PASS if API key is accepted and stored

---

### TC-P2-002: Model Download
**Priority**: Critical
**Feature**: AI model download from Roboflow

**Preconditions**:
- Valid Roboflow API key has been entered
- Device has internet connection
- Download Model button is visible

**Steps**:
1. Click "Download Model" button
2. Observe progress indicator
3. Wait for download to complete (1-5 minutes)
4. Observe completion status

**Expected Result**:
- Progress bar appears
- Download progresses to 100%
- Status shows "Model downloaded"
- Button is disabled during download
- Download completes without errors

**Pass/Fail**: PASS if model downloads successfully

---

### TC-P2-003: Model Download Progress
**Priority**: High
**Feature**: Download progress tracking accuracy

**Preconditions**:
- Download is in progress
- Progress bar is visible

**Steps**:
1. Observe progress bar at 0%
2. Wait 30 seconds
3. Observe progress bar increases
4. Wait until completion

**Expected Result**:
- Progress bar starts at 0%
- Progress increases smoothly
- No sudden jumps or resets
- Completes at 100%

**Pass/Fail**: PASS if progress tracking is smooth and accurate

---

### TC-P2-004: Run Inference
**Priority**: Critical
**Feature**: Execute AI inference on video frames

**Preconditions**:
- Model has been successfully downloaded
- Frames are extracted and ready
- Run Inference button is visible

**Steps**:
1. Click "Run Inference" button
2. Wait for batch processing to start
3. Observe progress indicator
4. Wait for processing to complete (1-10 minutes depending on frame count)
5. Observe results

**Expected Result**:
- Processing starts immediately
- Progress updates show current frame
- Processing completes without errors
- Detection statistics appear
- Results show object classes detected

**Pass/Fail**: PASS if inference completes and shows results

---

### TC-P2-005: Detection Statistics
**Priority**: High
**Feature**: Inference results and statistics

**Preconditions**:
- Inference has completed successfully
- Detection stats panel is visible

**Steps**:
1. Observe statistics display
2. Note "Total Detections" count
3. Note "Average Confidence" percentage
4. Note "Classes Found" list

**Expected Result**:
- Total Detections > 0 (if objects were in video)
- Average Confidence is between 0-100%
- At least one object class is detected
- Statistics are numerically sensible

**Pass/Fail**: PASS if stats are displayed and reasonable

---

### TC-P2-006: Confidence Threshold Control
**Priority**: High
**Feature**: Adjust detection confidence threshold

**Preconditions**:
- Inference has completed
- Confidence threshold control is visible
- Current threshold shows (e.g., 50%)

**Steps**:
1. Observe current threshold value
2. Click "+" button to increase threshold
3. Observe threshold value increases
4. Click "-" button to decrease threshold
5. Observe threshold value decreases

**Expected Result**:
- Threshold increases/decreases by 5-10% per click
- Threshold stays within 0-100% range
- Visual indicator (progress bar) updates
- Detection count updates based on new threshold

**Pass/Fail**: PASS if threshold adjusts correctly

---

### TC-P2-007: Annotation Display Toggle
**Priority**: High
**Feature**: Show/hide detection annotations

**Preconditions**:
- Inference has completed
- Annotations are available
- Annotation overlay is visible
- Toggle button is available

**Steps**:
1. Click "Show Annotations" or similar toggle
2. Observe annotations appear on video frames
3. Click toggle again to hide
4. Observe annotations disappear

**Expected Result**:
- Toggle works bidirectionally
- Annotations show bounding boxes with labels
- Annotations hide when toggled off
- UI is responsive to toggle action

**Pass/Fail**: PASS if toggle works correctly

---

### TC-P2-008: Frame Navigation
**Priority**: Medium
**Feature**: Navigate between video frames

**Preconditions**:
- Inference has completed
- Frame navigator controls are visible
- Multiple frames are available

**Steps**:
1. Observe current frame number (e.g., "Frame 1 of 150")
2. Click "Next Frame" button
3. Observe frame number increments
4. Click "Previous Frame" button
5. Observe frame number decrements

**Expected Result**:
- Previous button disabled on first frame
- Next button disabled on last frame
- Frame counter accurate
- Annotations update for selected frame
- Statistics update for selected frame

**Pass/Fail**: PASS if frame navigation works correctly

---

### TC-P2-009: Annotation Accuracy
**Priority**: High
**Feature**: Detect objects correctly in video

**Preconditions**:
- Inference has completed
- Annotations are visible
- Video contains identifiable objects (e.g., people, vehicles)

**Steps**:
1. Display first frame with annotations
2. Visually verify detected objects
3. Navigate to 3-4 different frames
4. Verify annotations match visible objects
5. Check bounding box accuracy

**Expected Result**:
- Detected objects are visible in frame
- Bounding boxes are reasonably positioned
- Labels are appropriate for visible objects
- Most objects are detected (not all may be detected depending on model)
- Detections are consistent across frames

**Pass/Fail**: PASS if annotations are accurate and reasonable

---

## 🎨 Phase 3: UI Integration & User Experience Tests

### TC-P3-001: UI Responsiveness
**Priority**: High
**Feature**: UI does not freeze during operations

**Preconditions**:
- App is running
- Inference is in progress or just completed

**Steps**:
1. Start long-running operation (e.g., inference)
2. While operation runs, try to scroll UI
3. Try to tap buttons
4. Try to interact with other elements

**Expected Result**:
- UI remains responsive
- Scrolling is smooth
- Buttons respond immediately to taps
- No freezing or hanging
- Operations run in background without blocking UI

**Pass/Fail**: PASS if UI remains responsive

---

### TC-P3-002: Error Handling - Invalid API Key
**Priority**: High
**Feature**: Graceful error handling

**Preconditions**:
- App is running
- Invalid API key entered (e.g., "invalid_key_123")

**Steps**:
1. Enter invalid API key
2. Click "Download Model"
3. Wait for error response

**Expected Result**:
- Error message appears explaining problem
- No crash or unhandled exception
- Helpful message suggests solution (e.g., "Check API key")
- User can retry with correct key

**Pass/Fail**: PASS if error handled gracefully

---

### TC-P3-003: Error Handling - No Internet
**Priority**: High
**Feature**: Offline error handling

**Preconditions**:
- App is running
- Device internet is disabled

**Steps**:
1. Disable WiFi and cellular data
2. Click "Download Model" or "Run Inference"
3. Wait for timeout

**Expected Result**:
- Clear error message appears
- Message indicates network issue
- No crash or infinite loading
- User can retry when online

**Pass/Fail**: PASS if network error handled gracefully

---

### TC-P3-004: Loading Indicators
**Priority**: Medium
**Feature**: Visual feedback during operations

**Preconditions**:
- App is running
- About to start long operation

**Steps**:
1. Click button that starts long operation
2. Observe loading indicator
3. Wait for operation to complete
4. Observe loading indicator disappears

**Expected Result**:
- Loading spinner/indicator appears immediately
- Indicator is clearly visible
- Indicator continues while operation runs
- Indicator disappears when done
- Status text updates during operation

**Pass/Fail**: PASS if loading feedback is clear

---

### TC-P3-005: Status Messages
**Priority**: Medium
**Feature**: Informative status updates

**Preconditions**:
- App is running
- Various operations in progress

**Steps**:
1. Perform recording operation
2. Observe status message
3. Perform frame extraction
4. Observe status updates
5. Perform inference
6. Observe final status

**Expected Result**:
- Status message appears after each major operation
- Messages are clear and informative
- Messages update in real-time
- No cryptic error codes
- User understands what's happening

**Pass/Fail**: PASS if status messages are clear and helpful

---

### TC-P3-006: Memory Usage
**Priority**: High
**Feature**: No memory leaks during operation

**Preconditions**:
- App is running
- Developer console/memory monitor available

**Steps**:
1. Record video and extract frames
2. Note memory usage
3. Run inference
4. Note memory usage
5. Wait 1 minute after inference completes
6. Note memory usage again

**Expected Result**:
- Memory usage increases during operations
- Memory is released after operations complete
- Final memory usage similar to after extraction
- No continuous memory growth
- App doesn't crash due to memory

**Pass/Fail**: PASS if memory is managed properly

---

### TC-P3-007: Long Operation Timeout
**Priority**: Medium
**Feature**: Operations complete in reasonable time

**Preconditions**:
- Video with 100+ frames is ready
- Model is downloaded

**Steps**:
1. Click "Run Inference"
2. Note start time
3. Wait for completion
4. Note end time
5. Calculate elapsed time

**Expected Result**:
- Inference completes within 5-15 minutes for typical video
- No timeout errors
- Operation is responsive during execution
- Results are accurate

**Pass/Fail**: PASS if operation completes in reasonable time

---

## 🔧 Regression & Edge Case Tests

### TC-REG-001: Rapid Button Clicks
**Priority**: Medium
**Feature**: App handles rapid user input

**Preconditions**:
- App is running
- Recording has completed

**Steps**:
1. Rapidly click "Extract Frames" multiple times
2. Wait for processing to complete
3. Observe results

**Expected Result**:
- App doesn't crash
- Only one extraction operation runs
- Later clicks are ignored or queued
- Final result is correct

**Pass/Fail**: PASS if no crashes or duplicate operations

---

### TC-REG-002: Long Video Recording
**Priority**: Medium
**Feature**: Handle extended video recordings

**Preconditions**:
- App is running
- Sufficient device storage available

**Steps**:
1. Record video for 2 minutes
2. Stop recording
3. Extract frames
4. Run inference

**Expected Result**:
- Recording completes without issues
- Frame extraction handles 3000+ frames
- Inference processes all frames
- No memory crashes
- Results are accurate

**Pass/Fail**: PASS if long video is fully processed

---

### TC-REG-003: State Persistence
**Priority**: Medium
**Feature**: App state preserved during operations

**Preconditions**:
- Inference is running

**Steps**:
1. Close app (background) during inference
2. Reopen app
3. Observe app state

**Expected Result**:
- App recovers gracefully
- Previous state is maintained or reset appropriately
- No crashes when reopening
- User can continue operations

**Pass/Fail**: PASS if app recovers without crashing

---

### TC-REG-004: Concurrent Processes
**Priority**: Low
**Feature**: Handle simultaneous operations

**Preconditions**:
- App is running
- Inference is in progress

**Steps**:
1. While inference runs, tap "Record Video"
2. Record for 5 seconds
3. Stop recording
4. Wait for both operations to complete

**Expected Result**:
- Both operations complete without conflicts
- No data corruption
- Results are accurate for both operations
- No crashes or crashes

**Pass/Fail**: PASS if concurrent operations handled safely

---

## 📊 Performance & Optimization Tests

### TC-PERF-001: Frame Extraction Speed
**Priority**: High
**Feature**: Measure frame extraction performance

**Preconditions**:
- Video with 150 frames available
- Timestamps available

**Steps**:
1. Note start time
2. Click "Extract Frames"
3. Wait for completion
4. Note end time
5. Calculate: frames extracted per second

**Expected Result**:
- Extraction completes in < 5 seconds for 150 frames
- Throughput > 30 frames/second
- No quality loss in extracted frames

**Pass/Fail**: PASS if extraction speed is acceptable

---

### TC-PERF-002: Inference Speed
**Priority**: High
**Feature**: Measure inference latency

**Preconditions**:
- Model downloaded
- 50 frames ready for inference

**Steps**:
1. Note start time
2. Click "Run Inference"
3. Wait for completion
4. Note end time
5. Calculate: ms per frame

**Expected Result**:
- 50 frames process in < 5 minutes
- Average < 5 seconds per frame
- Latency is consistent frame-to-frame

**Pass/Fail**: PASS if inference speed meets expectations

---

### TC-PERF-003: UI Frame Rate
**Priority**: Medium
**Feature**: Measure UI responsiveness

**Preconditions**:
- App is displaying frames with annotations

**Steps**:
1. Enable frame rate monitor (if available)
2. Navigate frames with annotations
3. Scroll UI
4. Observe frame rate

**Expected Result**:
- UI maintains 30+ FPS during normal navigation
- No stuttering or jank
- Smooth scrolling and animations

**Pass/Fail**: PASS if UI frame rate is smooth

---

## ✅ Test Execution Checklist

Use this checklist to track test progress:

### Phase 1 Tests
- [ ] TC-P1-001: App Initialization
- [ ] TC-P1-002: Camera Permission
- [ ] TC-P1-003: Recording Start
- [ ] TC-P1-004: Recording Duration
- [ ] TC-P1-005: Recording Stop
- [ ] TC-P1-006: Frame Extraction
- [ ] TC-P1-007: Frame Count
- [ ] TC-P1-008: Multiple Recordings

### Phase 2 Tests
- [ ] TC-P2-001: API Key Input
- [ ] TC-P2-002: Model Download
- [ ] TC-P2-003: Download Progress
- [ ] TC-P2-004: Run Inference
- [ ] TC-P2-005: Detection Stats
- [ ] TC-P2-006: Confidence Threshold
- [ ] TC-P2-007: Annotation Toggle
- [ ] TC-P2-008: Frame Navigation
- [ ] TC-P2-009: Annotation Accuracy

### Phase 3 Tests
- [ ] TC-P3-001: UI Responsiveness
- [ ] TC-P3-002: Error Handling (Invalid Key)
- [ ] TC-P3-003: Error Handling (No Internet)
- [ ] TC-P3-004: Loading Indicators
- [ ] TC-P3-005: Status Messages
- [ ] TC-P3-006: Memory Usage
- [ ] TC-P3-007: Long Operation Timeout

### Regression Tests
- [ ] TC-REG-001: Rapid Button Clicks
- [ ] TC-REG-002: Long Video Recording
- [ ] TC-REG-003: State Persistence
- [ ] TC-REG-004: Concurrent Processes

### Performance Tests
- [ ] TC-PERF-001: Frame Extraction Speed
- [ ] TC-PERF-002: Inference Speed
- [ ] TC-PERF-003: UI Frame Rate

---

## 📝 Test Report Template

For each test, record:
- Test ID
- Device (iOS/Android, model, OS version)
- Result (PASS/FAIL)
- Duration (if applicable)
- Notes (errors, unexpected behavior)
- Screenshots/videos (if available)

**Example**:
```
Test ID: TC-P1-001
Device: iPhone 13, iOS 16.2
Result: PASS
Duration: 5s
Notes: App started cleanly, no crashes
```

---

## 🎯 Test Success Criteria

**Phase 3 is ready for next phase when**:
- ✅ All Critical tests: PASS
- ✅ All High priority tests: PASS
- ✅ At least 80% of Medium tests: PASS
- ✅ No unresolved crashes or hangs
- ✅ All major features working
- ✅ Performance acceptable

---

Generated: January 2025
Ready for Testing ✅
