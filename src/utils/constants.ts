// Utility constants for Smart Move AI

export const STORAGE_KEYS = {
  ROBOFLOW_API_KEY: '@smartmove_roboflow_api_key',
  ROBOFLOW_WORKSPACE: '@smartmove_roboflow_workspace',
  ROBOFLOW_PROJECT: '@smartmove_roboflow_project',
  RECENT_VIDEOS: '@smartmove_recent_videos',
  USER_PREFERENCES: '@smartmove_user_preferences',
};

export const API_TIMEOUT = 30000; // 30 seconds

export const FILE_EXTENSIONS = {
  VIDEO: ['.mp4', '.mov', '.avi', '.webm'],
  IMAGE: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
};

export const VIDEO_QUALITY_SETTINGS = {
  '720p': { width: 1280, height: 720, bitrate: '2500k' },
  '1080p': { width: 1920, height: 1080, bitrate: '5000k' },
};

export const FRAME_SIZES = {
  THUMBNAIL: { width: 150, height: 150 },
  PREVIEW: { width: 400, height: 400 },
  MODEL_INPUT: { width: 640, height: 640 },
};

export const BATCH_SIZES = {
  FRAMES_PER_BATCH: 10,
  UPLOAD_CONCURRENT_UPLOADS: 3,
  PROCESSING_WORKERS: 2,
};

export const TIMING = {
  RECORDING_DEBOUNCE: 300,
  UPLOAD_CHECK_INTERVAL: 2000,
  TRAINING_CHECK_INTERVAL: 5000,
  NOTIFICATION_DURATION: 3000,
  ANIMATION_DURATION: 300,
};
