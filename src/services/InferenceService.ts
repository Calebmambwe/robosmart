/**
 * InferenceService - Real-time Object Detection
 * Provides inference capabilities for object detection on video frames
 * Uses Roboflow's inference API for predictions
 */

import axios, { AxiosInstance } from 'axios';
import APP_CONFIG from '../config/AppConfig';

// Inference Types
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Prediction {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  class: string;
  class_id: number;
}

export interface ImageMetadata {
  width: number;
  height: number;
}

export interface InferenceResponse {
  predictions: Prediction[];
  image: ImageMetadata;
  visualization?: string;
  time?: number;
}

export interface InferenceRequest {
  image: string;  // base64 encoded image
  confidence?: number;
  overlap?: number;
  max_detections?: number;
}

export interface DetectionStats {
  totalPredictions: number;
  averageConfidence: number;
  highConfidenceCount: number;
  detectionClasses: string[];
}

/**
 * InferenceService - Manages real-time object detection
 * Handles communication with Roboflow inference API
 */
export class InferenceService {
  private apiClient: AxiosInstance;
  private workspace: string;
  private project: string;
  private apiKey: string;
  private modelVersion: number = 1;
  private inferenceApiUrl = 'https://detect.roboflow.com';

  constructor(
    apiKey: string,
    workspace: string,
    project: string,
    modelVersion: number = 1
  ) {
    this.apiKey = apiKey;
    this.workspace = workspace;
    this.project = project;
    this.modelVersion = modelVersion;

    this.apiClient = axios.create({
      baseURL: this.inferenceApiUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  }

  /**
   * Run inference on a single frame
   * @param imageData - Base64 encoded image data
   * @param options - Inference options (confidence threshold, NMS overlap)
   * @returns Inference response with predictions
   */
  async runInference(
    imageData: string,
    options?: {
      confidence?: number;
      overlap?: number;
      maxDetections?: number;
    }
  ): Promise<InferenceResponse> {
    try {
      const startTime = Date.now();

      // Prepare request
      const params = new URLSearchParams();
      params.append('api_key', this.apiKey);
      params.append('image', imageData);

      // Add optional parameters
      if (options?.confidence) {
        params.append('confidence', options.confidence.toString());
      }
      if (options?.overlap) {
        params.append('overlap', options.overlap.toString());
      }
      if (options?.maxDetections) {
        params.append('max_detections', options.maxDetections.toString());
      }

      // Make inference request
      const url = `${this.inferenceApiUrl}/api/inference/${this.project}/${this.modelVersion}`;
      const response = await axios.post(url, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        timeout: 30000,
      });

      const inferenceTime = Date.now() - startTime;

      // Parse response
      const predictions = this.parsePredictions(response.data.predictions || []);

      return {
        predictions,
        image: {
          width: response.data.image?.width || 640,
          height: response.data.image?.height || 640,
        },
        time: inferenceTime,
      };
    } catch (error) {
      console.error('❌ Inference error:', error);
      throw new Error(
        `Inference failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Run inference on multiple frames (batch)
   * @param imageDataList - Array of base64 encoded images
   * @param onProgress - Callback for progress updates
   * @returns Array of inference responses
   */
  async runBatchInference(
    imageDataList: string[],
    onProgress?: (progress: number) => void
  ): Promise<InferenceResponse[]> {
    const results: InferenceResponse[] = [];

    for (let i = 0; i < imageDataList.length; i++) {
      try {
        const result = await this.runInference(imageDataList[i], {
          confidence: APP_CONFIG.INFERENCE_CONFIG.CONFIDENCE_THRESHOLD,
          overlap: APP_CONFIG.INFERENCE_CONFIG.NMS_OVERLAP,
        });
        results.push(result);

        // Update progress
        if (onProgress) {
          onProgress(((i + 1) / imageDataList.length) * 100);
        }
      } catch (error) {
        console.warn(`⚠️ Batch inference failed for frame ${i}:`, error);
        // Continue with next frame
      }
    }

    return results;
  }

  /**
   * Calculate statistics from detections
   * @param predictions - Array of predictions
   * @returns Detection statistics
   */
  getDetectionStats(predictions: Prediction[]): DetectionStats {
    const highConfidenceThreshold = 0.75;
    const classes = new Set<string>();

    let totalConfidence = 0;
    let highConfidenceCount = 0;

    predictions.forEach((pred) => {
      totalConfidence += pred.confidence;
      if (pred.confidence >= highConfidenceThreshold) {
        highConfidenceCount++;
      }
      classes.add(pred.class);
    });

    return {
      totalPredictions: predictions.length,
      averageConfidence:
        predictions.length > 0 ? totalConfidence / predictions.length : 0,
      highConfidenceCount,
      detectionClasses: Array.from(classes),
    };
  }

  /**
   * Filter predictions by confidence threshold
   * @param predictions - Array of predictions
   * @param threshold - Confidence threshold (0-1)
   * @returns Filtered predictions
   */
  filterPredictionsByConfidence(
    predictions: Prediction[],
    threshold: number
  ): Prediction[] {
    return predictions.filter((pred) => pred.confidence >= threshold);
  }

  /**
   * Group predictions by class
   * @param predictions - Array of predictions
   * @returns Predictions grouped by class
   */
  groupPredictionsByClass(predictions: Prediction[]): Record<string, Prediction[]> {
    return predictions.reduce(
      (acc, pred) => {
        if (!acc[pred.class]) {
          acc[pred.class] = [];
        }
        acc[pred.class].push(pred);
        return acc;
      },
      {} as Record<string, Prediction[]>
    );
  }

  /**
   * Sort predictions by confidence (descending)
   * @param predictions - Array of predictions
   * @returns Sorted predictions
   */
  sortPredictionsByConfidence(predictions: Prediction[]): Prediction[] {
    return [...predictions].sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Convert prediction to normalized coordinates (0-1)
   * @param prediction - Prediction with pixel coordinates
   * @param imageWidth - Image width in pixels
   * @param imageHeight - Image height in pixels
   * @returns Prediction with normalized coordinates
   */
  normalizeCoordinates(
    prediction: Prediction,
    imageWidth: number,
    imageHeight: number
  ): Prediction {
    return {
      ...prediction,
      x: prediction.x / imageWidth,
      y: prediction.y / imageHeight,
      width: prediction.width / imageWidth,
      height: prediction.height / imageHeight,
    };
  }

  /**
   * Convert normalized coordinates to pixel coordinates
   * @param prediction - Prediction with normalized coordinates
   * @param imageWidth - Image width in pixels
   * @param imageHeight - Image height in pixels
   * @returns Prediction with pixel coordinates
   */
  denormalizeCoordinates(
    prediction: Prediction,
    imageWidth: number,
    imageHeight: number
  ): Prediction {
    return {
      ...prediction,
      x: prediction.x * imageWidth,
      y: prediction.y * imageHeight,
      width: prediction.width * imageWidth,
      height: prediction.height * imageHeight,
    };
  }

  /**
   * Parse predictions from API response
   * @param predictions - Raw predictions from API
   * @returns Formatted predictions
   */
  private parsePredictions(predictions: any[]): Prediction[] {
    return predictions.map((pred) => ({
      x: pred.x || 0,
      y: pred.y || 0,
      width: pred.width || 0,
      height: pred.height || 0,
      confidence: pred.confidence || 0,
      class: pred.class || 'unknown',
      class_id: pred.class_id || -1,
    }));
  }

  /**
   * Update model version for inference
   * @param version - New model version
   */
  setModelVersion(version: number): void {
    this.modelVersion = version;
  }

  /**
   * Get current model version
   * @returns Current model version
   */
  getModelVersion(): number {
    return this.modelVersion;
  }

  /**
   * Validate inference service connectivity
   * @returns true if service is reachable
   */
  async validateConnectivity(): Promise<boolean> {
    try {
      // Attempt a minimal request to check connectivity
      const params = new URLSearchParams();
      params.append('api_key', this.apiKey);

      // Use a 1x1 white pixel as minimal test image
      const testImage = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
      params.append('image', testImage);

      const url = `${this.inferenceApiUrl}/api/inference/${this.project}/${this.modelVersion}`;

      const response = await axios.post(url, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        timeout: 10000,
      });

      return response.status === 200;
    } catch (error) {
      console.error('❌ Inference service connectivity check failed:', error);
      return false;
    }
  }

  /**
   * Calculate inference metrics
   * @param responses - Array of inference responses
   * @returns Performance metrics
   */
  calculateMetrics(responses: InferenceResponse[]) {
    if (responses.length === 0) {
      return {
        totalFrames: 0,
        averageInferenceTime: 0,
        totalPredictions: 0,
        averageDetectionsPerFrame: 0,
      };
    }

    const totalTime = responses.reduce((sum, r) => sum + (r.time || 0), 0);
    const totalPredictions = responses.reduce(
      (sum, r) => sum + r.predictions.length,
      0
    );

    return {
      totalFrames: responses.length,
      averageInferenceTime: totalTime / responses.length,
      totalPredictions,
      averageDetectionsPerFrame: totalPredictions / responses.length,
    };
  }
}

/**
 * Create and initialize InferenceService
 * @param apiKey - Roboflow API key
 * @param workspace - Roboflow workspace
 * @param project - Roboflow project name
 * @param modelVersion - Model version (default 1)
 * @returns Initialized InferenceService
 */
export function createInferenceService(
  apiKey: string,
  workspace: string,
  project: string,
  modelVersion: number = 1
): InferenceService {
  return new InferenceService(apiKey, workspace, project, modelVersion);
}
