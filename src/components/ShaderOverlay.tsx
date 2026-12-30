import React from 'react';
import { ShaderPreset } from '../types';

interface ShaderOverlayProps {
  enabled: boolean;
  preset: ShaderPreset;
  intensity: number; // 0.2 to 1
}

/**
 * Atmospheric lighting overlay:
 * - BSL Classic: Warm golden sunbeams + amber lantern bloom + subtle warm contrast (no blue screen haze!)
 * - Aurora Night: Emerald/cyan polar light shafts (optional in Settings)
 * - Ultra Vanilla: Delicate warm vignette & crisp pixel clarity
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
      {/* Pass 1: Volumetric Light Shafts (God Rays) */}
      {preset !== 'vanilla' && (
        <div
          className="absolute -top-24 -left-12 w-[140%] h-[78%] shader-godrays"
          style={{
            background:
              preset === 'bsl'
                ? 'repeating-linear-gradient(108deg, transparent 0%, transparent 7%, rgba(254, 215, 130, 0.12) 10%, rgba(253, 230, 138, 0.2) 13%, rgba(254, 215, 130, 0.04) 16%, transparent 21%)'
                : 'repeating-linear-gradient(112deg, transparent 0%, transparent 8%, rgba(56, 189, 248, 0.13) 11%, rgba(74, 222, 128, 0.17) 14%, rgba(168, 85, 247, 0.08) 17%, transparent 22%)',
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Pass 2: Smooth Sky Scattering */}
      <div
        className="absolute -inset-x-24 top-0 h-[52%] animate-aurora-shift"
        style={{
          background:
            preset === 'aurora'
              ? 'radial-gradient(ellipse at 50% 10%, rgba(34,211,238,0.18) 0%, rgba(52,211,153,0.14) 40%, rgba(168,85,247,0.1) 68%, transparent 100%)'
              : preset === 'bsl'
              ? 'radial-gradient(ellipse at 28% 8%, rgba(251,191,36,0.16) 0%, rgba(251,146,60,0.08) 46%, transparent 78%)'
              : 'radial-gradient(ellipse at 50% 12%, rgba(253,224,71,0.08) 0%, rgba(251,191,36,0.04) 48%, transparent 90%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Pass 3: Emissive Warm Torch & Gold Highlight */}
      <div
        className="absolute inset-0 shader-bloom-pulse"
        style={{
          background:
            preset === 'bsl'
              ? 'radial-gradient(circle at 26% 62%, rgba(251, 146, 60, 0.14) 0%, transparent 34%), radial-gradient(circle at 74% 58%, rgba(250, 204, 21, 0.1) 0%, transparent 38%), radial-gradient(ellipse at 50% 44%, rgba(254, 240, 138, 0.08) 0%, rgba(14, 12, 10, 0.2) 100%)'
              : preset === 'aurora'
              ? 'radial-gradient(circle at 30% 56%, rgba(56, 189, 248, 0.14) 0%, transparent 36%), radial-gradient(circle at 72% 52%, rgba(52, 211, 153, 0.14) 0%, transparent 37%), radial-gradient(ellipse at 50% 48%, rgba(125, 211, 252, 0.07) 0%, rgba(10, 12, 18, 0.24) 100%)'
              : 'radial-gradient(ellipse at 50% 48%, rgba(255, 228, 160, 0.07) 0%, rgba(12, 10, 8, 0.18) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Pass 4: Subtle Warm Horizon Mist */}
      {preset !== 'vanilla' && (
        <div
          className="absolute -inset-x-16 bottom-0 h-[28%] shader-fog-drift"
          style={{
            background:
              preset === 'bsl'
                ? 'linear-gradient(to top, rgba(254, 243, 199, 0.08) 0%, rgba(214, 211, 209, 0.03) 45%, transparent 100%)'
                : 'linear-gradient(to top, rgba(103, 232, 249, 0.14) 0%, rgba(45, 212, 191, 0.07) 48%, transparent 100%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Pass 5: Neutral Soft Vignette */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow:
            preset === 'bsl'
              ? 'inset 0 0 110px rgba(8, 8, 12, 0.42)'
              : preset === 'aurora'
              ? 'inset 0 0 110px rgba(6, 12, 20, 0.45)'
              : 'inset 0 0 85px rgba(8, 8, 12, 0.34)',
        }}
      />
    </div>
  );
};
