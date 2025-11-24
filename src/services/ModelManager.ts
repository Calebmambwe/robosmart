/**
 * ModelManager - Model Download and Management Service
 * Handles downloading, storing, and managing ML models locally
 */

import axios from 'axios';
import * as FileSystem from 'expo-file-system/legacy';
import APP_CONFIG from '../config/AppConfig';

export interface ModelMetadata {
  id: string;
  name: string;
  version: number;
  size: number;
  downloadedAt: number;
  lastUsed: number;
  isActive: boolean;
  format: 'tflite' | 'onnx' | 'pb';
  checksumSHA256?: string;
}

export interface ModelDownloadProgress {
  modelId: string;
  downloaded: number;
  total: number;
  progress: number;
}

export interface LocalModel {
  metadata: ModelMetadata;
  filePath: string;
  isAvailable: boolean;
}

/**
 * ModelManager - Manages model lifecycle
 */
export class ModelManager {
  private modelsDirectory: string;
  private metadataFileName = 'metadata.json';
  private cache: Map<string, LocalModel> = new Map();

  constructor() {
    // Get document directory safely
    const baseDir = (FileSystem as any).documentDirectory || '';
    this.modelsDirectory = `${baseDir}${APP_CONFIG.MODEL_MANAGEMENT.CACHE_DIRECTORY}`;
  }

  /**
   * Initialize model manager - create directories and load metadata
   */
  async initialize(): Promise<void> {
    try {
      // Create models directory if it doesn't exist
      const dirInfo = await FileSystem.getInfoAsync(this.modelsDirectory);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.modelsDirectory, {
          intermediates: true,
        });
      }

      // Load existing models
      await this.loadLocalModels();
    } catch (error) {
      console.error('❌ Failed to initialize ModelManager:', error);
      throw new Error(
        `ModelManager initialization failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  /**
   * Download model from URL
   * @param modelId - Unique model identifier
   * @param downloadUrl - URL to download model from
   * @param modelName - Human-readable model name
   * @param onProgress - Progress callback
   * @returns Path to downloaded model
   */
  async downloadModel(
    modelId: string,
    downloadUrl: string,
    modelName: string,
    onProgress?: (progress: ModelDownloadProgress) => void
  ): Promise<string> {
    try {
      // Check if model already exists
      if (this.cache.has(modelId)) {
        console.log(`✅ Model ${modelId} already exists locally`);
        return (this.cache.get(modelId)!).filePath;
      }

      // Check storage limits
      await this.checkStorageLimit(modelId);

      const modelFileName = `${modelId}.tflite`;
      const modelPath = `${this.modelsDirectory}/${modelFileName}`;

      // Download with progress
      const downloadResumable = FileSystem.createDownloadResumable(
        downloadUrl,
        modelPath,
        {},
        (progressEvent) => {
          // Fix: use totalBytesWritten instead of totalBytesSent
          const totalWritten = (progressEvent as any).totalBytesWritten || 0;
          const totalExpected = (progressEvent as any).totalBytesExpectedToWrite || 0;
          const progress = totalExpected ? totalWritten / totalExpected : 0;

          onProgress?.({
            modelId,
            downloaded: totalWritten,
            total: totalExpected,
            progress: progress * 100,
          });
        }
      );

      const result = await downloadResumable.downloadAsync();

      if (!result?.uri) {
        throw new Error('Download failed - no URI returned');
      }

      // Get file size
      const fileInfo = await FileSystem.getInfoAsync(modelPath);
      const fileSize = (fileInfo as any).size || 0;

      // Create metadata
      const metadata: ModelMetadata = {
        id: modelId,
        name: modelName,
        version: 1,
        size: fileSize,
        downloadedAt: Date.now(),
        lastUsed: Date.now(),
        isActive: true,
        format: 'tflite',
      };

      // Save metadata
      await this.saveModelMetadata(modelId, metadata);

      // Cache the model
      this.cache.set(modelId, {
        metadata,
        filePath: modelPath,
        isAvailable: true,
      });

      console.log(`✅ Model ${modelId} downloaded successfully (${fileSize} bytes)`);
      return modelPath;
    } catch (error) {
      console.error(`❌ Model download failed for ${modelId}:`, error);
      throw new Error(
        `Model download failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Download model from Roboflow
   * @param workspace - Roboflow workspace
   * @param project - Roboflow project
   * @param version - Model version
   * @param format - Model format (tflite, onnx, etc.)
   * @param apiKey - Roboflow API key
   * @param onProgress - Progress callback
   * @returns Path to downloaded model
   */
  async downloadRoboflowModel(
    workspace: string,
    project: string,
    version: number,
    format: 'tflite' | 'onnx' | 'pb' = 'tflite',
    apiKey: string,
    onProgress?: (progress: ModelDownloadProgress) => void
  ): Promise<string> {
    try {
      const modelId = `${workspace}-${project}-v${version}`;
      
      // Check if already downloaded
      if (this.cache.has(modelId)) {
        console.log(`✅ Roboflow model ${modelId} already cached`);
        return (this.cache.get(modelId)!).filePath;
      }

      // Construct Roboflow download URL
      const downloadUrl = `https://api.roboflow.com/model/${workspace}/${project}/${version}?api_key=${apiKey}&format=${format}`;

      return await this.downloadModel(
        modelId,
        downloadUrl,
        `${project} v${version}`,
        onProgress
      );
    } catch (error) {
      console.error('❌ Roboflow model download failed:', error);
      throw error;
    }
  }

  /**
   * Get local model by ID
   * @param modelId - Model identifier
   * @returns Local model or undefined
   */
  getModel(modelId: string): LocalModel | undefined {
    return this.cache.get(modelId);
  }

  /**
   * Get all local models
   * @returns Array of all local models
   */
  getAllModels(): LocalModel[] {
    return Array.from(this.cache.values());
  }

  /**
   * Delete model by ID
   * @param modelId - Model identifier
   */
  async deleteModel(modelId: string): Promise<void> {
    try {
      const model = this.cache.get(modelId);
      if (!model) {
        throw new Error(`Model ${modelId} not found`);
      }

      // Delete file
      await FileSystem.deleteAsync(model.filePath);

      // Delete metadata
      const metadataPath = `${this.modelsDirectory}/${modelId}_${this.metadataFileName}`;
      const metadataExists = await FileSystem.getInfoAsync(metadataPath);
      if (metadataExists.exists) {
        await FileSystem.deleteAsync(metadataPath);
      }

      // Remove from cache
      this.cache.delete(modelId);
      console.log(`✅ Model ${modelId} deleted`);
    } catch (error) {
      console.error(`❌ Failed to delete model ${modelId}:`, error);
      throw error;
    }
  }

  /**
   * Set model as active
   * @param modelId - Model identifier
   */
  async setActiveModel(modelId: string): Promise<void> {
    try {
      const model = this.cache.get(modelId);
      if (!model) {
        throw new Error(`Model ${modelId} not found`);
      }

      // Deactivate other models
      this.cache.forEach((m) => {
        m.metadata.isActive = false;
      });

      // Activate selected model
      model.metadata.isActive = true;
      model.metadata.lastUsed = Date.now();

      // Save metadata
      await this.saveModelMetadata(modelId, model.metadata);
      console.log(`✅ Model ${modelId} set as active`);
    } catch (error) {
      console.error(`❌ Failed to set active model:`, error);
      throw error;
    }
  }

  /**
   * Get active model
   * @returns Active model or undefined
   */
  getActiveModel(): LocalModel | undefined {
    return Array.from(this.cache.values()).find((m) => m.metadata.isActive);
  }

  /**
   * Clear old/unused models based on cache policy
   */
  async cleanupUnusedModels(): Promise<void> {
    try {
      const models = Array.from(this.cache.values());
      const maxModels = APP_CONFIG.MODEL_MANAGEMENT.MAX_LOCAL_MODELS;

      if (models.length > maxModels) {
        // Sort by last used time
        models.sort((a, b) => a.metadata.lastUsed - b.metadata.lastUsed);

        // Delete oldest models
        const toDelete = models.length - maxModels;
        for (let i = 0; i < toDelete; i++) {
          await this.deleteModel(models[i].metadata.id);
        }

        console.log(`✅ Cleaned up ${toDelete} old models`);
      }
    } catch (error) {
      console.error('❌ Failed to cleanup models:', error);
    }
  }

  /**
   * Get available storage space
   * @returns Available space in MB
   */
  async getAvailableStorage(): Promise<number> {
    try {
      const fsinfo = await FileSystem.getFreeDiskStorageAsync?.();
      return (fsinfo || 0) / (1024 * 1024); // Convert to MB
    } catch (error) {
      console.warn('⚠️ Could not determine available storage:', error);
      return 0;
    }
  }

  /**
   * Get total cache size
   * @returns Total size in MB
   */
  getTotalCacheSize(): number {
    let totalSize = 0;
    this.cache.forEach((model) => {
      totalSize += model.metadata.size;
    });
    return totalSize / (1024 * 1024); // Convert to MB
  }

  /**
   * Private method: Check storage limits before download
   */
  private async checkStorageLimit(modelId: string): Promise<void> {
    const availableSpace = await this.getAvailableStorage();
    const maxAllowed = APP_CONFIG.MODEL_MANAGEMENT.MAX_MODEL_SIZE_MB;

    // Cleanup if needed
    if (this.getTotalCacheSize() + maxAllowed > availableSpace * 0.9) {
      await this.cleanupUnusedModels();
    }

    // Check again after cleanup
    const newAvailableSpace = await this.getAvailableStorage();
    if (newAvailableSpace < maxAllowed) {
      throw new Error(
        `Not enough storage space. Need ${maxAllowed}MB, have ${newAvailableSpace}MB`
      );
    }
  }

  /**
   * Private method: Load local models from storage
   */
  private async loadLocalModels(): Promise<void> {
    try {
      const files = await FileSystem.readDirectoryAsync(this.modelsDirectory);

      for (const file of files) {
        if (file.endsWith('.tflite')) {
          const modelId = file.replace('.tflite', '');
          const metadataPath = `${this.modelsDirectory}/${modelId}_${this.metadataFileName}`;

          try {
            const metadataContent = await FileSystem.readAsStringAsync(
              metadataPath
            );
            const metadata = JSON.parse(metadataContent) as ModelMetadata;

            const modelPath = `${this.modelsDirectory}/${file}`;
            this.cache.set(modelId, {
              metadata,
              filePath: modelPath,
              isAvailable: true,
            });
          } catch (error) {
            console.warn(`⚠️ Failed to load metadata for ${modelId}:`, error);
          }
        }
      }

      console.log(`✅ Loaded ${this.cache.size} local models`);
    } catch (error) {
      console.warn('⚠️ Failed to load local models:', error);
    }
  }

  /**
   * Private method: Save model metadata to storage
   */
  private async saveModelMetadata(
    modelId: string,
    metadata: ModelMetadata
  ): Promise<void> {
    try {
      const metadataPath = `${this.modelsDirectory}/${modelId}_${this.metadataFileName}`;
      await FileSystem.writeAsStringAsync(
        metadataPath,
        JSON.stringify(metadata, null, 2)
      );
    } catch (error) {
      console.error(`❌ Failed to save metadata for ${modelId}:`, error);
      throw error;
    }
  }
}

/**
 * Singleton instance of ModelManager
 */
let modelManagerInstance: ModelManager | null = null;

/**
 * Get or create ModelManager instance
 */
export async function getModelManager(): Promise<ModelManager> {
  if (!modelManagerInstance) {
    modelManagerInstance = new ModelManager();
    await modelManagerInstance.initialize();
  }
  return modelManagerInstance;
}

export default ModelManager;
