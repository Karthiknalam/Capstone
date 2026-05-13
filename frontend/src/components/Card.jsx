import React from 'react';
import { motion } from 'framer-motion';

const Card = ({ 
  children, 
  className = '', 
  hover = false, 
  gradient = false 
}) => {
  const baseClasses = `rounded-2xl shadow-lg transition-all duration-300 border border-slate-700/50 ${
    gradient 
      ? 'bg-gradient-to-br from-card via-card/80 to-background' 
      : 'bg-card backdrop-blur-sm'
  }`;
  
  const hoverClasses = hover ? 'hover:shadow-2xl hover:-translate-y-1 hover:border-primary/50' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? { y: -4, scale: 1.02, transition: { duration: 0.2 } } : {}}
      className={`${baseClasses} ${hoverClasses} ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default Card;