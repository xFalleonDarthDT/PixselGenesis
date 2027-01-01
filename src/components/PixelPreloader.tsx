import React, { useEffect } from 'react';
import { preloadAllGameAssets } from '../utils/preloadAssets';

interface PixelPreloaderProps {
  onLoaded: () => void;
}

/**
 * Instant zero-blocking entry: warms critical battle assets and schedules
 * background asset pre-fetching during browser idle slices without blocking play.
 */
export const PixelPreloader: React.FC<PixelPreloaderProps> = ({ onLoaded }) => {
  useEffect(() => {
    preloadAllGameAssets();
    onLoaded();
  }, [onLoaded]);

  return null;
};
