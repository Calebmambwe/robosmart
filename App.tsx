// Smart Move AI MVP - Main App Component
// Phase 1: Core functionality - Video recording, processing, upload, training

import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  TextInput,
  Image,
} from 'react-native';
import { CameraView } from 'expo-camera';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCamera } from './src/hooks/useCamera';
import useAppStore from './src/hooks/useAppStore';
import RoboflowService from './src/services/RoboflowService';
import videoProcessor from './src/services/VideoProcessor';
import APP_CONFIG from './src/config/AppConfig';
import { STORAGE_KEYS } from './src/utils/constants';
import { formatFileSize, formatDuration } from './src/utils/helpers';

export default function App() {
  // Camera hook
  const {
    hasPermission,
    isRecording,
    recordingDuration,
    cameraRef,
    startRecording,
    stopRecording,
  } = useCamera();

  // App state
  const {
    currentVideo,
    frames,
    isProcessing,
    isUploading,
    uploadProgress,
    isTraining,
    trainingStatus,
    error,
    setCurrentVideo,
    setFrames,
    setIsProcessing,
    setIsUploading,
    setUploadProgress,
    setIsTraining,
    setTrainingStatus,
    setError,
    reset,
  } = useAppStore();

  // Local state
  const [roboflowApiKey, setRoboflowApiKey] = useState('');
  const [roboflowService, setRoboflowService] = useState<RoboflowService | null>(null);
  const [statusMessage, setStatusMessage] = useState('Ready to record');
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);

  // Load saved API key on mount
  useEffect(() => {
    loadSavedApiKey();
  }, []);

  const loadSavedApiKey = async () => {
    try {
      const savedKey = await AsyncStorage.getItem(STORAGE_KEYS.ROBOFLOW_API_KEY);
      if (savedKey) {
        setRoboflowApiKey(savedKey);
        setShowApiKeyInput(false);
        initializeRoboflowService(savedKey);
      }
    } catch (error) {
      console.error('❌ Failed to load saved API key:', error);
    }
  };

  const initializeRoboflowService = (apiKey: string) => {
    try {
      const service = new RoboflowService({
        apiKey,
        workspace: APP_CONFIG.ROBOFLOW.DEFAULT_WORKSPACE,
        project: APP_CONFIG.ROBOFLOW.DEFAULT_PROJECT,
      });
      setRoboflowService(service);
      console.log('✅ Roboflow service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Roboflow service:', error);
      setStatusMessage('Failed to initialize Roboflow service');
    }
  };

  const handleApiKeySubmit = async () => {
    if (!roboflowApiKey.trim()) {
      Alert.alert('Error', APP_CONFIG.ERROR_MESSAGES.NO_API_KEY);
      return;
    }

    try {
      setStatusMessage('Validating API key...');
      const service = new RoboflowService({
        apiKey: roboflowApiKey,
        workspace: APP_CONFIG.ROBOFLOW.DEFAULT_WORKSPACE,
        project: APP_CONFIG.ROBOFLOW.DEFAULT_PROJECT,
      });

      const isValid = await service.validateCredentials();

      if (isValid) {
        await AsyncStorage.setItem(STORAGE_KEYS.ROBOFLOW_API_KEY, roboflowApiKey);
        setRoboflowService(service);
        setShowApiKeyInput(false);
        setStatusMessage('✅ API key validated. Ready to record!');
      } else {
        Alert.alert('Error', 'Invalid API key. Please check and try again.');
        setStatusMessage('Invalid API key');
      }
    } catch (error) {
      console.error('❌ API key validation error:', error);
      Alert.alert('Error', 'Failed to validate API key. Please try again.');
      setStatusMessage('Validation failed');
    }
  };

  const handleRecord = async () => {
    if (!hasPermission) {
      Alert.alert('Error', APP_CONFIG.ERROR_MESSAGES.NO_CAMERA_PERMISSION);
      return;
    }

    try {
      if (!isRecording) {
        const videoUri = await startRecording();
        if (videoUri) {
          setStatusMessage('Recording...');
        }
      } else {
        stopRecording();
        setStatusMessage('Recording stopped. Preparing video...');
        // Give camera time to save file
        await new Promise(resolve => setTimeout(resolve, 1000));
        setStatusMessage('✅ Video recorded successfully');
      }
    } catch (error) {
      console.error('❌ Recording error:', error);
      setStatusMessage('Recording error');
      Alert.alert('Error', 'Failed to record video');
    }
  };

  const handleProcessVideo = async () => {
    if (!currentVideo) {
      Alert.alert('Error', 'No video to process');
      return;
    }

    try {
      setIsProcessing(true);
      setStatusMessage('📹 Processing video...');

      // Extract frames
      console.log('🎬 Extracting frames from video');
      const extractedFrames = await videoProcessor.extractFrames(currentVideo.uri, {
        frameRate: APP_CONFIG.VIDEO.FRAME_EXTRACTION_RATE,
        maxFrames: APP_CONFIG.VIDEO.MAX_FRAMES_TO_EXTRACT,
        quality: APP_CONFIG.VIDEO.FRAME_QUALITY,
        resize: APP_CONFIG.VIDEO.TARGET_FRAME_SIZE,
      });

      setFrames(extractedFrames);
      setStatusMessage(`✅ ${extractedFrames.length} frames extracted`);

      // Preprocess frames
      console.log('🔄 Preprocessing frames');
      const preprocessedFrames = await videoProcessor.preprocessFrames(
        extractedFrames,
        APP_CONFIG.VIDEO.TARGET_FRAME_SIZE
      );

      setFrames(preprocessedFrames);
      setStatusMessage(`✅ Frames preprocessed. Ready to upload!`);
    } catch (error) {
      console.error('❌ Processing error:', error);
      setStatusMessage('Processing failed');
      setError(error instanceof Error ? error.message : 'Processing failed');
      Alert.alert('Error', 'Failed to process video');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUploadFrames = async () => {
    if (!roboflowService) {
      Alert.alert('Error', 'Roboflow service not initialized');
      return;
    }

    if (frames.length === 0) {
      Alert.alert('Error', 'No frames to upload. Process video first.');
      return;
    }

    try {
      setIsUploading(true);
      setStatusMessage('📤 Uploading frames to Roboflow...');
      setUploadProgress(0);

      // Batch upload frames
      const frameUris = frames.map(f => f.uri);
      const results = await roboflowService.uploadFrames(frameUris);
      const successCount = results.filter(r => r.success).length;

      setUploadProgress(100);
      setStatusMessage(`✅ Uploaded ${successCount}/${frames.length} frames`);

      if (successCount < frames.length) {
        Alert.alert('Warning', `Only ${successCount}/${frames.length} frames uploaded successfully`);
      } else {
        Alert.alert('Success', 'All frames uploaded successfully!');
      }
    } catch (error) {
      console.error('❌ Upload error:', error);
      setStatusMessage('Upload failed');
      setError(error instanceof Error ? error.message : 'Upload failed');
      Alert.alert('Error', APP_CONFIG.ERROR_MESSAGES.UPLOAD_FAILED);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadVideo = async () => {
    if (!roboflowService) {
      Alert.alert('Error', 'Roboflow service not initialized');
      return;
    }

    if (!currentVideo) {
      Alert.alert('Error', 'No video to upload');
      return;
    }

    try {
      setIsUploading(true);
      setStatusMessage('📤 Uploading video to Roboflow...');
      setUploadProgress(0);

      const fileName = `video_${Date.now()}.mp4`;
      const result = await roboflowService.uploadVideo(currentVideo.uri, fileName);

      if (result.success) {
        setUploadProgress(100);
        setStatusMessage('✅ Video uploaded successfully');
        Alert.alert('Success', 'Video uploaded successfully!');
      } else {
        setStatusMessage('Upload failed');
        Alert.alert('Error', result.message || 'Upload failed');
      }
    } catch (error) {
      console.error('❌ Upload error:', error);
      setStatusMessage('Upload failed');
      Alert.alert('Error', APP_CONFIG.ERROR_MESSAGES.UPLOAD_FAILED);
    } finally {
      setIsUploading(false);
    }
  };

  const handleTrainModel = async () => {
    if (!roboflowService) {
      Alert.alert('Error', 'Roboflow service not initialized');
      return;
    }

    try {
      setIsTraining(true);
      setStatusMessage('🎯 Starting model training...');
      setTrainingStatus({
        status: 'training',
        progress: 50,
      });

      const success = await roboflowService.startTraining(APP_CONFIG.ROBOFLOW.DEFAULT_MODEL);

      if (success) {
        setStatusMessage('✅ Training started! Check Roboflow dashboard for updates.');
        Alert.alert('Success', 'Model training initiated. This may take 15-30 minutes.');

        // Check training status
        const status = await roboflowService.checkTrainingStatus();
        setTrainingStatus(status);
      } else {
        setStatusMessage('❌ Failed to start training');
        Alert.alert('Error', APP_CONFIG.ERROR_MESSAGES.TRAINING_FAILED);
      }
    } catch (error) {
      console.error('❌ Training error:', error);
      setStatusMessage('Training failed');
      Alert.alert('Error', 'Failed to start training');
    } finally {
      setIsTraining(false);
    }
  };

  const handleRunPipeline = async () => {
    if (!roboflowService || !currentVideo) {
      Alert.alert('Error', 'Please record a video and configure API key first');
      return;
    }

    try {
      Alert.alert('Starting Pipeline', 'This will process, upload, and start training.');

      // Step 1: Process video
      setStatusMessage('Step 1/3: Processing video...');
      const extractedFrames = await videoProcessor.extractFrames(currentVideo.uri);
      const preprocessedFrames = await videoProcessor.preprocessFrames(extractedFrames);
      setFrames(preprocessedFrames);

      // Step 2: Upload
      setStatusMessage('Step 2/3: Uploading frames...');
      const frameUris = preprocessedFrames.map(f => f.uri);
      const uploadResults = await roboflowService.uploadFrames(frameUris);
      const uploadSuccess = uploadResults.filter(r => r.success).length > 0;

      if (!uploadSuccess) {
        throw new Error('Upload failed');
      }

      // Step 3: Train
      setStatusMessage('Step 3/3: Starting training...');
      const trainSuccess = await roboflowService.startTraining();

      if (trainSuccess) {
        setStatusMessage('✅ Complete pipeline executed successfully!');
        Alert.alert('Success', 'Pipeline complete! Training in progress.');
      } else {
        throw new Error('Training failed to start');
      }
    } catch (error) {
      console.error('❌ Pipeline error:', error);
      setStatusMessage('Pipeline failed');
      Alert.alert('Error', 'Pipeline execution failed');
    }
  };

  const handleReset = () => {
    Alert.alert('Reset', 'Clear all data?', [
      { text: 'Cancel' },
      {
        text: 'Reset',
        onPress: () => {
          reset();
          setCurrentVideo(null);
          setStatusMessage('Ready to record');
        },
      },
    ]);
  };

  // Permission error
  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          {APP_CONFIG.ERROR_MESSAGES.NO_CAMERA_PERMISSION}
        </Text>
      </View>
    );
  }

  // Loading
  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={APP_CONFIG.UI.COLORS.PRIMARY} />
        <Text style={styles.loadingText}>Requesting permissions...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{APP_CONFIG.APP_NAME}</Text>
        <Text style={styles.version}>{APP_CONFIG.APP_VERSION}</Text>
      </View>

      {/* API Key Input */}
      {showApiKeyInput && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔐 Roboflow API Key</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your Roboflow API key"
            placeholderTextColor="#999"
            value={roboflowApiKey}
            onChangeText={setRoboflowApiKey}
            secureTextEntry={true}
          />
          <TouchableOpacity
            style={styles.button}
            onPress={handleApiKeySubmit}
            disabled={!roboflowApiKey.trim()}
          >
            <Text style={styles.buttonText}>Validate & Continue</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Camera View */}
      {!currentVideo && (
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="back"
            ratio="16:9"
          >
            {isRecording && (
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>
                  REC {formatDuration(recordingDuration)}
                </Text>
              </View>
            )}
          </CameraView>
        </View>
      )}

      {/* Video Preview */}
      {currentVideo && (
        <View style={styles.videoInfo}>
          <Text style={styles.videoInfoText}>📹 Video Recorded</Text>
          <Text style={styles.videoMetadata}>
            Duration: {formatDuration(currentVideo.duration / 1000)}
          </Text>
          <Text style={styles.videoMetadata}>
            Size: {formatFileSize(currentVideo.size)}
          </Text>
          <Text style={styles.videoMetadata}>
            Resolution: {currentVideo.width}x{currentVideo.height}
          </Text>
        </View>
      )}

      {/* Recording Controls */}
      {!currentVideo && roboflowService && (
        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              isRecording ? styles.stopButton : styles.recordButton,
              isProcessing || isUploading || isTraining ? styles.disabledButton : null,
            ]}
            onPress={handleRecord}
            disabled={isProcessing || isUploading || isTraining}
          >
            <Text style={styles.buttonText}>
              {isRecording ? '⏹️ Stop Recording' : '🔴 Start Recording'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Video Processing Controls */}
      {currentVideo && (
        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={[styles.button, styles.processButton]}
            onPress={handleProcessVideo}
            disabled={isProcessing || isUploading || isTraining}
          >
            {isProcessing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>🎬 Process Video (Extract Frames)</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.uploadButton]}
            onPress={handleUploadFrames}
            disabled={frames.length === 0 || isProcessing || isUploading || isTraining}
          >
            {isUploading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                📤 Upload {frames.length} Frames
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.trainButton]}
            onPress={handleTrainModel}
            disabled={isProcessing || isUploading || isTraining}
          >
            {isTraining ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>🎯 Start Training</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.pipelineButton]}
            onPress={handleRunPipeline}
            disabled={isProcessing || isUploading || isTraining}
          >
            <Text style={styles.buttonText}>⚡ Run Complete Pipeline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.resetButton]}
            onPress={handleReset}
          >
            <Text style={styles.buttonText}>🔄 Reset</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Upload Progress */}
      {isUploading && uploadProgress > 0 && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${uploadProgress}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>{Math.round(uploadProgress)}% uploaded</Text>
        </View>
      )}

      {/* Training Status */}
      {trainingStatus.status !== 'idle' && (
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>🤖 Training Status</Text>
          <Text style={styles.statusText}>Status: {trainingStatus.status}</Text>
          <Text style={styles.statusText}>Progress: {trainingStatus.progress}%</Text>
          {trainingStatus.error && (
            <Text style={styles.errorText}>Error: {trainingStatus.error}</Text>
          )}
        </View>
      )}

      {/* Status Message */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusMessage}>{statusMessage}</Text>
      </View>

      {/* Error Display */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>❌ {error}</Text>
        </View>
      )}

      {/* Debug Info */}
      {APP_CONFIG.FEATURES.SHOW_DEBUG_INFO && (
        <View style={styles.debugContainer}>
          <Text style={styles.debugTitle}>🐛 Debug Info</Text>
          <Text style={styles.debugText}>Camera: {hasPermission ? '✅' : '❌'}</Text>
          <Text style={styles.debugText}>Roboflow: {roboflowService ? '✅' : '❌'}</Text>
          <Text style={styles.debugText}>Frames: {frames.length}</Text>
          <Text style={styles.debugText}>Recording: {isRecording ? '🔴' : '⭕'}</Text>
          <Text style={styles.debugText}>Processing: {isProcessing ? '⏳' : '✓'}</Text>
          <Text style={styles.debugText}>Uploading: {isUploading ? '📤' : '✓'}</Text>
          <Text style={styles.debugText}>Training: {isTraining ? '🎯' : '✓'}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  version: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
    fontSize: 14,
    color: '#333',
  },
  cameraContainer: {
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  recordingIndicator: {
    position: 'absolute',
    top: 20,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
    marginRight: 8,
  },
  recordingText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  videoInfo: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  videoInfoText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  videoMetadata: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  controlsContainer: {
    marginBottom: 16,
  },
  button: {
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButton: {
    backgroundColor: APP_CONFIG.UI.COLORS.DANGER,
  },
  stopButton: {
    backgroundColor: APP_CONFIG.UI.COLORS.WARNING,
  },
  processButton: {
    backgroundColor: APP_CONFIG.UI.COLORS.PRIMARY,
  },
  uploadButton: {
    backgroundColor: APP_CONFIG.UI.COLORS.SECONDARY,
  },
  trainButton: {
    backgroundColor: APP_CONFIG.UI.COLORS.SUCCESS,
  },
  pipelineButton: {
    backgroundColor: '#FF6B6B',
  },
  resetButton: {
    backgroundColor: APP_CONFIG.UI.COLORS.NEUTRAL,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#ddd',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: APP_CONFIG.UI.COLORS.PRIMARY,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  statusContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  statusMessage: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: APP_CONFIG.UI.COLORS.SUCCESS,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  statusText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: APP_CONFIG.UI.COLORS.DANGER,
  },
  errorText: {
    fontSize: 13,
    color: '#c62828',
    fontWeight: '500',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  debugContainer: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  debugTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  debugText: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'Courier New',
    marginBottom: 4,
  },
});
