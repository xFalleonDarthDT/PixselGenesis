import React from 'react';

interface ShaderOverlayProps {
  enabled: boolean;
  intensity: number; // 0.2 to 1
}

/**
 * Unified ultra-vanilla shader combining warm lantern bloom, soft northern
 * aurora glow, delicate vignette, and whisper-subtle pixel warmth in one toggle.
 */
export const ShaderOverlay: React.FC<ShaderOverlayProps> = ({ enabled, intensity }) => {
  if (!enabled) return null;
  const clamped = Math.max(0.2, Math.min(1, intensity));

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[120]"
      data-shader="unified"
      style={{ opacity: clamped }}
      aria-hidden="true"
    >
      {/* Soft northern aurora veil */}
      <div
        className="absolute -inset-x-20 top-0 h-[55%] animate-aurora-shift"
        style={{
          background:
            'linear-gradient(120deg, rgba(34, 211, 238, 0) 10%, rgba(56, 189, 248, 0.14) 38%, rgba(74, 222, 128, 0.11) 62%, rgba(192, 132, 252, 0.08) 82%, rgba(0, 0, 0, 0) 95%)',
          filter: 'blur(18px)',
        }}
      />

      {/* Cozy warm lantern bloom */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(255, 228, 160, 0.08) 0%, rgba(125, 211, 252, 0.04) 48%, rgba(6, 13, 28, 0.36) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Whisper-subtle pixel warmth lines & edge vignette */}
      <div className="absolute inset-0 shader-crt-lines opacity-45" />
      <div
        className="absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 115px rgba(7, 14, 28, 0.48)',
        }}
      />
    </div>
  );
};
