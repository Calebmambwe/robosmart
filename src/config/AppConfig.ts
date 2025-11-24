// Smart Move AI Configuration
// Central configuration for the MVP application

export const APP_CONFIG = {
  // App Information
  APP_NAME: 'Smart Move AI',
  APP_VERSION: '1.0.0 MVP',

  // Roboflow Configuration
  ROBOFLOW: {
    BASE_URL: 'https://api.roboflow.com',
    DEFAULT_WORKSPACE: 'smart-move',
    DEFAULT_PROJECT: 'smart-move-ai',
    DEFAULT_MODEL: 'yolov8',
    MAX_UPLOAD_SIZE_MB: 100,
    SUPPORTED_FORMATS: ['mp4', 'mov', 'avi', 'jpg', 'jpeg', 'png'],
  },

  // Video Processing Configuration
  VIDEO: {
    MAX_RECORDING_DURATION: 30, // seconds
    DEFAULT_QUALITY: '720p',
    FRAME_EXTRACTION_RATE: 1, // frames per second
    MAX_FRAMES_TO_EXTRACT: 30,
    FRAME_QUALITY: 0.8, // 0-1
    TARGET_FRAME_SIZE: {
      width: 640,
      height: 640,
    },
  },

  // Model Training Configuration
  TRAINING: {
    DEFAULT_EPOCHS: 100,
    DEFAULT_BATCH_SIZE: 16,
    DEFAULT_LEARNING_RATE: 0.001,
    CONFIDENCE_THRESHOLD: 0.5,
    OVERLAP_THRESHOLD: 0.3,
    MAX_DETECTIONS: 100,
  },

  // Inference Configuration (Phase 2)
  INFERENCE_CONFIG: {
    CONFIDENCE_THRESHOLD: 0.5,
    NMS_OVERLAP: 0.3,
    MAX_DETECTIONS: 100,
    INFERENCE_TIMEOUT_MS: 30000,
    ENABLE_REAL_TIME: true,
    BATCH_INFERENCE_SIZE: 10,
    MAX_INFERENCE_WORKERS: 2,
  },

  // Model Management Configuration (Phase 2)
  MODEL_MANAGEMENT: {
    MAX_LOCAL_MODELS: 3,
    MAX_MODEL_SIZE_MB: 500,
    AUTO_CLEANUP_UNUSED: true,
    CACHE_DIRECTORY: 'models',
    CHECK_UPDATES_INTERVAL: 86400000, // 24 hours
  },

  // UI Configuration
  UI: {
    COLORS: {
      PRIMARY: '#007AFF',
      SECONDARY: '#5856D6',
      SUCCESS: '#34C759',
      WARNING: '#FF9500',
      DANGER: '#FF3B30',
      NEUTRAL: '#8E8E93',
    },
    ANIMATION_DURATION: 300,
    TOAST_DURATION: 3000,
  },

  // Feature Flags
  FEATURES: {
    ENABLE_VIDEO_RECORDING: true,
    ENABLE_FRAME_EXTRACTION: true,
    ENABLE_AUGMENTATION: false,
    ENABLE_BATCH_PROCESSING: true,
    ENABLE_MODEL_DOWNLOAD: false,
    ENABLE_REAL_TIME_INFERENCE: true,
    ENABLE_VIDEO_ANNOTATION: true,
    ENABLE_ADVANCED_PREPROCESSING: true,
    SHOW_DEBUG_INFO: true,
  },

  // Cache Configuration
  CACHE: {
    FRAME_CACHE_DURATION: 3600000, // 1 hour in milliseconds
    MAX_CACHE_SIZE_MB: 500,
    AUTO_CLEANUP: true,
  },

  // Error Messages
  ERROR_MESSAGES: {
    NO_CAMERA_PERMISSION: 'Camera permission is required to use this app',
    NO_API_KEY: 'Please enter your Roboflow API key',
    UPLOAD_FAILED: 'Failed to upload to Roboflow. Please check your connection',
    TRAINING_FAILED: 'Model training failed. Please try again',
    VIDEO_TOO_LONG: 'Video exceeds maximum duration of 30 seconds',
    UNSUPPORTED_FORMAT: 'File format not supported',
    NETWORK_ERROR: 'Network connection error. Please check your internet',
    FRAME_EXTRACTION_FAILED: 'Failed to extract frames from video',
  },

  // Success Messages
  SUCCESS_MESSAGES: {
    VIDEO_RECORDED: 'Video recorded successfully',
    UPLOAD_COMPLETE: 'Upload to Roboflow completed',
    TRAINING_STARTED: 'Model training started',
    TRAINING_COMPLETE: 'Model training completed successfully',
    FRAMES_EXTRACTED: 'Frames extracted successfully',
  },
};

// Export helper functions
export const getConfig = (key: string): any => {
  const keys = key.split('.');
  let value: any = APP_CONFIG;

  for (const k of keys) {
    value = value[k];
    if (value === undefined) break;
  }

  return value;
};

export const isFeatureEnabled = (feature: string): boolean => {
  return (APP_CONFIG.FEATURES as Record<string, boolean>)[feature] || false;
};

export default APP_CONFIG;
