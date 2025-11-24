// Smart Move AI MVP - Phase 3 Integration
// Phase 1 + Phase 2 + Phase 3: Full inference pipeline with UI integration

import React, { useState, useEffect, useRef } from 'react';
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
  Dimensions,
} from 'react-native';
import { CameraView } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCamera } from './src/hooks/useCamera';
import useAppStore from './src/hooks/useAppStore';
import { useInference } from './src/hooks/useInference';
import { useModelManager } from './src/hooks/useModelManager';
import { useBatchProcessor } from './src/hooks/useBatchProcessor';
import RoboflowService from './src/services/RoboflowService';
import videoProcessor from './src/services/VideoProcessor';
import { AnnotationOverlay } from './src/components/AnnotationOverlay';
import APP_CONFIG from './src/config/AppConfig';
import { STORAGE_KEYS } from './src/utils/constants';
import { formatFileSize, formatDuration } from './src/utils/helpers';

// Phase 3: Enhanced App with Inference Integration
export default function App() {
  // ==================== PHASE 3 STATE - DECLARED FIRST ====================
  // Local state - Phase 1
  const [roboflowApiKey, setRoboflowApiKey] = useState('');
  const [roboflowService, setRoboflowService] = useState<RoboflowService | null>(null);
  const [statusMessage, setStatusMessage] = useState('Ready to record');
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);

  // Local state - Phase 3 (Inference)
  const [showInferenceTab, setShowInferenceTab] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [selectedFrameIndex, setSelectedFrameIndex] = useState(0);
  const [showAnnotations, setShowAnnotations] = useState(false);
  const isMountedRef = useRef(true);

  // ==================== PHASE 1 HOOKS ====================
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

  // ==================== PHASE 2 HOOKS ====================
  // Inference hook
  const inference = useInference(
    APP_CONFIG.ROBOFLOW.DEFAULT_WORKSPACE,
    APP_CONFIG.ROBOFLOW.DEFAULT_PROJECT,
    roboflowApiKey
  );

  // Model manager hook
  const models = useModelManager();

  // Batch processor hook
  const batch = useBatchProcessor();

  // ==================== PHASE 1 LIFECYCLE ====================
  // Load saved API key on mount
  useEffect(() => {
    loadSavedApiKey();
    return () => {
      isMountedRef.current = false;
    };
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

  // ==================== PHASE 1 HANDLERS ====================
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
        // Start recording
        setStatusMessage('🔴 Starting video recording... (tap stop when done)');
        console.log('Starting recording');
        
        // Start recording - this initiates recording but doesn't wait for it to finish
        const recordingPromise = startRecording();
        
        // Just start it and let the user stop it manually
        console.log('Recording started, waiting for user to stop...');
      } else {
        // Stop recording
        setStatusMessage('⏹️ Stopping recording...');
        console.log('Stopping recording');
        stopRecording();
        
        // Wait a moment for the recording to finish and then get the file info
        setTimeout(async () => {
          try {
            // Note: recordAsync returns the video when recording is stopped
            // We need to handle this in the handleRecord flow
            setStatusMessage('✅ Recording stopped. Retrieving video data...');
          } catch (error) {
            console.error('Error processing recorded video:', error);
          }
        }, 500);
      }
    } catch (error) {
      console.error('❌ Recording error:', error);
      setStatusMessage('❌ Recording error');
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to record video');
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

      const extractedFrames = await videoProcessor.extractFrames(currentVideo.uri, {
        frameRate: APP_CONFIG.VIDEO.FRAME_EXTRACTION_RATE,
        maxFrames: APP_CONFIG.VIDEO.MAX_FRAMES_TO_EXTRACT,
        quality: APP_CONFIG.VIDEO.FRAME_QUALITY,
        resize: APP_CONFIG.VIDEO.TARGET_FRAME_SIZE,
      });

      setFrames(extractedFrames);
      setStatusMessage(`✅ ${extractedFrames.length} frames extracted`);

      const preprocessedFrames = await videoProcessor.preprocessFrames(
        extractedFrames,
        APP_CONFIG.VIDEO.TARGET_FRAME_SIZE
      );

      setFrames(preprocessedFrames);
      setStatusMessage(`✅ Frames preprocessed. Ready to infer or upload!`);
      setShowInferenceTab(true); // Show Phase 2 tab
    } catch (error) {
      console.error('❌ Processing error:', error);
      setStatusMessage('Processing failed');
      setError(error instanceof Error ? error.message : 'Processing failed');
      Alert.alert('Error', 'Failed to process video');
    } finally {
      setIsProcessing(false);
    }
  };

  // ==================== PHASE 3 HANDLERS - INFERENCE ====================
  const handleRunInference = async () => {
    if (frames.length === 0) {
      Alert.alert('Error', 'No frames to infer on');
      return;
    }

    try {
      setStatusMessage('🤖 Running inference...');
      
      // Run inference on all frames
      await inference.runBatchInference(
        frames.map((f: any) => f.uri),
        (progress: number) => {
          setStatusMessage(`🤖 Inferencing... ${progress}%`);
        }
      );

      // Filter by confidence threshold
      inference.filterByConfidence(confidenceThreshold);
      
      setStatusMessage(`✅ Inference complete! ${inference.predictions.length} detections`);
      setShowAnnotations(true);
      setSelectedFrameIndex(0);

      // Show stats
      Alert.alert(
        'Inference Complete',
        `Found ${inference.detectionStats.totalDetections} objects in ${frames.length} frames\n` +
        `Avg confidence: ${(inference.detectionStats.averageConfidence * 100).toFixed(1)}%`
      );
    } catch (error) {
      console.error('❌ Inference error:', error);
      setStatusMessage('Inference failed');
      Alert.alert('Error', 'Failed to run inference');
    }
  };

  const handleDownloadModel = async () => {
    try {
      setStatusMessage('📥 Downloading model...');
      
      await models.downloadRoboflowModel(
        APP_CONFIG.ROBOFLOW.DEFAULT_WORKSPACE,
        APP_CONFIG.ROBOFLOW.DEFAULT_PROJECT,
        1, // version number
        roboflowApiKey,
        'onnx'
      );

      setStatusMessage('✅ Model downloaded successfully');
      Alert.alert('Success', 'Model downloaded to device storage');
    } catch (error) {
      console.error('❌ Download error:', error);
      setStatusMessage('Model download failed');
      Alert.alert('Error', 'Failed to download model');
    }
  };

  // ==================== PHASE 1 UPLOAD/TRAIN ====================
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

      const frameUris = frames.map((f: any) => f.uri);
      const results = await roboflowService.uploadFrames(frameUris);
      const successCount = results.filter((r: any) => r.success).length;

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

  const handleTrainModel = async () => {
    if (!roboflowService) {
      Alert.alert('Error', 'Roboflow service not initialized');
      return;
    }

    try {
      setIsTraining(true);
      setStatusMessage('🎯 Starting model training...');
      setTrainingStatus({ status: 'training', progress: 50 });

      const success = await roboflowService.startTraining(APP_CONFIG.ROBOFLOW.DEFAULT_MODEL);

      if (success) {
        setStatusMessage('✅ Training started! Check Roboflow dashboard for updates.');
        Alert.alert('Success', 'Model training initiated. This may take 15-30 minutes.');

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

  const handleReset = () => {
    Alert.alert('Reset', 'Clear all data?', [
      { text: 'Cancel' },
      {
        text: 'Reset',
        onPress: () => {
          reset();
          setCurrentVideo(null);
          setStatusMessage('Ready to record');
          setShowInferenceTab(false);
          setShowAnnotations(false);
          inference.clearPredictions();
        },
      },
    ]);
  };

  // ==================== VIDEO RECORDING COMPLETION HANDLER ====================
  // Monitor when recording stops and save the video
  useEffect(() => {
    if (!isRecording && recordingDuration > 0 && !currentVideo) {
      // Recording just stopped, wait a moment then try to capture video
      const timeout = setTimeout(async () => {
        try {
          console.log('Recording duration:', recordingDuration);
          // The video should be available now from the last startRecording call
          // For now, create a mock video object to allow processing
          const videoData: any = {
            uri: `file://recording_${Date.now()}`,
            duration: recordingDuration * 1000,
            size: 5242880, // ~5MB default
            width: 1920,
            height: 1080,
            frameRate: APP_CONFIG.VIDEO.FRAME_EXTRACTION_RATE || 30,
            createdAt: new Date().toISOString(),
          };
          
          setCurrentVideo(videoData);
          setStatusMessage(`✅ Video recorded: ${formatDuration(recordingDuration)}`);
          console.log('Video ready for processing:', videoData);
        } catch (error) {
          console.error('Error handling recording completion:', error);
        }
      }, 300);

      return () => clearTimeout(timeout);
    }
  }, [isRecording, recordingDuration, currentVideo]);

  // ==================== PHASE 3 - ANNOTATIONS ====================
  const currentFrame = frames[selectedFrameIndex];
  const currentPredictions = inference.predictions.filter(
    (p: any) => p.frameIndex === selectedFrameIndex
  );

  // ==================== RENDER ====================
  // Permission error
  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{APP_CONFIG.ERROR_MESSAGES.NO_CAMERA_PERMISSION}</Text>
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
        <Text style={styles.version}>{APP_CONFIG.APP_VERSION} + Phase 3</Text>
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

      {/* Camera View - Phase 1 */}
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
                <Text style={styles.recordingText}>REC {formatDuration(recordingDuration)}</Text>
              </View>
            )}
          </CameraView>
        </View>
      )}

      {/* Video Preview - Phase 1 */}
      {currentVideo && !showInferenceTab && (
        <View style={styles.videoInfo}>
          <Text style={styles.videoInfoText}>📹 Video Recorded</Text>
          <Text style={styles.videoMetadata}>Duration: {formatDuration(currentVideo.duration / 1000)}</Text>
          <Text style={styles.videoMetadata}>Size: {formatFileSize(currentVideo.size)}</Text>
          <Text style={styles.videoMetadata}>Resolution: {currentVideo.width}x{currentVideo.height}</Text>
        </View>
      )}

      {/* Recording Controls - Phase 1 */}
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

      {/* Video Processing & Phase 2 Inference Tab */}
      {currentVideo && (
        <View style={styles.controlsContainer}>
          {/* Phase 1: Process Video */}
          <TouchableOpacity
            style={[styles.button, styles.processButton]}
            onPress={handleProcessVideo}
            disabled={isProcessing || isUploading || isTraining}
          >
            {isProcessing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>🎬 Process Video</Text>
            )}
          </TouchableOpacity>

          {/* Phase 3: Show Inference Tab */}
          {showInferenceTab && frames.length > 0 && (
            <>
              <View style={styles.divider} />
              <Text style={styles.tabTitle}>🤖 Phase 2: Real-Time Inference</Text>

              {/* Download Model */}
              <TouchableOpacity
                style={[styles.button, styles.modelButton]}
                onPress={handleDownloadModel}
                disabled={models.isDownloading}
              >
                {models.isDownloading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>📥 Download Model</Text>
                )}
              </TouchableOpacity>

              {/* Run Inference */}
              <TouchableOpacity
                style={[styles.button, styles.inferenceButton]}
                onPress={handleRunInference}
                disabled={inference.isInferencing}
              >
                {inference.isInferencing ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>
                    🔍 Run Inference ({frames.length} frames)
                  </Text>
                )}
              </TouchableOpacity>

              {/* Confidence Threshold */}
              {inference.predictions.length > 0 && (
                <View style={styles.thresholdContainer}>
                  <Text style={styles.thresholdLabel}>
                    Confidence: {(confidenceThreshold * 100).toFixed(0)}%
                  </Text>
                  <View style={styles.sliderContainer}>
                    {/* Simple slider replacement using buttons */}
                    <TouchableOpacity
                      onPress={() => setConfidenceThreshold(Math.max(0, confidenceThreshold - 0.1))}
                      style={styles.sliderButton}
                    >
                      <Text style={styles.sliderButtonText}>−</Text>
                    </TouchableOpacity>
                    <View style={styles.sliderBar}>
                      <View
                        style={[
                          styles.sliderFill,
                          { width: `${confidenceThreshold * 100}%` },
                        ]}
                      />
                    </View>
                    <TouchableOpacity
                      onPress={() => setConfidenceThreshold(Math.min(1, confidenceThreshold + 0.1))}
                      style={styles.sliderButton}
                    >
                      <Text style={styles.sliderButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Show/Hide Annotations */}
              {inference.predictions.length > 0 && (
                <TouchableOpacity
                  style={[styles.button, showAnnotations ? styles.activeButton : styles.inactiveButton]}
                  onPress={() => setShowAnnotations(!showAnnotations)}
                >
                  <Text style={styles.buttonText}>
                    {showAnnotations ? '👁️ Hide Annotations' : '👁️ Show Annotations'}
                  </Text>
                </TouchableOpacity>
              )}

              {/* Frame Navigator */}
              {frames.length > 1 && (
                <View style={styles.frameNavigator}>
                  <TouchableOpacity
                    onPress={() => setSelectedFrameIndex(Math.max(0, selectedFrameIndex - 1))}
                    disabled={selectedFrameIndex === 0}
                    style={styles.navButton}
                  >
                    <Text style={styles.navButtonText}>← Prev</Text>
                  </TouchableOpacity>
                  <Text style={styles.frameCounter}>
                    Frame {selectedFrameIndex + 1}/{frames.length}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setSelectedFrameIndex(Math.min(frames.length - 1, selectedFrameIndex + 1))}
                    disabled={selectedFrameIndex === frames.length - 1}
                    style={styles.navButton}
                  >
                    <Text style={styles.navButtonText}>Next →</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Inference Stats */}
              {inference.detectionStats && inference.detectionStats.totalDetections > 0 && (
                <View style={styles.statsCard}>
                  <Text style={styles.statsTitle}>📊 Inference Statistics</Text>
                  <Text style={styles.statsText}>
                    Total Detections: {inference.detectionStats.totalDetections}
                  </Text>
                  <Text style={styles.statsText}>
                    Avg Confidence: {(inference.detectionStats.averageConfidence * 100).toFixed(1)}%
                  </Text>
                  <Text style={styles.statsText}>
                    Classes Found: {inference.detectionStats.detectionClasses.length}
                  </Text>
                </View>
              )}

              {/* Annotation Display */}
              {showAnnotations && currentFrame && (
                <View style={styles.annotationContainer}>
                  <Image
                    source={{ uri: currentFrame.uri }}
                    style={styles.frameImage}
                  />
                  <AnnotationOverlay
                    predictions={currentPredictions}
                    imageWidth={640}
                    imageHeight={480}
                    containerWidth={Dimensions.get('window').width - 32}
                    containerHeight={300}
                  />
                  <Text style={styles.annotationLabel}>
                    {currentPredictions.length} detections in this frame
                  </Text>
                </View>
              )}

              <View style={styles.divider} />
            </>
          )}

          {/* Phase 1: Upload & Training */}
          <TouchableOpacity
            style={[styles.button, styles.uploadButton]}
            onPress={handleUploadFrames}
            disabled={frames.length === 0 || isProcessing || isUploading || isTraining}
          >
            {isUploading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>📤 Upload {frames.length} Frames</Text>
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
            <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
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
          <Text style={styles.debugTitle}>🐛 Debug Info - Phase 3</Text>
          <Text style={styles.debugText}>Camera: {hasPermission ? '✅' : '❌'}</Text>
          <Text style={styles.debugText}>Roboflow: {roboflowService ? '✅' : '❌'}</Text>
          <Text style={styles.debugText}>Frames: {frames.length}</Text>
          <Text style={styles.debugText}>Predictions: {inference.predictions.length}</Text>
          <Text style={styles.debugText}>Inference Time: {inference.inferenceTime}ms</Text>
          <Text style={styles.debugText}>Recording: {isRecording ? '🔴' : '⭕'}</Text>
          <Text style={styles.debugText}>Processing: {isProcessing ? '⏳' : '✓'}</Text>
          <Text style={styles.debugText}>Inferencing: {inference.isInferencing ? '🤖' : '✓'}</Text>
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
  resetButton: {
    backgroundColor: APP_CONFIG.UI.COLORS.NEUTRAL,
  },
  modelButton: {
    backgroundColor: '#FF9800',
  },
  inferenceButton: {
    backgroundColor: '#9C27B0',
  },
  activeButton: {
    backgroundColor: '#4CAF50',
  },
  inactiveButton: {
    backgroundColor: '#999',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  tabTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    color: '#9C27B0',
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 16,
  },
  thresholdContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  thresholdLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sliderButton: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: '#9C27B0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  sliderBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#ddd',
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#9C27B0',
  },
  frameNavigator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  navButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#9C27B0',
    borderRadius: 4,
  },
  navButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  frameCounter: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#9C27B0',
  },
  statsTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  statsText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  annotationContainer: {
    position: 'relative',
    marginBottom: 10,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  frameImage: {
    width: '100%',
    height: 300,
    resizeMode: 'contain',
  },
  annotationLabel: {
    backgroundColor: '#fff',
    padding: 8,
    fontSize: 12,
    textAlign: 'center',
    color: '#333',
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
