import React from 'react';

interface DietaryTagProps {
  veg: boolean;
  size?: 'xs' | 'sm';
  solid?: boolean;
  className?: string;
}

/**
 * Standard Indian FSSAI Veg (green circle in square) / Non-Veg (red triangle in square)
 * dietary badge paired with explicit text for light, dark, and colored surfaces.
 */
export const DietaryTag: React.FC<DietaryTagProps> = ({
  veg,
  size = 'xs',
  solid = false,
  className = '',
}) => {
  const pillSize = size === 'sm' ? 'px-2.5 py-0.5 text-[10px] gap-1.5' : 'px-2 py-0.5 text-[9px] gap-1';
  const boxSize = size === 'sm' ? 'w-3 h-3' : 'w-2.5 h-2.5';

  const toneClasses = solid
    ? veg
      ? 'bg-emerald-600/95 border-emerald-200/50 text-white'
      : 'bg-[#7F1D1D]/95 border-red-200/50 text-white'
    : veg
    ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-500'
    : 'bg-red-500/12 border-red-500/40 text-red-500';

  const markBorder = solid
    ? 'border-white'
    : veg
    ? 'border-emerald-500'
    : 'border-red-500';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-bold uppercase tracking-[0.12em] leading-none shrink-0 ${pillSize} ${toneClasses} ${className}`}
      aria-label={veg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        className={`inline-flex items-center justify-center rounded-[2px] border-[1.4px] ${boxSize} ${markBorder}`}
        aria-hidden="true"
      >
        {veg ? (
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              solid ? 'bg-white' : 'bg-emerald-500'
            }`}
          />
        ) : (
          <svg
            viewBox="0 0 8 8"
            className="w-1.5 h-1.5"
            fill={solid ? '#FFFFFF' : '#EF4444'}
          >
            <polygon points="4,1 7.2,6.8 0.8,6.8" />
          </svg>
        )}
      </span>
      <span>{veg ? 'Veg' : 'Non-Veg'}</span>
    </span>
  );
};
