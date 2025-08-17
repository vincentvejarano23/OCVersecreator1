
import React from 'react';

interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  value: number | string; // Can be number for slider, or string if input type is changed
  minLabel?: string;
  maxLabel?: string;
  showValue?: boolean;
}

export const Slider: React.FC<SliderProps> = ({
  label,
  id,
  value,
  minLabel,
  maxLabel,
  showValue = true,
  className,
  min = 0,
  max = 100,
  step = 1,
  ...props
}) => {
  const sliderId = id || `slider-${Math.random().toString(36).substr(2, 9)}`;
  const numericValue = Number(value);
  const percentage = ((numericValue - Number(min)) / (Number(max) - Number(min))) * 100;

  const trackStyle = `
    w-full h-2 bg-neutral-200 dark:bg-neutral-700 rounded-full appearance-none cursor-pointer 
    focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-1 dark:focus:ring-offset-neutral-900
  `;
  // Tailwind JIT might not pick up dynamic background gradients for ::-webkit-slider-runnable-track
  // So, using a simpler thumb approach for now. A more complex thumb might need custom CSS.
  const thumbStyle = `
    [&::-webkit-slider-thumb]:appearance-none
    [&::-webkit-slider-thumb]:h-4
    [&::-webkit-slider-thumb]:w-4
    [&::-webkit-slider-thumb]:rounded-full
    [&::-webkit-slider-thumb]:bg-indigo-600
    [&::-webkit-slider-thumb]:cursor-pointer
    [&::-webkit-slider-thumb]:shadow-sm
    [&::-webkit-slider-thumb]:transition-all
    [&::-webkit-slider-thumb]:duration-150
    [&::-webkit-slider-thumb]:ease-in-out
    [&::-webkit-slider-thumb]:hover:bg-indigo-700
    [&::-webkit-slider-thumb]:active:bg-indigo-800
    [&::-moz-range-thumb]:h-4
    [&::-moz-range-thumb]:w-4
    [&::-moz-range-thumb]:rounded-full
    [&::-moz-range-thumb]:bg-indigo-600
    [&::-moz-range-thumb]:cursor-pointer
    [&::-moz-range-thumb]:border-none
    [&::-moz-range-thumb]:shadow-sm
  `;


  return (
    <div className={`w-full ${className || ''}`}>
      <div className="flex justify-between items-center mb-1.5">
        <label htmlFor={sliderId} className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          {label}
        </label>
        {showValue && !minLabel && !maxLabel && <span className="text-indigo-600 dark:text-indigo-400 font-semibold text-sm">{numericValue}</span>}
      </div>
      <div className="flex items-center space-x-3">
        {minLabel && <span className="text-xs text-neutral-500 dark:text-neutral-400 w-1/6 text-center truncate">{minLabel}</span>}
        <input
          type="range"
          id={sliderId}
          value={numericValue}
          min={min}
          max={max}
          step={step}
          className={`${trackStyle} ${thumbStyle}`}
          {...props}
        />
        {maxLabel && <span className="text-xs text-neutral-500 dark:text-neutral-400 w-1/6 text-center truncate">{maxLabel}</span>}
      </div>
      {minLabel && maxLabel && showValue && (
        <div className="text-center mt-1">
          <span className="text-indigo-600 dark:text-indigo-400 font-semibold text-sm">{numericValue}</span>
        </div>
      )}
    </div>
  );
};