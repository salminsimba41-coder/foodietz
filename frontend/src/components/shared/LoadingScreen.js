'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function LoadingScreen({ onFinish }) {
  var [showTagline, setShowTagline] = useState(false);

  useEffect(function() {
    var taglineTimer = setTimeout(function() {
      setShowTagline(true);
    }, 1500);

    var finishTimer = setTimeout(function() {
      if (onFinish) onFinish();
    }, 3000);

    return function() {
      clearTimeout(taglineTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gradient-orange">

      <motion.h1
        className="text-6xl md:text-8xl text-white font-titan"
        initial={{ x: -200, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        Foodie
      </motion.h1>

      <motion.span
        className="text-2xl md:text-3xl text-white/80 mt-2 font-knewave"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        TZ
      </motion.span>

      <motion.div
        className="mt-4 text-4xl"
        initial={{ rotate: -180, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.2 }}
      >
        🍽️
      </motion.div>

      {showTagline && (
        <motion.p
          className="text-lg md:text-xl text-white/90 mt-6 font-inter font-light"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          Order Smarter. Eat Faster.
        </motion.p>
      )}

      <motion.div
        className="flex space-x-2 mt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        {[0, 1, 2].map(function(i) {
          return (
            <motion.div
              key={i}
              className="w-3 h-3 bg-white rounded-full"
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.2
              }}
            />
          );
        })}
      </motion.div>
    </div>
  );
}
