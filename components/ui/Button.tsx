
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  asChild?: boolean;
  isIconOnly?: boolean; // New prop for icon-only buttons
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className, 
  asChild = false,
  isIconOnly = false,
  ...rest 
}) => {
  const baseCoreStyle = "rounded-lg font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 focus:ring-opacity-75 transition-all duration-200 ease-in-out disabled:opacity-60 disabled:cursor-not-allowed transform active:scale-95 flex items-center justify-center"; // Added flex for centering
  
  let variantStyle = '';
  switch (variant) {
    case 'primary':
      variantStyle = 'bg-indigo-600 hover:bg-indigo-700 text-white focus:ring-indigo-500 shadow-indigo-500/30 hover:shadow-md';
      break;
    case 'secondary':
      variantStyle = 'bg-neutral-200 hover:bg-neutral-300 text-neutral-800 focus:ring-neutral-400 dark:bg-neutral-700 dark:hover:bg-neutral-600 dark:text-neutral-100 dark:focus:ring-neutral-500';
      break;
    case 'danger':
      variantStyle = 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500 shadow-red-500/30 hover:shadow-md';
      break;
    case 'ghost':
      variantStyle = 'bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-200 focus:ring-indigo-500 shadow-none';
      break;
  }

  let sizeStyle = '';
  switch (size) {
    case 'sm':
      sizeStyle = isIconOnly ? 'p-1.5' : 'px-3 py-1.5 text-xs';
      break;
    case 'md':
      sizeStyle = isIconOnly ? 'p-2.5' : 'px-5 py-2.5 text-sm';
      break;
    case 'lg':
      sizeStyle = isIconOnly ? 'p-3' : 'px-7 py-3 text-base';
      break;
  }

  const computedClassName = [baseCoreStyle, sizeStyle, variantStyle, className].filter(Boolean).join(' ');

  if (asChild) {
    const childNode = React.Children.only(children); 

    if (React.isValidElement(childNode)) { 
      const currentChildClassName = (childNode.props as { className?: string })?.className;
      
      const newProps = {
        ...rest,
        className: [currentChildClassName, computedClassName].filter(Boolean).join(' '),
      };
      return React.cloneElement(childNode, newProps as any);
    }
    return <>{children}</>;
  }

  return (
    <button
      className={computedClassName}
      {...rest}
    >
      {/* Ensure icons have proper spacing if text is also present. This is typically handled by adding `mr-2` or similar on the icon itself. */}
      {children}
    </button>
  );
};
