# Phase 3 Quick Reference - 5 Minutes ⚡

## 🚀 Get Started Now

### 1. Start the App (30 seconds)
```bash
cd /Users/calebmambwe/robo2025/SmartMoveAI
npx expo start

# Press 'i' for iOS or 'a' for Android
# Or scan QR code with Expo Go app
```

### 2. Complete Setup (2 minutes)
1. Allow camera permission
2. Enter your Roboflow API key
3. Click "Validate & Continue"
4. See camera view

### 3. Record Video (30 seconds)
1. Click 🔴 **Start Recording**
2. Record for 5-30 seconds
3. Click ⏹️ **Stop Recording**
4. See video info (duration, size, resolution)

### 4. Process Video (1 minute)
1. Click 🎬 **Process Video**
2. Wait for frame extraction (~10 sec)
3. Wait for preprocessing
4. See "Phase 2: Real-Time Inference" tab appear

### 5. Run Inference (2 minutes)
1. Click 📥 **Download Model** (first time only)
2. Click 🔍 **Run Inference (N frames)**
3. Wait for processing
4. See predictions appear

### 6. Review Results (1 minute)
1. Adjust confidence slider (0-100%)
2. Navigate frames (← Prev / Next →)
3. Click 👁️ **Show Annotations** to see boxes
4. See statistics dashboard

---

## 🎯 Key Features at a Glance

| Feature | Location | Time |
|---------|----------|------|
| Record Video | Top button | 5-30s |
| Process Video | After recording | ~10s |
| Download Model | Phase 2 tab | 15-60s |
| Run Inference | Phase 2 tab | 30-120s |
| Confidence Control | Phase 2 tab | Instant |
| Frame Navigation | Phase 2 tab | Instant |
| Show Annotations | Phase 2 tab | Instant |
| Upload Frames | Bottom section | 10-30s |
| Train Model | Bottom section | Instant init |

---

## 🎨 Color Guide

- 🔴 **Red**: Record button
- 🟡 **Yellow**: Stop recording
- 🔵 **Blue**: Process/primary actions
- 🟢 **Green**: Training/success states
- 🟠 **Orange**: Model download
- 🟣 **Purple**: Inference/Phase 2
- ⚪ **Gray**: Disabled/inactive

---

## 📊 Debug Panel (Bottom)

Shows in real-time:
- 📷 Camera: ✅ or ❌
- 🌐 Roboflow: ✅ or ❌
- 🎞️ Frames: Count
- 🎯 Predictions: Count
- ⏱️ Inference Time: ms
- 🔴 Recording: 🔴 or ⭕
- ⚙️ Processing: ⏳ or ✓
- 🤖 Inferencing: 🤖 or ✓

---

## ⚙️ Settings (in AppConfig.ts)

```typescript
// Confidence threshold
INFERENCE_CONFIG.CONFIDENCE_THRESHOLD = 0.5  // 50%

// Model settings
MODEL_MANAGEMENT.MAX_MODELS = 3
MODEL_MANAGEMENT.MAX_MODEL_SIZE_MB = 500

// Video settings
VIDEO.MAX_FRAMES_TO_EXTRACT = 30
VIDEO.FRAME_EXTRACTION_RATE = 1  // fps
```

---

## 🐛 Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| "Camera permission denied" | Grant in device settings |
| "Invalid API key" | Copy from Roboflow dashboard |
| "No frames extracted" | Try recording longer video |
| "Inference failed" | Check internet connection |
| "Model download failed" | Verify free storage (500MB+) |
| "No predictions" | Check confidence threshold |
| "Annotations not showing" | Click "Show Annotations" button |

---

## 📱 File Structure

```
SmartMoveAI/
├── App.tsx                          ← Main Phase 3 app (1,072 lines)
├── src/
│   ├── hooks/
│   │   ├── useInference.ts         ← Run inference
│   │   ├── useModelManager.ts      ← Download models
│   │   └── useBatchProcessor.ts    ← Batch processing
│   ├── services/
│   │   ├── InferenceService.ts     ← Inference API
│   │   ├── ModelManager.ts         ← Model management
│   │   └── VideoProcessor.ts       ← Frame extraction
│   └── components/
│       └── AnnotationOverlay.tsx   ← Draw boxes
├── PHASE_3_INTEGRATION.md          ← Full docs
└── README.md                        ← Getting started
```

---

## 🚀 Pipeline Overview

```
Record Video
    ↓
Process Video (extract frames)
    ↓
🤖 Phase 2 Tab Appears
    ↓
Download Model (optional)
    ↓
Run Inference (all frames)
    ↓
Adjust Confidence Threshold
    ↓
Navigate Frames & Review
    ↓
View Annotations & Statistics
    ↓
Upload to Roboflow
    ↓
Train Model
```

---

## 💡 Pro Tips

1. **Record Videos Facing Objects**: Better detections
2. **Use Good Lighting**: Improves accuracy
3. **Adjust Confidence**: Higher = fewer boxes, Lower = more boxes
4. **Review Each Frame**: Check detection quality
5. **Test with Training Data**: Use objects from your dataset
6. **Keep Model Updated**: Download latest version
7. **Monitor Phone Memory**: Inference uses 150-250 MB
8. **Use WiFi**: Faster API calls

---

## ✅ Success Indicators

✅ App loads without errors  
✅ Camera view appears  
✅ Can record video  
✅ Can extract frames  
✅ Inference tab appears  
✅ Can run inference  
✅ See predictions count  
✅ Can navigate frames  
✅ Annotations show boxes  
✅ Statistics display correctly  

---

## 📈 Next Actions

1. **Immediate**: Test the full pipeline (10 mins)
2. **Short-term**: Record test videos with your objects
3. **Medium-term**: Refine model in Roboflow dashboard
4. **Long-term**: Deploy app to App Store

---

## 🎓 Learn More

- Full guide: `PHASE_3_INTEGRATION.md`
- Getting started: `README.md`
- Quick setup: `QUICK_START.md`
- API reference: `DEPLOYMENT_GUIDE.md`

---

**Ready? Start the app and run the pipeline!** 🚀

```bash
npx expo start
```

Press `i` for iOS or `a` for Android, then start recording! 📹✨
