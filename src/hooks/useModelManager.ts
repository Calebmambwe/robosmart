/**
 * useModelManager Hook - Model Management State Hook
 * Manages model lifecycle: download, delete, activate
 */

import { useCallback, useState, useRef, useEffect } from 'react';
import { ModelManager, LocalModel, ModelDownloadProgress, getModelManager } from '../services/ModelManager';

export interface ModelManagerState {
  models: LocalModel[];
  activeModel: LocalModel | null;
  isDownloading: boolean;
  downloadProgress: ModelDownloadProgress | null;
  totalCacheSize: number;
  error: string | null;
  isInitialized: boolean;
}

/**
 * useModelManager - Hook for managing ML models
 * @returns Model manager state and methods
 */
export function useModelManager() {
  // State
  const [state, setState] = useState<ModelManagerState>({
    models: [],
    activeModel: null,
    isDownloading: false,
    downloadProgress: null,
    totalCacheSize: 0,
    error: null,
    isInitialized: false,
  });

  const managerRef = useRef<ModelManager | null>(null);
  const isMountedRef = useRef(true);

  // Initialize manager
  useEffect(() => {
    const initManager = async () => {
      try {
        managerRef.current = await getModelManager();

        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            models: managerRef.current!.getAllModels(),
            activeModel: managerRef.current!.getActiveModel() || null,
            totalCacheSize: managerRef.current!.getTotalCacheSize(),
            isInitialized: true,
          }));
        }
      } catch (error) {
        console.error('❌ Failed to initialize ModelManager:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            error: `Initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            isInitialized: true,
          }));
        }
      }
    };

    initManager();

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  /**
   * Download model by URL
   */
  const downloadModel = useCallback(
    async (
      modelId: string,
      downloadUrl: string,
      modelName: string
    ): Promise<string | null> => {
      if (!managerRef.current) {
        console.error('❌ ModelManager not initialized');
        return null;
      }

      if (!isMountedRef.current) return null;

      try {
        setState((prev) => ({
          ...prev,
          isDownloading: true,
          error: null,
          downloadProgress: null,
        }));

        const modelPath = await managerRef.current.downloadModel(
          modelId,
          downloadUrl,
          modelName,
          (progress) => {
            if (isMountedRef.current) {
              setState((prev) => ({
                ...prev,
                downloadProgress: progress,
              }));
            }
          }
        );

        // Update models list
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            models: managerRef.current!.getAllModels(),
            totalCacheSize: managerRef.current!.getTotalCacheSize(),
            isDownloading: false,
            downloadProgress: null,
          }));
        }

        return modelPath;
      } catch (error) {
        console.error('❌ Download failed:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            isDownloading: false,
            downloadProgress: null,
            error: `Download failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          }));
        }
        return null;
      }
    },
    []
  );

  /**
   * Download model from Roboflow
   */
  const downloadRoboflowModel = useCallback(
    async (
      workspace: string,
      project: string,
      version: number,
      apiKey: string,
      format: 'tflite' | 'onnx' | 'pb' = 'tflite'
    ): Promise<string | null> => {
      if (!managerRef.current) {
        console.error('❌ ModelManager not initialized');
        return null;
      }

      if (!isMountedRef.current) return null;

      try {
        setState((prev) => ({
          ...prev,
          isDownloading: true,
          error: null,
          downloadProgress: null,
        }));

        const modelPath = await managerRef.current.downloadRoboflowModel(
          workspace,
          project,
          version,
          format,
          apiKey,
          (progress) => {
            if (isMountedRef.current) {
              setState((prev) => ({
                ...prev,
                downloadProgress: progress,
              }));
            }
          }
        );

        // Update models list
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            models: managerRef.current!.getAllModels(),
            totalCacheSize: managerRef.current!.getTotalCacheSize(),
            isDownloading: false,
            downloadProgress: null,
          }));
        }

        return modelPath;
      } catch (error) {
        console.error('❌ Roboflow model download failed:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            isDownloading: false,
            downloadProgress: null,
            error: `Roboflow download failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          }));
        }
        return null;
      }
    },
    []
  );

  /**
   * Delete model
   */
  const deleteModel = useCallback(async (modelId: string): Promise<boolean> => {
    if (!managerRef.current) return false;

    if (!isMountedRef.current) return false;

    try {
      await managerRef.current.deleteModel(modelId);

      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          models: managerRef.current!.getAllModels(),
          activeModel: managerRef.current!.getActiveModel() || null,
          totalCacheSize: managerRef.current!.getTotalCacheSize(),
        }));
      }

      return true;
    } catch (error) {
      console.error('❌ Failed to delete model:', error);
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          error: `Delete failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }));
      }
      return false;
    }
  }, []);

  /**
   * Set active model
   */
  const setActiveModel = useCallback(async (modelId: string): Promise<boolean> => {
    if (!managerRef.current) return false;

    if (!isMountedRef.current) return false;

    try {
      await managerRef.current.setActiveModel(modelId);

      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          activeModel: managerRef.current!.getActiveModel() || null,
        }));
      }

      return true;
    } catch (error) {
      console.error('❌ Failed to set active model:', error);
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          error: `Set active failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }));
      }
      return false;
    }
  }, []);

  /**
   * Get model by ID
   */
  const getModel = useCallback(
    (modelId: string): LocalModel | undefined => {
      return managerRef.current?.getModel(modelId);
    },
    []
  );

  /**
   * Cleanup unused models
   */
  const cleanupUnused = useCallback(async (): Promise<void> => {
    if (!managerRef.current) return;

    if (!isMountedRef.current) return;

    try {
      await managerRef.current.cleanupUnusedModels();

      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          models: managerRef.current!.getAllModels(),
          totalCacheSize: managerRef.current!.getTotalCacheSize(),
        }));
      }
    } catch (error) {
      console.error('❌ Cleanup failed:', error);
    }
  }, []);

  /**
   * Get available storage
   */
  const getAvailableStorage = useCallback(async (): Promise<number> => {
    if (!managerRef.current) return 0;
    return await managerRef.current.getAvailableStorage();
  }, []);

  /**
   * Refresh models list
   */
  const refresh = useCallback(() => {
    if (!managerRef.current) return;

    if (isMountedRef.current) {
      setState((prev) => ({
        ...prev,
        models: managerRef.current!.getAllModels(),
        activeModel: managerRef.current!.getActiveModel() || null,
        totalCacheSize: managerRef.current!.getTotalCacheSize(),
      }));
    }
  }, []);

  /**
   * Clear errors
   */
  const clearError = useCallback(() => {
    if (isMountedRef.current) {
      setState((prev) => ({
        ...prev,
        error: null,
      }));
    }
  }, []);

  return {
    // State
    ...state,

    // Methods
    downloadModel,
    downloadRoboflowModel,
    deleteModel,
    setActiveModel,
    getModel,
    cleanupUnused,
    getAvailableStorage,
    refresh,
    clearError,
  };
}
