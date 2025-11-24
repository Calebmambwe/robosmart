// Roboflow API Service
// Handles all interactions with Roboflow API

import axios, { AxiosInstance, AxiosError } from 'axios';
import * as FileSystem from 'expo-file-system/legacy';
import { RoboflowConfig, UploadResponse, TrainingStatus, APIResponse } from '../types';
import { API_TIMEOUT } from '../utils/constants';

class RoboflowService {
  private client: AxiosInstance;
  private config: RoboflowConfig;
  private baseUrl = 'https://api.roboflow.com';

  constructor(config: RoboflowConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Upload video to Roboflow dataset
   */
  async uploadVideo(videoUri: string, fileName: string): Promise<UploadResponse> {
    try {
      console.log('🚀 Starting video upload:', fileName);

      const formData = new FormData();
      formData.append('api_key', this.config.apiKey);
      formData.append('name', fileName);

      // Get file info
      const fileInfo = await FileSystem.getInfoAsync(videoUri);
      if (!fileInfo.exists) {
        throw new Error('Video file not found');
      }

      // Append video file
      formData.append('file', {
        uri: videoUri,
        type: 'video/mp4',
        name: fileName,
      } as any);

      const uploadUrl = `${this.baseUrl}/dataset/${this.config.workspace}/${this.config.project}/upload`;

      const response = await axios.post(uploadUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: API_TIMEOUT,
      });

      console.log('✅ Video uploaded successfully:', response.data);

      return {
        id: response.data.id || 'success',
        success: true,
        message: 'Video uploaded successfully',
        url: response.data.url,
      };
    } catch (error) {
      console.error('❌ Video upload failed:', error);
      const message = error instanceof AxiosError ? error.message : 'Upload failed';
      return {
        id: '',
        success: false,
        message,
      };
    }
  }

  /**
   * Upload image frames to Roboflow
   */
  async uploadImage(imageUri: string, fileName: string): Promise<UploadResponse> {
    try {
      console.log('🚀 Uploading frame:', fileName);

      const formData = new FormData();
      formData.append('api_key', this.config.apiKey);
      formData.append('name', fileName);

      // Check if file exists
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (!fileInfo.exists) {
        throw new Error('Image file not found');
      }

      // Append image file
      formData.append('file', {
        uri: imageUri,
        type: 'image/jpeg',
        name: fileName,
      } as any);

      const uploadUrl = `${this.baseUrl}/dataset/${this.config.workspace}/${this.config.project}/upload`;

      const response = await axios.post(uploadUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: API_TIMEOUT,
      });

      console.log('✅ Frame uploaded successfully');

      return {
        id: response.data.id || 'success',
        success: true,
        message: 'Frame uploaded successfully',
      };
    } catch (error) {
      console.error('❌ Frame upload failed:', error);
      const message = error instanceof AxiosError ? error.message : 'Upload failed';
      return {
        id: '',
        success: false,
        message,
      };
    }
  }

  /**
   * Upload multiple frames/images in batch
   */
  async uploadFrames(frames: string[]): Promise<UploadResponse[]> {
    try {
      console.log(`📦 Uploading ${frames.length} frames in batches`);

      const uploadPromises = frames.map((frame, index) =>
        this.uploadImage(frame, `frame_${Date.now()}_${index}.jpg`)
      );

      const results = await Promise.all(uploadPromises);
      const successCount = results.filter(r => r.success).length;

      console.log(`✅ Batch upload complete: ${successCount}/${frames.length} frames uploaded`);

      return results;
    } catch (error) {
      console.error('❌ Batch upload failed:', error);
      return frames.map(() => ({
        id: '',
        success: false,
        message: 'Batch upload failed',
      }));
    }
  }

  /**
   * Generate new dataset version
   */
  async generateVersion(): Promise<number> {
    try {
      console.log('🔄 Generating dataset version');

      const generateUrl = `${this.baseUrl}/${this.config.workspace}/${this.config.project}/generate`;

      const body = {
        api_key: this.config.apiKey,
        preprocessing: ['auto-orient', 'resize'],
        augmentation: ['flip', 'rotation', 'brightness'],
      };

      const response = await this.client.post(generateUrl, body);

      const version = response.data.version || 1;
      console.log(`✅ Dataset version generated: v${version}`);

      return version;
    } catch (error) {
      console.error('❌ Version generation failed:', error);
      throw error;
    }
  }

  /**
   * Start model training
   */
  async startTraining(modelType: string = 'yolov8'): Promise<boolean> {
    try {
      console.log('🎯 Starting model training');

      // Generate version if not already done
      const version = this.config.version || (await this.generateVersion());

      const trainUrl = `${this.baseUrl}/${this.config.workspace}/${this.config.project}/${version}/train`;

      const body = {
        api_key: this.config.apiKey,
        model: modelType,
        epochs: 100,
        batch_size: 16,
        subdivisions: 1,
        learning_rate: 0.001,
      };

      const response = await this.client.post(trainUrl, body);

      console.log('✅ Training started successfully:', response.data);
      return true;
    } catch (error) {
      console.error('❌ Training failed to start:', error);
      return false;
    }
  }

  /**
   * Check training status
   */
  async checkTrainingStatus(): Promise<TrainingStatus> {
    try {
      const version = this.config.version || 1;
      const statusUrl = `${this.baseUrl}/${this.config.workspace}/${this.config.project}/${version}`;

      const response = await this.client.get(statusUrl, {
        params: { api_key: this.config.apiKey },
      });

      const data = response.data;

      if (data.status === 'completed') {
        return {
          status: 'completed',
          progress: 100,
          modelUrl: data.model?.download_url,
          version: data.version,
        };
      } else if (data.status === 'training' || data.status === 'processing') {
        return {
          status: 'training',
          progress: data.progress || 50,
          version: data.version,
        };
      } else if (data.status === 'failed' || data.status === 'error') {
        return {
          status: 'failed',
          progress: 0,
          error: data.error || 'Training failed',
        };
      } else {
        return {
          status: 'pending',
          progress: 0,
          version: data.version,
        };
      }
    } catch (error) {
      console.error('❌ Status check failed:', error);
      return {
        status: 'failed',
        progress: 0,
        error: 'Failed to check training status',
      };
    }
  }

  /**
   * Run inference on image
   */
  async runInference(imageUri: string, confidence: number = 0.5): Promise<any> {
    try {
      console.log('🔍 Running inference');

      const version = this.config.version || 1;
      const inferenceUrl = `${this.baseUrl}/${this.config.workspace}/${this.config.project}/${version}/predict`;

      // Read image as base64
      const base64 = await FileSystem.readAsStringAsync(imageUri);

      const body = {
        api_key: this.config.apiKey,
        image: base64,
        confidence: confidence,
        overlap: 0.3,
        max_detections: 100,
      };

      const response = await this.client.post(inferenceUrl, body);

      console.log('✅ Inference complete');
      return {
        success: true,
        predictions: response.data.predictions || [],
        confidence,
      };
    } catch (error) {
      console.error('❌ Inference failed:', error);
      return {
        success: false,
        predictions: [],
        error: 'Inference failed',
      };
    }
  }

  /**
   * Validate API credentials
   */
  async validateCredentials(): Promise<boolean> {
    try {
      console.log('🔐 Validating Roboflow credentials');

      const statusUrl = `${this.baseUrl}/${this.config.workspace}/${this.config.project}`;
      const response = await this.client.get(statusUrl, {
        params: { api_key: this.config.apiKey },
      });

      console.log('✅ Credentials valid');
      return response.status === 200;
    } catch (error) {
      console.error('❌ Invalid credentials:', error);
      return false;
    }
  }
}

export default RoboflowService;
