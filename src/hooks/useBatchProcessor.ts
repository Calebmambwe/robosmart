/**
 * useBatchProcessor Hook - Batch Processing State Management
 * Manages queue, processing, and batch operations
 */

import { useCallback, useState, useRef, useEffect } from 'react';
import { BatchProcessor, QueuedVideo, BatchStats, BatchProcessorOptions, createBatchProcessor } from '../services/BatchProcessor';
import roboflowService from '../services/RoboflowService';
import { InferenceService } from '../services/InferenceService';

export interface BatchProcessorState {
  queue: QueuedVideo[];
  isProcessing: boolean;
  statistics: BatchStats;
  error: string | null;
  isInitialized: boolean;
  statusSummary: {
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    total: number;
  };
}

/**
 * useBatchProcessor - Hook for batch video processing
 * @param options - Batch processor options
 * @param roboflowServiceParam - Optional Roboflow service for uploads
 * @param inferenceService - Optional inference service for detections
 * @returns Batch processor state and methods
 */
export function useBatchProcessor(
  options?: BatchProcessorOptions,
  roboflowServiceParam?: any,
  inferenceService?: InferenceService
) {
  // State
  const [state, setState] = useState<BatchProcessorState>({
    queue: [],
    isProcessing: false,
    statistics: {
      totalVideos: 0,
      processedVideos: 0,
      failedVideos: 0,
      successRate: 0,
      totalFrames: 0,
      averageFramesPerVideo: 0,
      totalProcessingTime: 0,
      averageTimePerVideo: 0,
    },
    error: null,
    isInitialized: false,
    statusSummary: {
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      total: 0,
    },
  });

  const processorRef = useRef<BatchProcessor | null>(null);
  const isMountedRef = useRef(true);

  // Initialize processor
  useEffect(() => {
    const initProcessor = async () => {
      try {
        processorRef.current = await createBatchProcessor(
          options,
          roboflowServiceParam,
          inferenceService
        );

        // Set up listeners
        if (processorRef.current) {
          processorRef.current.onProcessingChange((queue) => {
            if (isMountedRef.current) {
              setState((prev) => ({
                ...prev,
                queue,
                isProcessing: queue.some((v) => v.status === 'processing'),
                statistics: processorRef.current!.getStatistics(),
                statusSummary: processorRef.current!.getStatusSummary(),
              }));
            }
          });

          processorRef.current.onError((error, videoId) => {
            if (isMountedRef.current) {
              setState((prev) => ({
                ...prev,
                error: `Error processing ${videoId}: ${error}`,
              }));
            }
          });
        }

        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            isInitialized: true,
          }));
        }
      } catch (error) {
        console.error('❌ Failed to initialize BatchProcessor:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            error: `Initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            isInitialized: true,
          }));
        }
      }
    };

    initProcessor();

    return () => {
      isMountedRef.current = false;
    };
  }, [options, roboflowServiceParam, inferenceService]);

  /**
   * Add video to queue
   */
  const addVideo = useCallback(
    (videoUri: string, videoName?: string): string | null => {
      if (!processorRef.current) return null;

      try {
        const id = processorRef.current.addToQueue(videoUri, videoName);
        return id;
      } catch (error) {
        console.error('❌ Failed to add video:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            error: `Add failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          }));
        }
        return null;
      }
    },
    []
  );

  /**
   * Add multiple videos to queue
   */
  const addMultipleVideos = useCallback(
    (videos: Array<{ uri: string; name?: string }>): string[] => {
      if (!processorRef.current) return [];

      try {
        const ids = processorRef.current.addMultipleToQueue(videos);
        return ids;
      } catch (error) {
        console.error('❌ Failed to add multiple videos:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            error: `Add multiple failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          }));
        }
        return [];
      }
    },
    []
  );

  /**
   * Process queue
   */
  const processQueue = useCallback(async (): Promise<void> => {
    if (!processorRef.current) return;

    try {
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          isProcessing: true,
          error: null,
        }));
      }

      await processorRef.current.processQueue();

      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          isProcessing: false,
          statistics: processorRef.current!.getStatistics(),
        }));
      }
    } catch (error) {
      console.error('❌ Queue processing error:', error);
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          isProcessing: false,
          error: `Processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }));
      }
    }
  }, []);

  /**
   * Cancel video processing
   */
  const cancelVideo = useCallback((videoId: string): boolean => {
    if (!processorRef.current) return false;

    try {
      const result = processorRef.current.cancelVideo(videoId);
      if (result && isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          queue: processorRef.current!.getAllVideos(),
          statusSummary: processorRef.current!.getStatusSummary(),
        }));
      }
      return result;
    } catch (error) {
      console.error('❌ Failed to cancel video:', error);
      return false;
    }
  }, []);

  /**
   * Remove video from queue
   */
  const removeVideo = useCallback((videoId: string): boolean => {
    if (!processorRef.current) return false;

    try {
      const result = processorRef.current.removeVideo(videoId);
      if (result && isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          queue: processorRef.current!.getAllVideos(),
          statusSummary: processorRef.current!.getStatusSummary(),
        }));
      }
      return result;
    } catch (error) {
      console.error('❌ Failed to remove video:', error);
      return false;
    }
  }, []);

  /**
   * Clear queue
   */
  const clearQueue = useCallback((): void => {
    if (!processorRef.current) return;

    try {
      processorRef.current.clearQueue();
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          queue: [],
          statusSummary: {
            pending: 0,
            processing: 0,
            completed: 0,
            failed: 0,
            total: 0,
          },
        }));
      }
    } catch (error) {
      console.error('❌ Failed to clear queue:', error);
    }
  }, []);

  /**
   * Pause processing
   */
  const pauseProcessing = useCallback((): void => {
    if (!processorRef.current) return;
    processorRef.current.pauseProcessing();
    if (isMountedRef.current) {
      setState((prev) => ({
        ...prev,
        isProcessing: false,
      }));
    }
  }, []);

  /**
   * Resume processing
   */
  const resumeProcessing = useCallback(async (): Promise<void> => {
    if (!processorRef.current) return;

    try {
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          isProcessing: true,
        }));
      }

      await processorRef.current.resumeProcessing();

      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          isProcessing: false,
        }));
      }
    } catch (error) {
      console.error('❌ Failed to resume processing:', error);
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          isProcessing: false,
          error: `Resume failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }));
      }
    }
  }, []);

  /**
   * Get video by ID
   */
  const getVideo = useCallback(
    (videoId: string): QueuedVideo | undefined => {
      if (!processorRef.current) return undefined;
      return processorRef.current.getVideo(videoId);
    },
    []
  );

  /**
   * Clear error
   */
  const clearError = useCallback((): void => {
    if (isMountedRef.current) {
      setState((prev) => ({
        ...prev,
        error: null,
      }));
    }
  }, []);

  /**
   * Refresh statistics
   */
  const refreshStatistics = useCallback((): void => {
    if (!processorRef.current || !isMountedRef.current) return;

    setState((prev) => ({
      ...prev,
      statistics: processorRef.current!.getStatistics(),
      statusSummary: processorRef.current!.getStatusSummary(),
    }));
  }, []);

  return {
    // State
    ...state,

    // Methods
    addVideo,
    addMultipleVideos,
    processQueue,
    cancelVideo,
    removeVideo,
    clearQueue,
    pauseProcessing,
    resumeProcessing,
    getVideo,
    clearError,
    refreshStatistics,
  };
}
