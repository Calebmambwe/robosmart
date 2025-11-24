/**
 * AnnotationOverlay Component - Displays detection annotations on video
 * Renders bounding boxes, labels, and confidence scores
 */

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Prediction } from '../services/InferenceService';
import APP_CONFIG from '../config/AppConfig';

interface AnnotationOverlayProps {
  predictions: Prediction[];
  imageWidth: number;
  imageHeight: number;
  containerWidth: number;
  containerHeight: number;
  showLabels?: boolean;
  showConfidence?: boolean;
  colorByClass?: boolean;
  lineWidth?: number;
}

// Color palette for different classes
const classColors: Record<string, string> = {
  person: '#FF6B6B',
  car: '#4ECDC4',
  dog: '#FFE66D',
  cat: '#95E1D3',
  chair: '#F38181',
  table: '#AA96DA',
  default: '#FF6B9D',
};

// Hash function to assign colors to unknown classes
const getColorForClass = (className: string): string => {
  if (classColors[className]) {
    return classColors[className];
  }

  // Use hash to consistently assign colors
  let hash = 0;
  for (let i = 0; i < className.length; i++) {
    hash = className.charCodeAt(i) + ((hash << 5) - hash);
  }

  const hue = (hash % 360 + 360) % 360;
  return `hsl(${hue}, 100%, 50%)`;
};

/**
 * BoundingBox Component - Renders individual detection box
 */
const BoundingBox: React.FC<{
  prediction: Prediction;
  scaleX: number;
  scaleY: number;
  color: string;
  lineWidth: number;
  showLabel: boolean;
  showConfidence: boolean;
}> = ({
  prediction,
  scaleX,
  scaleY,
  color,
  lineWidth,
  showLabel,
  showConfidence,
}) => {
  // Calculate scaled coordinates
  const left = prediction.x * scaleX - (prediction.width * scaleX) / 2;
  const top = prediction.y * scaleY - (prediction.height * scaleY) / 2;
  const width = prediction.width * scaleX;
  const height = prediction.height * scaleY;

  // Ensure coordinates are within bounds
  const safeBounds = {
    left: Math.max(0, left),
    top: Math.max(0, top),
    width: Math.min(width, Dimensions.get('window').width - left),
    height: Math.min(height, Dimensions.get('window').height - top),
  };

  // Confidence percentage
  const confidencePercent = Math.round(prediction.confidence * 100);
  const label = showLabel
    ? `${prediction.class}${showConfidence ? ` ${confidencePercent}%` : ''}`
    : showConfidence
      ? `${confidencePercent}%`
      : '';

  return (
    <View
      style={[
        styles.boundingBox,
        {
          left: safeBounds.left,
          top: safeBounds.top,
          width: safeBounds.width,
          height: safeBounds.height,
          borderColor: color,
          borderWidth: lineWidth,
        },
      ]}
    >
      {(showLabel || showConfidence) && label && (
        <View
          style={[
            styles.labelContainer,
            {
              backgroundColor: color,
            },
          ]}
        >
          <Text style={styles.labelText} numberOfLines={1}>
            {label}
          </Text>
        </View>
      )}

      {/* Confidence indicator bar */}
      {showConfidence && (
        <View
          style={[
            styles.confidenceBar,
            {
              width: `${prediction.confidence * 100}%`,
              backgroundColor: color,
            },
          ]}
        />
      )}
    </View>
  );
};

/**
 * AnnotationOverlay Component
 */
export const AnnotationOverlay: React.FC<AnnotationOverlayProps> = ({
  predictions,
  imageWidth,
  imageHeight,
  containerWidth,
  containerHeight,
  showLabels = true,
  showConfidence = true,
  colorByClass = true,
  lineWidth = 2,
}) => {
  // Calculate scale factors
  const scaleX = containerWidth / imageWidth;
  const scaleY = containerHeight / imageHeight;

  // Memoize rendered boxes
  const renderedBoxes = useMemo(() => {
    return predictions.map((prediction, index) => {
      const color = colorByClass
        ? getColorForClass(prediction.class)
        : APP_CONFIG.UI.COLORS.PRIMARY;

      return (
        <BoundingBox
          key={`${index}-${prediction.class}-${prediction.confidence}`}
          prediction={prediction}
          scaleX={scaleX}
          scaleY={scaleY}
          color={color}
          lineWidth={lineWidth}
          showLabel={showLabels}
          showConfidence={showConfidence}
        />
      );
    });
  }, [predictions, scaleX, scaleY, lineWidth, showLabels, showConfidence, colorByClass]);

  if (predictions.length === 0) {
    return null;
  }

  return (
    <View style={[
      styles.container,
      {
        width: containerWidth,
        height: containerHeight,
      },
    ]}>
      {renderedBoxes}
    </View>
  );
};

/**
 * AnnotationStats Component - Display detection statistics
 */
export const AnnotationStats: React.FC<{
  predictions: Prediction[];
  showDetectionCount?: boolean;
  showAverageConfidence?: boolean;
  showClasses?: boolean;
}> = ({
  predictions,
  showDetectionCount = true,
  showAverageConfidence = true,
  showClasses = true,
}) => {
  const stats = useMemo(() => {
    if (predictions.length === 0) {
      return {
        count: 0,
        averageConfidence: 0,
        classes: [],
      };
    }

    const classes = new Set<string>();
    let totalConfidence = 0;

    predictions.forEach((pred) => {
      classes.add(pred.class);
      totalConfidence += pred.confidence;
    });

    return {
      count: predictions.length,
      averageConfidence: totalConfidence / predictions.length,
      classes: Array.from(classes),
    };
  }, [predictions]);

  return (
    <View style={styles.statsContainer}>
      {showDetectionCount && (
        <Text style={styles.statText}>
          Detections: {stats.count}
        </Text>
      )}

      {showAverageConfidence && (
        <Text style={styles.statText}>
          Confidence: {Math.round(stats.averageConfidence * 100)}%
        </Text>
      )}

      {showClasses && stats.classes.length > 0 && (
        <Text style={styles.statText}>
          Classes: {stats.classes.join(', ')}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: 'transparent',
  },
  boundingBox: {
    position: 'absolute',
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  labelContainer: {
    position: 'absolute',
    top: -24,
    left: 0,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    minWidth: 50,
  },
  labelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  confidenceBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 2,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  statsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  statText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginVertical: 2,
    fontWeight: '500',
  },
});

export default AnnotationOverlay;
