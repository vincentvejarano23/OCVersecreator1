
import React from 'react';

// Extends React.HTMLAttributes<HTMLDivElement> to include standard div props like onClick, role, tabIndex, etc.
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  darkMode?: boolean; 
}

export const Card: React.FC<CardProps> = ({ children, className, style, darkMode, ...rest }) => {
  // Determine base background and text colors based on darkMode prop
  const baseThemeClasses = darkMode ? 'bg-neutral-800' : 'bg-white';

  return (
    <div 
      className={`relative ${baseThemeClasses} shadow-lg rounded-xl overflow-hidden ${className || ''}`}
      style={style}
      {...rest} // Spread rest props to the div element
    >
      {children}
    </div>
  );
};