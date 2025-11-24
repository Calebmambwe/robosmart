/**
 * BatchProcessor - Batch Video Processing Service
 * Handles queuing, processing, and managing multiple videos
 */

import { ProcessedFrame, VideoMetadata } from '../types';
import videoProcessor from './VideoProcessor';
import roboflowService from './RoboflowService';
import { InferenceService } from './InferenceService';
import APP_CONFIG from '../config/AppConfig';

export interface QueuedVideo {
  id: string;
  uri: string;
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  error?: string;
  startTime?: number;
  endTime?: number;
  framesExtracted?: number;
  framesUploaded?: number;
}

export interface BatchStats {
  totalVideos: number;
  processedVideos: number;
  failedVideos: number;
  successRate: number;
  totalFrames: number;
  averageFramesPerVideo: number;
  totalProcessingTime: number;
  averageTimePerVideo: number;
}

export interface BatchProcessorOptions {
  simultaneousProcessing?: number;
  autoStartProcessing?: boolean;
  skipOnError?: boolean;
  removeProcessedVideos?: boolean;
}

/**
 * BatchProcessor - Queue-based video processing
 */
export class BatchProcessor {
  private queue: Map<string, QueuedVideo> = new Map();
  private videoProcessorInstance: any;
  private roboflowServiceInstance: any = null;
  private inferenceServiceInstance: InferenceService | null = null;
  private currentlyProcessing: Set<string> = new Set();
  private options: BatchProcessorOptions;
  private processingListener: ((queue: QueuedVideo[]) => void) | null = null;
  private errorListener: ((error: string, videoId: string) => void) | null = null;

  constructor(options: BatchProcessorOptions = {}) {
    this.videoProcessorInstance = videoProcessor;
    this.options = {
      simultaneousProcessing: 1,
      autoStartProcessing: true,
      skipOnError: true,
      removeProcessedVideos: false,
      ...options,
    };
  }

  /**
   * Initialize batch processor with optional services
   */
  async initialize(
    roboflowServiceParam?: any,
    inferenceServiceParam?: InferenceService
  ): Promise<void> {
    try {
      this.roboflowServiceInstance = roboflowServiceParam || null;
      this.inferenceServiceInstance = inferenceServiceParam || null;
      console.log('✅ BatchProcessor initialized');
    } catch (error) {
      console.error('❌ Failed to initialize BatchProcessor:', error);
      throw error;
    }
  }

  /**
   * Add video to processing queue
   */
  addToQueue(
    videoUri: string,
    videoName: string = 'video'
  ): string {
    const id = `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const queuedVideo: QueuedVideo = {
      id,
      uri: videoUri,
      name: videoName,
      status: 'pending',
      progress: 0,
    };

    this.queue.set(id, queuedVideo);
    console.log(`✅ Video ${videoName} added to queue (ID: ${id})`);

    // Start processing if enabled
    if (this.options.autoStartProcessing) {
      this.processQueue();
    }

    // Notify listeners
    this.notifyProcessingChange();

    return id;
  }

  /**
   * Add multiple videos to queue
   */
  addMultipleToQueue(
    videos: Array<{ uri: string; name?: string }>
  ): string[] {
    const ids: string[] = [];

    for (const video of videos) {
      const id = this.addToQueue(video.uri, video.name || 'video');
      ids.push(id);
    }

    return ids;
  }

  /**
   * Process the queue sequentially
   */
  async processQueue(): Promise<void> {
    try {
      const maxSimultaneous = this.options.simultaneousProcessing || 1;

      while (this.hasUnprocessedVideos()) {
        // Check concurrent limit
        if (this.currentlyProcessing.size >= maxSimultaneous) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          continue;
        }

        // Get next pending video
        const nextVideo = this.getNextPendingVideo();
        if (!nextVideo) break;

        // Process video
        await this.processVideo(nextVideo.id);
      }

      console.log('✅ Queue processing complete');
    } catch (error) {
      console.error('❌ Queue processing error:', error);
      if (this.errorListener) {
        this.errorListener(
          `Queue error: ${error instanceof Error ? error.message : 'Unknown'}`,
          'batch'
        );
      }
    }
  }

  /**
   * Process single video
   */
  private async processVideo(videoId: string): Promise<void> {
    const video = this.queue.get(videoId);
    if (!video) return;

    try {
      this.currentlyProcessing.add(videoId);
      video.status = 'processing';
      video.startTime = Date.now();
      video.progress = 0;

      console.log(`🎬 Processing: ${video.name}`);

      // Step 1: Extract frames
      console.log(`📸 Extracting frames...`);
      const frames = await this.videoProcessorInstance.extractFrames(video.uri, {
        frameRate: APP_CONFIG.VIDEO.FRAME_EXTRACTION_RATE,
        maxFrames: APP_CONFIG.VIDEO.MAX_FRAMES_TO_EXTRACT,
        quality: APP_CONFIG.VIDEO.FRAME_QUALITY,
      });

      video.framesExtracted = frames.length;
      video.progress = 33;
      this.notifyProcessingChange();

      // Step 2: Preprocess frames
      console.log(`🔄 Preprocessing frames...`);
      const preprocessedFrames = await this.videoProcessorInstance.preprocessFrames(frames);
      video.progress = 66;
      this.notifyProcessingChange();

      // Step 3: Upload to Roboflow (if service available)
      if (this.roboflowServiceInstance && preprocessedFrames.length > 0) {
        console.log(`📤 Uploading frames...`);
        try {
          await this.roboflowServiceInstance.uploadFrames(
            preprocessedFrames.map((f: ProcessedFrame) => f.uri)
          );
          video.framesUploaded = preprocessedFrames.length;
        } catch (error) {
          console.warn(`⚠️ Upload failed, continuing:`, error);
        }
      }

      video.progress = 100;
      video.status = 'completed';
      video.endTime = Date.now();

      console.log(`✅ Video ${video.name} processed successfully`);
    } catch (error) {
      console.error(`❌ Error processing ${videoId}:`, error);
      video.status = 'failed';
      video.error = error instanceof Error ? error.message : 'Unknown error';
      video.endTime = Date.now();

      if (this.errorListener) {
        this.errorListener(video.error, videoId);
      }

      if (!this.options.skipOnError) {
        throw error;
      }
    } finally {
      this.currentlyProcessing.delete(videoId);
      this.notifyProcessingChange();

      // Cleanup if enabled
      if (this.options.removeProcessedVideos && video.status === 'completed') {
        this.queue.delete(videoId);
      }
    }
  }

  /**
   * Get next pending video from queue
   */
  private getNextPendingVideo(): QueuedVideo | null {
    for (const video of this.queue.values()) {
      if (video.status === 'pending') {
        return video;
      }
    }
    return null;
  }

  /**
   * Check if there are unprocessed videos
   */
  private hasUnprocessedVideos(): boolean {
    for (const video of this.queue.values()) {
      if (video.status === 'pending' || video.status === 'processing') {
        return true;
      }
    }
    return false;
  }

  /**
   * Get video by ID
   */
  getVideo(videoId: string): QueuedVideo | undefined {
    return this.queue.get(videoId);
  }

  /**
   * Get all videos in queue
   */
  getAllVideos(): QueuedVideo[] {
    return Array.from(this.queue.values());
  }

  /**
   * Remove video from queue
   */
  removeVideo(videoId: string): boolean {
    return this.queue.delete(videoId);
  }

  /**
   * Clear entire queue
   */
  clearQueue(): void {
    this.queue.clear();
    console.log('✅ Queue cleared');
    this.notifyProcessingChange();
  }

  /**
   * Cancel processing of specific video
   */
  cancelVideo(videoId: string): boolean {
    const video = this.queue.get(videoId);
    if (!video || video.status === 'completed' || video.status === 'failed') {
      return false;
    }

    video.status = 'failed';
    video.error = 'Cancelled by user';
    this.currentlyProcessing.delete(videoId);
    this.notifyProcessingChange();
    return true;
  }

  /**
   * Pause queue processing
   */
  pauseProcessing(): void {
    console.log('⏸️ Queue processing paused');
  }

  /**
   * Resume queue processing
   */
  async resumeProcessing(): Promise<void> {
    console.log('▶️ Queue processing resumed');
    await this.processQueue();
  }

  /**
   * Get batch statistics
   */
  getStatistics(): BatchStats {
    const videos = Array.from(this.queue.values());
    const completedVideos = videos.filter((v) => v.status === 'completed');
    const failedVideos = videos.filter((v) => v.status === 'failed');

    const totalFrames = videos.reduce((sum, v) => sum + (v.framesExtracted || 0), 0);
    const totalTime = videos.reduce((sum, v) => {
      if (v.startTime && v.endTime) {
        return sum + (v.endTime - v.startTime);
      }
      return sum;
    }, 0);

    return {
      totalVideos: videos.length,
      processedVideos: completedVideos.length,
      failedVideos: failedVideos.length,
      successRate:
        videos.length > 0 ? (completedVideos.length / videos.length) * 100 : 0,
      totalFrames,
      averageFramesPerVideo:
        completedVideos.length > 0
          ? totalFrames / completedVideos.length
          : 0,
      totalProcessingTime: totalTime,
      averageTimePerVideo:
        completedVideos.length > 0
          ? totalTime / completedVideos.length
          : 0,
    };
  }

  /**
   * Register processing change listener
   */
  onProcessingChange(
    listener: (queue: QueuedVideo[]) => void
  ): () => void {
    this.processingListener = listener;
    return () => {
      this.processingListener = null;
    };
  }

  /**
   * Register error listener
   */
  onError(listener: (error: string, videoId: string) => void): () => void {
    this.errorListener = listener;
    return () => {
      this.errorListener = null;
    };
  }

  /**
   * Private: Notify listeners of queue changes
   */
  private notifyProcessingChange(): void {
    if (this.processingListener) {
      this.processingListener(this.getAllVideos());
    }
  }

  /**
   * Get queue status summary
   */
  getStatusSummary(): {
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    total: number;
  } {
    const videos = Array.from(this.queue.values());

    return {
      pending: videos.filter((v) => v.status === 'pending').length,
      processing: videos.filter((v) => v.status === 'processing').length,
      completed: videos.filter((v) => v.status === 'completed').length,
      failed: videos.filter((v) => v.status === 'failed').length,
      total: videos.length,
    };
  }
}

/**
 * Create and initialize BatchProcessor
 */
export async function createBatchProcessor(
  options?: BatchProcessorOptions,
  roboflowServiceParam?: any,
  inferenceService?: InferenceService
): Promise<BatchProcessor> {
  const processor = new BatchProcessor(options);
  await processor.initialize(roboflowServiceParam, inferenceService);
  return processor;
}

export default BatchProcessor;
