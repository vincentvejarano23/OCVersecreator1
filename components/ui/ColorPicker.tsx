
import React from 'react';

interface ColorPickerProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ label, id, value, className, ...props }) => {
  const pickerId = id || `colorpicker-${Math.random().toString(36).substr(2, 9)}`;
  return (
    <div className={`w-full ${className || ''}`}>
      <label htmlFor={pickerId} className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">{label}</label>
      <div className="flex items-center space-x-3">
        <input
          type="color"
          id={pickerId}
          value={value}
          className={`w-10 h-10 p-0 border border-neutral-300 dark:border-neutral-600 rounded-md cursor-pointer appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 dark:focus:ring-offset-neutral-900 ${className || ''}`}
          {...props}
        />
        <span className="px-3 py-1.5 border border-neutral-300 dark:border-neutral-600 rounded-md text-sm text-neutral-700 dark:text-neutral-200 bg-neutral-50 dark:bg-neutral-700/60 font-mono">
          {value}
        </span>
      </div>
    </div>
  );
};