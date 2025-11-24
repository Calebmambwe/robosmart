// Zustand store for app state management

import { create } from 'zustand';
import { AppState, VideoMetadata, ProcessedFrame, TrainingStatus } from '../types';

interface AppStore extends AppState {
  // Video actions
  setIsRecording: (isRecording: boolean) => void;
  setCurrentVideo: (video: VideoMetadata | null) => void;
  setFrames: (frames: ProcessedFrame[]) => void;
  addFrames: (frames: ProcessedFrame[]) => void;
  clearFrames: () => void;

  // Processing actions
  setIsProcessing: (isProcessing: boolean) => void;

  // Upload actions
  setIsUploading: (isUploading: boolean) => void;
  setUploadProgress: (progress: number) => void;

  // Training actions
  setIsTraining: (isTraining: boolean) => void;
  setTrainingStatus: (status: TrainingStatus) => void;

  // Error handling
  setError: (error: string | null) => void;

  // Reset actions
  reset: () => void;
}

const initialState: AppState = {
  isRecording: false,
  isProcessing: false,
  isUploading: false,
  isTraining: false,
  currentVideo: null,
  frames: [],
  uploadProgress: 0,
  trainingStatus: {
    status: 'idle',
    progress: 0,
  },
  error: null,
};

export const useAppStore = create<AppStore>((set) => ({
  ...initialState,

  // Video actions
  setIsRecording: (isRecording) =>
    set({ isRecording }),

  setCurrentVideo: (currentVideo) =>
    set({ currentVideo }),

  setFrames: (frames) =>
    set({ frames }),

  addFrames: (newFrames) =>
    set((state) => ({
      frames: [...state.frames, ...newFrames],
    })),

  clearFrames: () =>
    set({ frames: [] }),

  // Processing actions
  setIsProcessing: (isProcessing) =>
    set({ isProcessing }),

  // Upload actions
  setIsUploading: (isUploading) =>
    set({ isUploading }),

  setUploadProgress: (uploadProgress) =>
    set({ uploadProgress }),

  // Training actions
  setIsTraining: (isTraining) =>
    set({ isTraining }),

  setTrainingStatus: (trainingStatus) =>
    set({ trainingStatus }),

  // Error handling
  setError: (error) =>
    set({ error }),

  // Reset
  reset: () =>
    set(initialState),
}));

export default useAppStore;
