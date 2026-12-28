import React from 'react';
import { ShaderMode } from '../types';

interface ShaderOverlayProps {
  mode: ShaderMode;
}

/**
 * Optional ultra-vanilla post-processing shader layer rendered purely via
 * lightweight GPU-friendly overlays so pixel art stays razor crisp.
 */
export const ShaderOverlay: React.FC<ShaderOverlayProps> = ({ mode }) => {
  if (mode === 'off') return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[120]"
      data-shader={mode}
      aria-hidden="true"
    >
      {mode === 'vanilla' && (
        <>
          {/* Soft warm lantern bloom from lower-center & gentle cozy vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 48%, rgba(255, 224, 150, 0.06) 0%, rgba(125, 211, 252, 0.03) 45%, rgba(6, 13, 28, 0.34) 100%)',
              mixBlendMode: 'soft-light',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 110px rgba(7, 14, 28, 0.42)',
            }}
          />
        </>
      )}

      {mode === 'aurora' && (
        <>
          {/* Subtle animated northern lights veil */}
          <div
            className="absolute -inset-x-20 top-0 h-[55%] animate-aurora-shift"
            style={{
              background:
                'linear-gradient(120deg, rgba(34, 211, 238, 0) 10%, rgba(56, 189, 248, 0.14) 38%, rgba(74, 222, 128, 0.12) 62%, rgba(192, 132, 252, 0.08) 80%, rgba(0, 0, 0, 0) 95%)',
              filter: 'blur(26px)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 120px rgba(10, 32, 56, 0.48)',
            }}
          />
        </>
      )}

      {mode === 'crt' && (
        <>
          <div className="absolute inset-0 shader-crt-lines opacity-75" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(255, 238, 200, 0.04) 0%, rgba(8, 12, 22, 0.36) 100%)',
              boxShadow: 'inset 0 0 140px rgba(4, 8, 16, 0.62)',
            }}
          />
        </>
      )}
    </div>
  );
};
