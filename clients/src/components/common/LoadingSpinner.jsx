import React from 'react';
import { motion } from 'framer-motion';

export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-20 gap-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative w-12 h-12">
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-line border-t-primary"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
        />
      </div>
      <motion.p
        className="text-sm text-ink-muted font-medium"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
      >
        {message}
      </motion.p>
    </motion.div>
  );
}
