import React from 'react';
import { ShaderPreset } from '../types';

interface ShaderOverlayProps {
  enabled: boolean;
  preset: ShaderPreset;
  intensity: number; // 0.2 to 1
}

/**
 * High-performance Minecraft-style atmospheric shader overlay:
 * - BSL Classic: Volumetric warm sun/moon god-rays + amber torch bloom + horizon fog + tonal warmth
 * - Aurora Night: Emerald/cyan polar light shafts + frosted mist + icy atmospheric sheen
 * - Ultra Vanilla: Delicate warm lantern vignette & subtle crisp pixel clarity
 */
export const ShaderOverlay: React.FC<ShaderOverlayProps> = ({
  enabled,
  preset,
  intensity,
}) => {
  if (!enabled) return null;
  const clamped = Math.max(0.2, Math.min(1, intensity));

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[120] overflow-hidden"
      data-shader={preset}
      style={{ opacity: clamped }}
      aria-hidden="true"
    >
      {/* Pass 1: Volumetric Light Shafts (God Rays) for BSL & Aurora */}
      {preset !== 'vanilla' && (
        <div
          className="absolute -top-24 -left-12 w-[140%] h-[78%] shader-godrays"
          style={{
            background:
              preset === 'bsl'
                ? 'repeating-linear-gradient(108deg, transparent 0%, transparent 7%, rgba(254, 215, 130, 0.14) 10%, rgba(253, 230, 138, 0.24) 13%, rgba(254, 215, 130, 0.05) 16%, transparent 21%)'
                : 'repeating-linear-gradient(112deg, transparent 0%, transparent 8%, rgba(56, 189, 248, 0.15) 11%, rgba(74, 222, 128, 0.19) 14%, rgba(168, 85, 247, 0.09) 17%, transparent 22%)',
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Pass 2: Smooth Sky Scattering / Northern Aurora Canopy (no heavy blur filter) */}
      <div
        className="absolute -inset-x-24 top-0 h-[56%] animate-aurora-shift"
        style={{
          background:
            preset === 'aurora'
              ? 'radial-gradient(ellipse at 50% 10%, rgba(34,211,238,0.22) 0%, rgba(52,211,153,0.16) 40%, rgba(168,85,247,0.12) 68%, transparent 100%)'
              : preset === 'bsl'
              ? 'radial-gradient(ellipse at 28% 8%, rgba(251,191,36,0.18) 0%, rgba(56,189,248,0.11) 46%, rgba(129,140,248,0.06) 75%, transparent 100%)'
              : 'radial-gradient(ellipse at 50% 12%, rgba(56,189,248,0.1) 0%, rgba(251,191,36,0.06) 48%, transparent 90%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Pass 3: Emissive Torch & Magic Bloom (Warm Lights vs Cool Shadows) */}
      <div
        className="absolute inset-0 shader-bloom-pulse"
        style={{
          background:
            preset === 'bsl'
              ? 'radial-gradient(circle at 26% 62%, rgba(251, 146, 60, 0.16) 0%, transparent 34%), radial-gradient(circle at 74% 58%, rgba(56, 189, 248, 0.13) 0%, transparent 38%), radial-gradient(ellipse at 50% 44%, rgba(254, 240, 138, 0.11) 0%, rgba(15, 23, 42, 0.28) 100%)'
              : preset === 'aurora'
              ? 'radial-gradient(circle at 30% 56%, rgba(56, 189, 248, 0.16) 0%, transparent 36%), radial-gradient(circle at 72% 52%, rgba(52, 211, 153, 0.15) 0%, transparent 37%), radial-gradient(ellipse at 50% 48%, rgba(125, 211, 252, 0.09) 0%, rgba(6, 13, 28, 0.3) 100%)'
              : 'radial-gradient(ellipse at 50% 48%, rgba(255, 228, 160, 0.08) 0%, rgba(125, 211, 252, 0.04) 50%, rgba(6, 13, 28, 0.24) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Pass 4: Atmospheric Ground Mist / Horizon Fog */}
      {preset !== 'vanilla' && (
        <div
          className="absolute -inset-x-16 bottom-0 h-[34%] shader-fog-drift"
          style={{
            background:
              preset === 'bsl'
                ? 'linear-gradient(to top, rgba(186, 230, 253, 0.15) 0%, rgba(148, 163, 184, 0.07) 45%, transparent 100%)'
                : 'linear-gradient(to top, rgba(103, 232, 249, 0.16) 0%, rgba(45, 212, 191, 0.08) 48%, transparent 100%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Pass 5: Soft Vignette */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow:
            preset === 'bsl'
              ? 'inset 0 0 115px rgba(5, 11, 24, 0.52)'
              : preset === 'aurora'
              ? 'inset 0 0 115px rgba(4, 15, 28, 0.5)'
              : 'inset 0 0 90px rgba(7, 14, 28, 0.38)',
        }}
      />
    </div>
  );
};
