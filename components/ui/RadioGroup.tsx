
import React from 'react';

interface RadioOption {
  label: string;
  value: string;
}

interface RadioGroupProps {
  label: string;
  name: string;
  options: RadioOption[];
  selectedValue: string;
  onChange: (value: string) => void;
  className?: string;
  layout?: 'horizontal' | 'vertical';
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  label,
  name,
  options,
  selectedValue,
  onChange,
  className = '',
  layout = 'horizontal',
}) => {
  return (
    <div className={`w-full ${className}`}>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
        {label}
      </label>
      <div className={`flex ${layout === 'horizontal' ? 'flex-row space-x-4 items-center' : 'flex-col space-y-2'}`}>
        {options.map((option) => (
          <label key={option.value} className="flex items-center cursor-pointer text-sm text-neutral-700 dark:text-neutral-200">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selectedValue === option.value}
              onChange={() => onChange(option.value)}
              className="h-4 w-4 text-indigo-600 border-neutral-300 dark:border-neutral-600 focus:ring-indigo-500 dark:focus:ring-offset-neutral-800 mr-1.5"
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
};
