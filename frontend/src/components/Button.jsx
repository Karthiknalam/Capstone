import React from 'react';
import { motion } from 'framer-motion';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
}) {
  const baseClasses =
    'rounded-2xl px-4 py-2 font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background flex items-center justify-center';

  const variants = {
    primary:
      'bg-gradient-to-r from-primary to-primary-hover text-white hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] focus:ring-primary shadow-lg',
    secondary:
      'bg-gradient-to-r from-secondary to-secondary-hover text-white hover:shadow-[0_0_15px_rgba(34,197,94,0.5)] focus:ring-secondary shadow-lg',
    outline:
      'border-2 border-primary text-primary hover:bg-primary/10 focus:ring-primary',
    ghost:
      'text-text-muted hover:text-white hover:bg-card focus:ring-card',
    danger:
      'bg-gradient-to-r from-red-500 to-red-600 text-white hover:shadow-[0_0_15px_rgba(239,68,68,0.5)] focus:ring-red-500 shadow-lg',
  };

  const sizes = {
    sm: 'text-sm space-x-1 py-1.5 px-3',
    md: 'text-sm space-x-2 py-2 px-4',
    lg: 'text-base space-x-2 py-3 px-6',
  };

  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${disabledClasses} ${className}`}
      onClick={onClick}
      type={type}
      disabled={disabled}
    >
      {Icon && <Icon className="h-4 w-4" />}
      <span>{children}</span>
    </motion.button>
  );
}