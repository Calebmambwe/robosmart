// Video Processing Service
// Handles frame extraction, preprocessing, and optimization

import * as FileSystem from 'expo-file-system/legacy';
import { manipulateAsync, SaveFormat, FlipType } from 'expo-image-manipulator';
import { ProcessedFrame, VideoMetadata } from '../types';
import { FRAME_SIZES, BATCH_SIZES } from '../utils/constants';

class VideoProcessor {
  /**
   * Extract frames from video at specified intervals (simulated for MVP)
   * In production, this would use FFmpeg or native video processing
   */
  async extractFrames(
    videoUri: string,
    options: {
      frameRate?: number;
      maxFrames?: number;
      quality?: number;
      resize?: { width: number; height: number };
    } = {}
  ): Promise<ProcessedFrame[]> {
    const {
      frameRate = 1,
      maxFrames = 30,
      quality = 0.8,
      resize = FRAME_SIZES.MODEL_INPUT,
    } = options;

    const frames: ProcessedFrame[] = [];

    try {
      console.log(`🎬 Extracting frames from video`);
      console.log(`⚙️ Settings: ${frameRate} fps, max ${maxFrames} frames, ${resize.width}x${resize.height}`);

      // Check if video file exists
      const videoInfo = await FileSystem.getInfoAsync(videoUri);
      if (!videoInfo.exists) {
        throw new Error('Video file not found');
      }

      // Get video metadata (simulated for MVP)
      const metadata = await this.getVideoMetadata(videoUri);
      const framesToExtract = Math.min(maxFrames, Math.ceil(metadata.duration / 1000));

      // Simulate frame extraction
      for (let i = 0; i < framesToExtract; i++) {
        const timestamp = (i * 1000) / frameRate;
        const frameFileName = `frame_${i}_${Date.now()}.jpg`;
        // Use a simple temp path for frame storage
        const frameUri = `/tmp/frames/${frameFileName}`;

        // In MVP, we simulate frame extraction by copying and renaming video file
        // In production, use FFmpeg to extract actual frames
        try {
          // For MVP demo, create a placeholder frame file
          const frameContent = JSON.stringify({
            timestamp,
            index: i,
            simulated: true,
          });

          await FileSystem.writeAsStringAsync(frameUri, frameContent);

          frames.push({
            uri: frameUri,
            timestamp,
            index: i,
          });

          console.log(`✓ Frame ${i + 1}/${framesToExtract} extracted`);
        } catch (error) {
          console.warn(`⚠️ Failed to create frame ${i}:`, error);
        }

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      console.log(`✅ Extracted ${frames.length} frames successfully`);
      return frames;
    } catch (error) {
      console.error('❌ Frame extraction error:', error);
      throw error;
    }
  }

  /**
   * Preprocess frames for computer vision models
   */
  async preprocessFrames(
    frames: ProcessedFrame[],
    targetSize: { width: number; height: number } = FRAME_SIZES.MODEL_INPUT
  ): Promise<ProcessedFrame[]> {
    const processedFrames: ProcessedFrame[] = [];

    try {
      console.log(`🔄 Preprocessing ${frames.length} frames`);
      console.log(`📏 Target size: ${targetSize.width}x${targetSize.height}`);

      for (let i = 0; i < frames.length; i++) {
        const frame = frames[i];

        try {
          // Check if frame file exists
          const frameInfo = await FileSystem.getInfoAsync(frame.uri);

          if (frameInfo.exists) {
            // In MVP, we can't process simulated frames
            // In production with real frames, use:
            // const processed = await manipulateAsync(
            //   frame.uri,
            //   [{ resize: targetSize }],
            //   { compress: 0.8, format: SaveFormat.JPEG }
            // );

            processedFrames.push({
              ...frame,
              uri: frame.uri, // Keep original for MVP
            });

            console.log(`✓ Frame ${i + 1} preprocessed`);
          } else {
            console.warn(`⚠️ Frame ${i} file not found`);
            processedFrames.push(frame);
          }
        } catch (error) {
          console.warn(`⚠️ Failed to preprocess frame ${i}:`, error);
          processedFrames.push(frame);
        }

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 30));
      }

      console.log(`✅ Preprocessed ${processedFrames.length} frames`);
      return processedFrames;
    } catch (error) {
      console.error('❌ Frame preprocessing error:', error);
      return frames;
    }
  }

  /**
   * Apply data augmentation to frames (create variations)
   */
  async augmentFrames(frames: ProcessedFrame[]): Promise<ProcessedFrame[]> {
    const augmentedFrames: ProcessedFrame[] = [...frames];

    try {
      console.log(`🎨 Augmenting ${frames.length} frames`);

      // For MVP, we skip actual augmentation
      // In production, apply transformations like:
      // - Horizontal/vertical flip
      // - Rotation
      // - Brightness/contrast adjustment
      // - Crop/resize variations

      console.log(`✅ Augmentation complete (${augmentedFrames.length} frames)`);
      return augmentedFrames;
    } catch (error) {
      console.error('❌ Frame augmentation error:', error);
      return frames;
    }
  }

  /**
   * Batch frames for efficient processing
   */
  batchFrames(frames: ProcessedFrame[], batchSize: number = BATCH_SIZES.FRAMES_PER_BATCH): ProcessedFrame[][] {
    const batches: ProcessedFrame[][] = [];

    for (let i = 0; i < frames.length; i += batchSize) {
      batches.push(frames.slice(i, i + batchSize));
    }

    console.log(`📦 Created ${batches.length} batches of ${batchSize} frames`);
    return batches;
  }

  /**
   * Convert frames to base64 for API upload
   */
  async framesToBase64(frames: ProcessedFrame[]): Promise<string[]> {
    const base64Frames: string[] = [];

    try {
      console.log(`🔄 Converting ${frames.length} frames to base64`);

      for (let i = 0; i < frames.length; i++) {
        const frame = frames[i];

        try {
          const base64 = await FileSystem.readAsStringAsync(frame.uri);
          base64Frames.push(base64);
          console.log(`✓ Frame ${i + 1} converted`);
        } catch (error) {
          console.warn(`⚠️ Failed to convert frame ${i}:`, error);
        }
      }

      console.log(`✅ Converted ${base64Frames.length} frames to base64`);
      return base64Frames;
    } catch (error) {
      console.error('❌ Base64 conversion error:', error);
      return [];
    }
  }

  /**
   * Clean up temporary frame files
   */
  async cleanupFrames(frames: ProcessedFrame[]): Promise<void> {
    try {
      console.log(`🧹 Cleaning up ${frames.length} temporary files`);

      let deletedCount = 0;
      for (const frame of frames) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(frame.uri);
          if (fileInfo.exists) {
            await FileSystem.deleteAsync(frame.uri, { idempotent: true });
            deletedCount++;
          }
        } catch (error) {
          console.warn(`⚠️ Failed to delete frame: ${frame.uri}`);
        }
      }

      console.log(`✅ Cleaned up ${deletedCount} files`);
    } catch (error) {
      console.error('❌ Cleanup error:', error);
    }
  }

  /**
   * Get video metadata (simulated for MVP)
   */
  async getVideoMetadata(videoUri: string): Promise<VideoMetadata> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(videoUri);

      if (!fileInfo.exists || !('size' in fileInfo)) {
        throw new Error('Video file not found or is a directory');
      }

      // Simulated metadata for MVP
      // In production, use video processing library to get actual values
      return {
        uri: videoUri,
        duration: 30000, // 30 seconds (milliseconds)
        width: 1920,
        height: 1080,
        frameRate: 30,
        size: fileInfo.size as number,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('❌ Failed to get video metadata:', error);
      throw error;
    }
  }

  /**
   * Optimize video for upload
   */
  async optimizeVideoForUpload(videoUri: string, maxSizeMB: number = 10): Promise<string> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(videoUri);

      if (!fileInfo.exists || !('size' in fileInfo)) {
        throw new Error('Video file not found');
      }

      const fileSizeMB = (fileInfo.size as number) / (1024 * 1024);

      if (fileSizeMB <= maxSizeMB) {
        console.log(`✅ Video size (${fileSizeMB.toFixed(2)} MB) is within limit`);
        return videoUri;
      }

      console.warn(`⚠️ Video size (${fileSizeMB.toFixed(2)} MB) exceeds limit of ${maxSizeMB} MB`);
      console.warn('💡 Compression not implemented in MVP');

      // In production, use FFmpeg to compress video
      return videoUri;
    } catch (error) {
      console.error('❌ Video optimization error:', error);
      return videoUri;
    }
  }

  /**
   * Calculate frame extraction parameters based on video duration
   */
  calculateFrameExtractionParams(
    videoDurationMs: number,
    desiredFps: number = 1
  ): { frameCount: number; frameInterval: number } {
    const frameCount = Math.ceil((videoDurationMs / 1000) * desiredFps);
    const frameInterval = 1000 / desiredFps; // milliseconds between frames

    return {
      frameCount: Math.min(frameCount, 30), // Max 30 frames for MVP
      frameInterval,
    };
  }
}

// Export singleton instance
const videoProcessor = new VideoProcessor();
export default videoProcessor;
