import React from 'react';
import { GraphicsQuality, ShaderPreset } from '../types';

interface ShaderOverlayProps {
  enabled: boolean;
  preset: ShaderPreset;
  intensity: number; // 0.2 to 1
  graphicsQuality?: GraphicsQuality;
}

/**
 * Clean atmospheric lighting overlay (NO distracting top sunbeams/godrays):
 * - Standard: light neutral vignette for crisp mobile FPS
 * - High: warm torch/lantern highlights + horizon depth + soft contrast
 * - Ultra: rich bloom atmosphere, sky scattering & deep cinematic vignette
 */
export const ShaderOverlay: React.FC<ShaderOverlayProps> = ({
  enabled,
  preset,
  intensity,
  graphicsQuality = 'high',
}) => {
  if (!enabled) return null;
  const clamped = Math.max(0.2, Math.min(1, intensity));
  const qualityMult = graphicsQuality === 'ultra' ? 1 : graphicsQuality === 'high' ? 0.85 : 0.65;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[120] overflow-hidden"
      data-shader={preset}
      data-quality={graphicsQuality}
      style={{ opacity: Number((clamped * qualityMult).toFixed(3)) }}
      aria-hidden="true"
    >
      {/* Pass 1 (Ultra/High): Subtle Ambient Horizon Tone (zero top light beams) */}
      {graphicsQuality === 'ultra' && (
        <div
          className="absolute inset-0 animate-aurora-shift"
          style={{
            background:
              preset === 'aurora'
                ? 'radial-gradient(ellipse at 50% 85%, rgba(34,211,238,0.14) 0%, rgba(52,211,153,0.1) 42%, rgba(168,85,247,0.08) 72%, transparent 100%)'
                : preset === 'bsl'
                ? 'radial-gradient(ellipse at 50% 82%, rgba(251,146,60,0.12) 0%, rgba(250,204,21,0.06) 46%, transparent 82%)'
                : 'radial-gradient(ellipse at 50% 70%, rgba(253,224,71,0.06) 0%, transparent 78%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Pass 2 (High & Ultra): Emissive Combat Bloom & Warm/Arcane Highlights */}
      {graphicsQuality !== 'standard' && (
        <div
          className="absolute inset-0 shader-bloom-pulse"
          style={{
            background:
              preset === 'bsl'
                ? 'radial-gradient(circle at 24% 64%, rgba(251, 146, 60, 0.14) 0%, transparent 34%), radial-gradient(circle at 76% 58%, rgba(250, 204, 21, 0.11) 0%, transparent 38%), radial-gradient(ellipse at 50% 48%, rgba(254, 240, 138, 0.06) 0%, rgba(14, 12, 10, 0.2) 100%)'
                : preset === 'aurora'
                ? 'radial-gradient(circle at 28% 58%, rgba(56, 189, 248, 0.15) 0%, transparent 36%), radial-gradient(circle at 72% 54%, rgba(52, 211, 153, 0.15) 0%, transparent 38%), radial-gradient(ellipse at 50% 48%, rgba(125, 211, 252, 0.06) 0%, rgba(10, 12, 18, 0.24) 100%)'
                : 'radial-gradient(ellipse at 50% 50%, rgba(255, 228, 160, 0.06) 0%, rgba(12, 10, 8, 0.16) 100%)',
            mixBlendMode: 'soft-light',
          }}
        />
      )}

      {/* Pass 3 (High & Ultra): Subtle Horizon Mist */}
      {graphicsQuality !== 'standard' && preset !== 'vanilla' && (
        <div
          className="absolute -inset-x-16 bottom-0 h-[26%] shader-fog-drift"
          style={{
            background:
              preset === 'bsl'
                ? 'linear-gradient(to top, rgba(254, 243, 199, 0.07) 0%, rgba(214, 211, 209, 0.025) 45%, transparent 100%)'
                : 'linear-gradient(to top, rgba(103, 232, 249, 0.13) 0%, rgba(45, 212, 191, 0.06) 48%, transparent 100%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Pass 4: Crisp Depth Vignette */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow:
            graphicsQuality === 'ultra'
              ? preset === 'aurora'
                ? 'inset 0 0 125px rgba(6, 12, 22, 0.5)'
                : 'inset 0 0 125px rgba(8, 8, 14, 0.46)'
              : graphicsQuality === 'high'
              ? 'inset 0 0 95px rgba(8, 8, 12, 0.36)'
              : 'inset 0 0 65px rgba(8, 8, 12, 0.24)',
        }}
      />
    </div>
  );
};
