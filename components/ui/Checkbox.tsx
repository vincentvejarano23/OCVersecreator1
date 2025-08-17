
import React from 'react';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  labelSide?: 'left' | 'right';
}

export const Checkbox: React.FC<CheckboxProps> = ({ label, id, className, labelSide = 'right', ...props }) => {
  const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;
  return (
    <div className={`flex items-center ${labelSide === 'left' ? 'flex-row-reverse' : ''} ${className || ''}`}>
      <input
        type="checkbox"
        id={checkboxId}
        className="h-4 w-4 text-indigo-600 border-neutral-300 dark:border-neutral-600 rounded focus:ring-indigo-500 dark:focus:ring-offset-neutral-800 dark:bg-neutral-700 cursor-pointer transition-colors"
        {...props}
      />
      <label htmlFor={checkboxId} className={`ml-2 mr-2 text-sm text-neutral-700 dark:text-neutral-200 cursor-pointer`}>
        {label}
      </label>
    </div>
  );
};