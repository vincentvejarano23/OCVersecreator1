import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const handleKeyDown = (event: React.KeyboardEvent) => {
  const key = event.key;
  // Check for printable characters (length 1), space, Enter, Backspace, Delete
  if (
    key.length === 1 ||
    key === 'Enter' ||
    key === 'Backspace' ||
    key === 'Delete' ||
    key === ' ' // Specifically for Spacebar, as event.key is " "
  ) {
    if (typeof (window as any).playTypewriterKeySound === 'function') {
      (window as any).playTypewriterKeySound();
    }
  }
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, error, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label htmlFor={id} className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">{label}</label>}
        <input
          id={id}
          ref={ref}
          className={`w-full px-4 py-2.5 border border-neutral-300 dark:border-neutral-600 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-white dark:bg-neutral-700/50 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 transition-shadow ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className || ''}`}
          onKeyDown={handleKeyDown}
          {...props}
        />
        {error && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input'; // Setting displayName for better debugging in DevTools
