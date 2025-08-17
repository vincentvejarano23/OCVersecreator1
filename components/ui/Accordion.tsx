
import React, { useState } from 'react';

interface AccordionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  themeColor?: string;
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
  icon?: React.ReactNode;
}

export const Accordion: React.FC<AccordionProps> = ({
  title,
  children,
  defaultOpen = false,
  themeColor = '#4f46e5', // default indigo
  className = '',
  titleClassName = '',
  contentClassName = '',
  icon,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const toggleOpen = () => setIsOpen(!isOpen);

  return (
    <div className={`border border-neutral-200 dark:border-neutral-700 rounded-lg overflow-hidden shadow-sm ${className}`}>
      <button
        onClick={toggleOpen}
        className={`w-full flex items-center justify-between p-4 text-left focus:outline-none transition-colors duration-200 ease-in-out
                    ${isOpen ? 'bg-neutral-50 dark:bg-neutral-700/60' : 'hover:bg-neutral-50 dark:hover:bg-neutral-700/30'}
                    ${titleClassName}`}
        aria-expanded={isOpen}
        style={{ borderLeft: `4px solid ${isOpen ? themeColor : 'transparent'}` }}
      >
        <div className="flex items-center">
          {icon && <span className="mr-2.5 opacity-80" style={{ color: themeColor }}>{icon}</span>}
          <span className="font-semibold text-neutral-800 dark:text-neutral-100">{title}</span>
        </div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-5 w-5 text-neutral-500 dark:text-neutral-400 transform transition-transform duration-200 ease-in-out ${
            isOpen ? 'rotate-180' : 'rotate-0'
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${contentClassName}`}
        style={{ maxHeight: isOpen ? '2000px' : '0px' }} // Use a large enough maxHeight for content
      >
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800/50">
          {children}
        </div>
      </div>
    </div>
  );
};
