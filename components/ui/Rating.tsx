
import React from 'react';

interface RatingProps {
  label: string;
  name: string;
  value: number;
  onChange: (value: number) => void;
  maxRating?: number;
  className?: string;
}

export const Rating: React.FC<RatingProps> = ({
  label,
  name,
  value,
  onChange,
  maxRating = 5,
  className,
}) => {
  return (
    <div className={`w-full ${className || ''}`}>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">{label}</label>
      <div className="flex space-x-1">
        {[...Array(maxRating)].map((_, index) => {
          const ratingValue = index + 1;
          return (
            <button
              key={ratingValue}
              type="button"
              aria-label={`Rate ${ratingValue} out of ${maxRating} for ${label}`}
              onClick={() => onChange(ratingValue)}
              className={`p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-1 dark:focus:ring-offset-neutral-900 transition-colors
                ${ratingValue <= value ? 'text-yellow-400 dark:text-yellow-400' : 'text-neutral-300 dark:text-neutral-600 hover:text-yellow-300 dark:hover:text-yellow-500'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
};