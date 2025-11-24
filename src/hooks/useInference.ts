/**
 * useInference Hook - Real-time Object Detection State Management
 * Manages inference state, predictions, and detection results
 */

import { useCallback, useState, useRef, useEffect } from 'react';
import { InferenceService, Prediction, InferenceResponse } from '../services/InferenceService';
import APP_CONFIG from '../config/AppConfig';

export interface InferenceState {
  isInferencing: boolean;
  predictions: Prediction[];
  currentFrameIndex: number;
  totalFrames: number;
  inferenceTime: number;
  detectionStats: {
    totalDetections: number;
    averageConfidence: number;
    detectionClasses: string[];
  };
  error: string | null;
}

/**
 * useInference - Hook for managing real-time inference
 * @param apiKey - Roboflow API key
 * @param workspace - Roboflow workspace
 * @param project - Roboflow project
 * @param modelVersion - Model version
 * @returns Inference state and methods
 */
export function useInference(
  apiKey: string,
  workspace: string,
  project: string,
  modelVersion: number = 1
) {
  // State
  const [inferenceState, setInferenceState] = useState<InferenceState>({
    isInferencing: false,
    predictions: [],
    currentFrameIndex: 0,
    totalFrames: 0,
    inferenceTime: 0,
    detectionStats: {
      totalDetections: 0,
      averageConfidence: 0,
      detectionClasses: [],
    },
    error: null,
  });

  const serviceRef = useRef<InferenceService | null>(null);
  const isMountedRef = useRef(true);

  // Initialize service
  useEffect(() => {
    try {
      serviceRef.current = new InferenceService(
        apiKey,
        workspace,
        project,
        modelVersion
      );
    } catch (error) {
      console.error('❌ Failed to initialize InferenceService:', error);
      if (isMountedRef.current) {
        setInferenceState((prev) => ({
          ...prev,
          error: 'Failed to initialize inference service',
        }));
      }
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [apiKey, workspace, project, modelVersion]);

  /**
   * Run inference on a single frame
   */
  const runInference = useCallback(
    async (
      imageData: string,
      frameIndex: number = 0,
      totalFrames: number = 1
    ) => {
      if (!serviceRef.current) {
        console.error('❌ Inference service not initialized');
        return null;
      }

      if (!isMountedRef.current) return null;

      try {
        setInferenceState((prev) => ({
          ...prev,
          isInferencing: true,
          error: null,
          currentFrameIndex: frameIndex,
          totalFrames,
        }));

        const response = await serviceRef.current.runInference(imageData, {
          confidence: APP_CONFIG.INFERENCE_CONFIG.CONFIDENCE_THRESHOLD,
          overlap: APP_CONFIG.INFERENCE_CONFIG.NMS_OVERLAP,
          maxDetections: APP_CONFIG.INFERENCE_CONFIG.MAX_DETECTIONS,
        });

        if (isMountedRef.current) {
          // Calculate stats
          const stats = serviceRef.current.getDetectionStats(
            response.predictions
          );

          setInferenceState((prev) => ({
            ...prev,
            predictions: response.predictions,
            inferenceTime: response.time || 0,
            detectionStats: {
              totalDetections: stats.totalPredictions,
              averageConfidence: stats.averageConfidence,
              detectionClasses: stats.detectionClasses,
            },
            isInferencing: false,
          }));
        }

        return response;
      } catch (error) {
        console.error('❌ Inference error:', error);
        if (isMountedRef.current) {
          setInferenceState((prev) => ({
            ...prev,
            isInferencing: false,
            error: `Inference failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          }));
        }
        return null;
      }
    },
    []
  );

  /**
   * Run inference on multiple frames with progress tracking
   */
  const runBatchInference = useCallback(
    async (
      imageDataList: string[],
      onProgress?: (progress: number) => void
    ) => {
      if (!serviceRef.current) {
        console.error('❌ Inference service not initialized');
        return null;
      }

      if (!isMountedRef.current) return null;

      try {
        setInferenceState((prev) => ({
          ...prev,
          isInferencing: true,
          error: null,
          totalFrames: imageDataList.length,
        }));

        const results = await serviceRef.current.runBatchInference(
          imageDataList,
          (progress) => {
            if (isMountedRef.current) {
              setInferenceState((prev) => ({
                ...prev,
                currentFrameIndex: Math.floor(
                  (progress / 100) * imageDataList.length
                ),
              }));
              onProgress?.(progress);
            }
          }
        );

        if (isMountedRef.current) {
          // Calculate overall stats
          let totalDetections = 0;
          let totalConfidence = 0;
          const allClasses = new Set<string>();

          results.forEach((result) => {
            totalDetections += result.predictions.length;
            result.predictions.forEach((pred) => {
              totalConfidence += pred.confidence;
              allClasses.add(pred.class);
            });
          });

          setInferenceState((prev) => ({
            ...prev,
            predictions:
              results.length > 0 ? results[results.length - 1].predictions : [],
            detectionStats: {
              totalDetections,
              averageConfidence:
                totalDetections > 0 ? totalConfidence / totalDetections : 0,
              detectionClasses: Array.from(allClasses),
            },
            isInferencing: false,
            currentFrameIndex: imageDataList.length,
          }));
        }

        return results;
      } catch (error) {
        console.error('❌ Batch inference error:', error);
        if (isMountedRef.current) {
          setInferenceState((prev) => ({
            ...prev,
            isInferencing: false,
            error: `Batch inference failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          }));
        }
        return null;
      }
    },
    []
  );

  /**
   * Filter predictions by confidence
   */
  const filterByConfidence = useCallback((threshold: number) => {
    if (!serviceRef.current) return;

    const filtered = serviceRef.current.filterPredictionsByConfidence(
      inferenceState.predictions,
      threshold
    );

    if (isMountedRef.current) {
      setInferenceState((prev) => ({
        ...prev,
        predictions: filtered,
      }));
    }
  }, [inferenceState.predictions]);

  /**
   * Get predictions by class
   */
  const getPredictionsByClass = useCallback(
    (className: string): Prediction[] => {
      if (!serviceRef.current) return [];

      const grouped = serviceRef.current.groupPredictionsByClass(
        inferenceState.predictions
      );
      return grouped[className] || [];
    },
    [inferenceState.predictions]
  );

  /**
   * Sort predictions by confidence
   */
  const sortByConfidence = useCallback(() => {
    if (!serviceRef.current) return;

    const sorted = serviceRef.current.sortPredictionsByConfidence(
      inferenceState.predictions
    );

    if (isMountedRef.current) {
      setInferenceState((prev) => ({
        ...prev,
        predictions: sorted,
      }));
    }
  }, [inferenceState.predictions]);

  /**
   * Clear predictions
   */
  const clearPredictions = useCallback(() => {
    if (isMountedRef.current) {
      setInferenceState((prev) => ({
        ...prev,
        predictions: [],
        detectionStats: {
          totalDetections: 0,
          averageConfidence: 0,
          detectionClasses: [],
        },
        error: null,
      }));
    }
  }, []);

  /**
   * Update model version
   */
  const setModelVersion = useCallback((version: number) => {
    if (serviceRef.current) {
      serviceRef.current.setModelVersion(version);
    }
  }, []);

  /**
   * Validate inference service
   */
  const validateService = useCallback(async (): Promise<boolean> => {
    if (!serviceRef.current) return false;

    try {
      const isValid = await serviceRef.current.validateConnectivity();
      if (!isMountedRef.current) return isValid;

      if (!isValid) {
        setInferenceState((prev) => ({
          ...prev,
          error: 'Inference service connectivity check failed',
        }));
      }

      return isValid;
    } catch (error) {
      console.error('❌ Validation error:', error);
      if (isMountedRef.current) {
        setInferenceState((prev) => ({
          ...prev,
          error: 'Failed to validate inference service',
        }));
      }
      return false;
    }
  }, []);

  return {
    // State
    ...inferenceState,
    
    // Methods
    runInference,
    runBatchInference,
    filterByConfidence,
    getPredictionsByClass,
    sortByConfidence,
    clearPredictions,
    setModelVersion,
    validateService,
  };
}
