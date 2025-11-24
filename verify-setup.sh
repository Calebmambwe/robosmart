#!/bin/bash
# Phase 3 Environment Verification Script
# Run this to verify your development environment is ready for testing

echo "🔍 Smart Move AI - Phase 3 Environment Verification"
echo "=================================================="
echo ""

# Check Node.js
echo "📦 Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
else
    echo "❌ Node.js not found. Install from https://nodejs.org"
fi

# Check npm
echo ""
echo "📦 Checking npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm: $NPM_VERSION"
else
    echo "❌ npm not found. Install Node.js which includes npm"
fi

# Check Expo CLI
echo ""
echo "📱 Checking Expo CLI..."
if command -v expo &> /dev/null; then
    EXPO_VERSION=$(expo --version 2>/dev/null || echo "installed")
    echo "✅ Expo CLI: $EXPO_VERSION"
else
    echo "⚠️  Expo CLI not found globally"
    echo "   Run: npm install -g expo-cli"
fi

# Check project dependencies
echo ""
echo "📦 Checking project dependencies..."
if [ -d "node_modules" ]; then
    echo "✅ node_modules directory exists"
else
    echo "❌ node_modules not found"
    echo "   Run: npm install"
fi

# Check key files
echo ""
echo "📄 Checking key files..."
REQUIRED_FILES=(
    "App.tsx"
    "package.json"
    "tsconfig.json"
    "src/hooks/useCamera.ts"
    "src/hooks/useInference.ts"
    "src/hooks/useModelManager.ts"
    "src/hooks/useBatchProcessor.ts"
    "src/services/InferenceService.ts"
    "src/services/ModelManager.ts"
    "src/services/BatchProcessor.ts"
    "src/components/AnnotationOverlay.tsx"
    "src/config/AppConfig.ts"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file - MISSING"
    fi
done

# Check TypeScript compilation
echo ""
echo "🔨 Checking TypeScript compilation..."
if command -v tsc &> /dev/null; then
    if npx tsc --noEmit 2>/dev/null; then
        echo "✅ TypeScript compilation: 0 errors"
    else
        echo "⚠️  TypeScript has errors (see below):"
        npx tsc --noEmit 2>&1 | head -20
    fi
else
    echo "⚠️  TypeScript CLI not found"
fi

# Check iOS/Android SDKs
echo ""
echo "📱 Checking iOS/Android setup..."
if [ -d "$HOME/Library/Android/sdk" ]; then
    echo "✅ Android SDK found"
else
    echo "ℹ️  Android SDK not found (required for Android testing)"
fi

if command -v xcodebuild &> /dev/null; then
    XCODE_VERSION=$(xcodebuild -version | head -1)
    echo "✅ Xcode: $XCODE_VERSION"
else
    echo "ℹ️  Xcode not found (required for iOS testing)"
fi

# Summary
echo ""
echo "=================================================="
echo "✅ Phase 3 Environment Check Complete"
echo ""
echo "📋 Next Steps:"
echo "1. npm install (if not done)"
echo "2. npx expo start"
echo "3. Scan QR code with Expo Go app on device"
echo ""
echo "📚 Documentation: See PHASE_3_NEXT_STEPS.md"
echo "=================================================="
