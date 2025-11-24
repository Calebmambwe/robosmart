# Smart Move AI MVP - Quick Start

## 🚀 Get Started in 5 Minutes

### 1. Install Dependencies
```bash
cd /Users/calebmambwe/robo2025/SmartMoveAI
npm install
```

### 2. Get Roboflow API Key
1. Visit [Roboflow](https://roboflow.com)
2. Create free account
3. Create new project
4. Get API key from Settings → API Keys
5. Copy private API key

### 3. Start Development Server
```bash
npx expo start
```

### 4. Run on Device
- **iOS**: Press `i` in terminal or scan QR with iPhone camera
- **Android**: Press `a` in terminal or scan QR with Expo Go app
- **Web**: Press `w` in terminal

### 5. Use the App
1. Enter Roboflow API key → Click "Validate & Continue"
2. Record video → Click "🔴 Start Recording" → Record 5-10 seconds → Click "⏹️ Stop"
3. Process video → Click "🎬 Process Video" (extracts frames)
4. Upload to Roboflow → Click "📤 Upload Frames"
5. Train model → Click "🎯 Start Training"
6. Check Roboflow dashboard for results

---

## 📁 Project Files

```
SmartMoveAI/
├── App.tsx                        # Main app component
├── README.md                      # Full documentation
├── PHASE_1_TESTING.md            # Testing checklist
├── IMPLEMENTATION_STATUS.md      # Implementation details
├── QUICK_START.md                # This file
│
└── src/
    ├── config/AppConfig.ts       # Configuration
    ├── hooks/
    │   ├── useAppStore.ts        # State management
    │   └── useCamera.ts          # Camera logic
    ├── services/
    │   ├── RoboflowService.ts    # API integration
    │   └── VideoProcessor.ts     # Video processing
    ├── types/index.ts            # Type definitions
    └── utils/
        ├── constants.ts          # Constants
        └── helpers.ts            # Utility functions
```

---

## 🔑 Features

✅ **Video Recording** - Record up to 30 seconds of video  
✅ **Frame Extraction** - Process video into frames (1 fps)  
✅ **Roboflow Integration** - Upload frames to cloud dataset  
✅ **Model Training** - Trigger AI training on Roboflow  
✅ **Complete Pipeline** - Automated workflow from record to train  
✅ **State Management** - Zustand for app state  
✅ **Error Handling** - Comprehensive error recovery  
✅ **Persistent Storage** - Save API key between sessions  

---

## 🧪 Testing

See [PHASE_1_TESTING.md](./PHASE_1_TESTING.md) for comprehensive testing guide.

Quick tests:
- [ ] Camera permission grants
- [ ] Record 5-second video
- [ ] Extract frames
- [ ] Upload to Roboflow
- [ ] Check dashboard

---

## 🐛 Troubleshooting

### Camera shows black
- Grant camera permission
- Rotate device
- Restart app

### Upload fails
- Check API key valid
- Verify internet connection
- Check Roboflow project exists

### Training won't start
- Ensure dataset has images
- Wait for previous operations to complete
- Check Roboflow dashboard

---

## 📚 Learn More

- **Full Guide**: See [README.md](./README.md)
- **Testing**: See [PHASE_1_TESTING.md](./PHASE_1_TESTING.md)
- **Status**: See [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md)
- **Code**: Browse `src/` directory

---

## 🎯 Next Steps

1. **Install & Run** - Follow setup above
2. **Test Features** - Use testing checklist
3. **Check Dashboard** - Verify data on Roboflow
4. **Train Model** - Watch training progress
5. **Use API** - Download trained model

---

## 💡 Tips

- Use debug info at bottom of app for troubleshooting
- Check console for detailed logs
- Roboflow dashboard shows real-time upload status
- Training takes 15-30 minutes typically
- Can process multiple videos and batch upload

---

## 🆘 Help

**Debug Mode**: Enabled by default (shows status at bottom)

**Logs**: Check terminal/Expo console

**Issues**: Check troubleshooting section

**Questions**: See README.md documentation

---

**Ready to build with AI? 🚀**

Start with step 1 above and you'll be running in minutes!
