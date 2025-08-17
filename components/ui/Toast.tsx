
import React, { useState, useEffect } from 'react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
  duration?: number;
  type?: 'success' | 'error' | 'info';
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss, duration = 4000, type = 'info' }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onDismiss, 300); 
      }, duration);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [message, duration, onDismiss]);

  if (!message && !isVisible) {
    return null;
  }

  let baseClasses = 'bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900';
  let iconClasses = 'text-indigo-400 dark:text-indigo-600';
  let iconPath = ( // Default: Info
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
  );
  let closeButtonHover = 'hover:bg-neutral-700 dark:hover:bg-neutral-200';


  switch (type) {
    case 'success':
      baseClasses = 'bg-green-600 text-white dark:bg-green-500 dark:text-white';
      iconClasses = 'text-white dark:text-green-100';
      iconPath = (
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      );
      closeButtonHover = 'hover:bg-green-700 dark:hover:bg-green-400';
      break;
    case 'error':
      baseClasses = 'bg-red-600 text-white dark:bg-red-500 dark:text-white';
      iconClasses = 'text-white dark:text-red-100';
      iconPath = (
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      );
      closeButtonHover = 'hover:bg-red-700 dark:hover:bg-red-400';
      break;
  }

  return (
    <div
      className={`fixed bottom-6 right-6 z-[200] p-4 rounded-xl shadow-2xl 
                  flex items-center space-x-3 transition-all duration-300 ease-out
                  ${baseClasses}
                  ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'}`}
      role="alert"
      aria-live="assertive"
    >
      <span className={`flex-shrink-0 ${iconClasses}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
          {iconPath}
        </svg>
      </span>
      <span className="text-sm font-medium">{message}</span>
      <button 
        onClick={() => { setIsVisible(false); setTimeout(onDismiss, 300); }} 
        className={`ml-auto -mr-1 -my-1 p-1.5 rounded-md focus:outline-none focus:ring-2 focus:ring-white/50 ${closeButtonHover} transition-colors`}
        aria-label="Cerrar notificación"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
