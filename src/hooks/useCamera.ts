// Custom hook for camera management

import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera } from 'expo-camera';
import type { CameraView } from 'expo-camera';
import APP_CONFIG from '../config/AppConfig';

export const useCamera = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const cameraRef = useRef<CameraView>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Request camera permissions on mount
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Camera.requestCameraPermissionsAsync();
        setHasPermission(status === 'granted');
        console.log('📹 Camera permission status:', status);
      } catch (error) {
        console.error('❌ Failed to request camera permission:', error);
        setHasPermission(false);
      }
    })();

    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  // Start recording video
  const startRecording = useCallback(async (): Promise<string | null> => {
    if (!cameraRef.current || isRecording || hasPermission === false) {
      console.warn('⚠️ Cannot start recording: camera not ready or recording already in progress');
      return null;
    }

    try {
      console.log('🔴 Starting video recording');
      setIsRecording(true);
      setRecordingDuration(0);

      // Start duration timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration((prev) => {
          const newDuration = prev + 1;
          // Auto-stop at max duration
          if (newDuration >= APP_CONFIG.VIDEO.MAX_RECORDING_DURATION) {
            if (cameraRef.current) {
              cameraRef.current.stopRecording();
            }
          }
          return newDuration;
        });
      }, 1000);

      // Start recording - returns immediately, will await result on stopRecording
      const video = await cameraRef.current.recordAsync({
        maxDuration: APP_CONFIG.VIDEO.MAX_RECORDING_DURATION,
        maxFileSize: APP_CONFIG.ROBOFLOW.MAX_UPLOAD_SIZE_MB * 1024 * 1024,
      });

      if (video && video.uri) {
        console.log('✅ Recording completed:', video.uri);
        setIsRecording(false);
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }
        return video.uri;
      }
      return null;
    } catch (error) {
      console.error('❌ Error during recording:', error);
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      return null;
    }
  }, [isRecording, hasPermission]);

  // Stop recording video
  const stopRecording = useCallback((): void => {
    if (!cameraRef.current || !isRecording) {
      console.warn('⚠️ Cannot stop recording: not currently recording');
      return;
    }

    try {
      console.log('⏹️ Stopping video recording');
      // Stop the camera recording - this will trigger the onRecordingComplete callback
      // in startRecording which awaits the result
      cameraRef.current.stopRecording();
      setIsRecording(false);

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      console.log(`✅ Recording stopped after ${recordingDuration} seconds`);
    } catch (error) {
      console.error('❌ Error stopping recording:', error);
    }
  }, [isRecording, recordingDuration]);

  return {
    hasPermission,
    isRecording,
    recordingDuration,
    cameraRef,
    startRecording,
    stopRecording,
  };
};

export default useCamera;
