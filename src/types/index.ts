// Type definitions for Smart Move AI MVP

// Video-related types
export interface VideoMetadata {
  uri: string;
  duration: number;
  width: number;
  height: number;
  frameRate: number;
  size: number;
  createdAt: string;
}

export interface ProcessedFrame {
  uri: string;
  timestamp: number;
  index: number;
  base64?: string;
}

// Roboflow-related types
export interface RoboflowConfig {
  apiKey: string;
  workspace: string;
  project: string;
  version?: number;
}

export interface UploadResponse {
  id: string;
  success: boolean;
  message?: string;
  url?: string;
}

export interface TrainingStatus {
  status: 'idle' | 'pending' | 'training' | 'completed' | 'failed';
  progress: number;
  modelUrl?: string;
  error?: string;
  version?: number;
}

// App state types
export interface AppState {
  isRecording: boolean;
  isProcessing: boolean;
  isUploading: boolean;
  isTraining: boolean;
  currentVideo: VideoMetadata | null;
  frames: ProcessedFrame[];
  uploadProgress: number;
  trainingStatus: TrainingStatus;
  error: string | null;
}

// Camera types
export interface CameraSettings {
  type: 'front' | 'back';
  quality: '720p' | '1080p';
  maxDuration: number;
  autoFocus: boolean;
}

// API Response types
export interface APIResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}
