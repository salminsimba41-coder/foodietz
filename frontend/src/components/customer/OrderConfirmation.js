'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { t } from '../../lib/translations';

export default function OrderConfirmation({ order, onContinue, language }) {
  var [showConfetti, setShowConfetti] = useState(true);
  var [showDetails, setShowDetails] = useState(false);

  useEffect(function() {
    var detailsTimer = setTimeout(function() {
      setShowDetails(true);
    }, 1500);

    var confettiTimer = setTimeout(function() {
      setShowConfetti(false);
    }, 3000);

    return function() {
      clearTimeout(detailsTimer);
      clearTimeout(confettiTimer);
    };
  }, []);

  // Generate confetti pieces
  function renderConfetti() {
    var colors = ['#FF6B00', '#22C55E', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6'];
    var pieces = [];

    for (var i = 0; i < 30; i++) {
      var left = Math.random() * 100;
      var delay = Math.random() * 1;
      var duration = 2 + Math.random() * 2;
      var color = colors[Math.floor(Math.random() * colors.length)];
      var size = 6 + Math.random() * 8;

      pieces.push(
        <motion.div
          key={i}
          className="fixed z-50 rounded-sm"
          style={{
            left: left + '%',
            top: '-10px',
            width: size + 'px',
            height: size + 'px',
            backgroundColor: color
          }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{
            y: window.innerHeight + 100,
            opacity: 0,
            rotate: 720
          }}
          transition={{
            duration: duration,
            delay: delay,
            ease: 'easeIn'
          }}
        />
      );
    }
    return pieces;
  }

  function formatPrice(price) {
    if (price === undefined || price === null) return 'TZS 0';
    return 'TZS ' + price.toLocaleString();
  }

  return (
    <div className="fixed inset-0 z-40 bg-white flex flex-col items-center justify-center px-6">

      {/* Confetti */}
      {showConfetti && renderConfetti()}

      {/* Checkmark Animation */}
      <motion.div
        className="w-24 h-24 bg-success rounded-full flex items-center justify-center"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <motion.svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <motion.path
            d="M5 13l4 4L19 7"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          />
        </motion.svg>
      </motion.div>

      {/* Title */}
      <motion.h1
        className="font-poppins font-bold text-2xl text-dark-text mt-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        {t(language, 'orderPlaced')}
      </motion.h1>

      <motion.p
        className="text-light-text mt-2 text-center"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.0 }}
      >
        {t(language, 'orderPlacedSubtitle')}
      </motion.p>

      {/* Order Details */}
      {showDetails && (
        <motion.div
          className="mt-8 w-full max-w-sm bg-gray-50 rounded-2xl p-6"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex justify-between mb-3">
            <span className="text-light-text text-sm">{t(language, 'orderNumber')}</span>
            <span className="font-poppins font-bold text-dark-text">#{order.orderNumber}</span>
          </div>

          <div className="flex justify-between mb-3">
            <span className="text-light-text text-sm">{t(language, 'table')}</span>
            <span className="font-medium text-dark-text">{order.table?.name || 'N/A'}</span>
          </div>

          <div className="flex justify-between mb-3">
            <span className="text-light-text text-sm">{t(language, 'items')}</span>
            <span className="font-medium text-dark-text">{(order.orderItems || []).length} items</span>
          </div>

          <div className="flex justify-between mb-3">
            <span className="text-light-text text-sm">{t(language, 'total')}</span>
            <span className="font-poppins font-bold text-primary">{formatPrice(order.totalAmount)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-light-text text-sm">Estimated Time</span>
            <span className="font-medium text-dark-text">~{order.estimatedTime} min</span>
          </div>
        </motion.div>
      )}

      {/* Track Order Button */}
      {showDetails && (
        <motion.button
          className="mt-6 w-full max-w-sm gradient-orange text-white font-poppins font-bold 
                     py-4 rounded-2xl shadow-xl shadow-primary/30"
          onClick={function() { if (onContinue) onContinue(); }}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          whileTap={{ scale: 0.98 }}
        >
          {t(language, 'trackMyOrder')}
        </motion.button>
      )}
    </div>
  );
}