'use client';

import { useState } from 'react';
import LoadingScreen from '../components/shared/LoadingScreen';
import { motion } from 'framer-motion';

export default function Home() {
  var [showLoading, setShowLoading] = useState(true);

  if (showLoading) {
    return <LoadingScreen onFinish={function() { setShowLoading(false); }} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-main px-6">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
       <h1 className="font-poppins font-bold text-4xl text-dark-text">
  🍽️ Foodie TZ
</h1>
        <p className="text-light-text mt-2">
          Scan a QR code at your table to start ordering!
        </p>
        <div className="mt-8 p-6 bg-white rounded-2xl shadow-sm">
          <p className="text-6xl mb-4">📱</p>
          <p className="font-poppins font-semibold text-dark-text">
            Scan the QR code
          </p>
          <p className="text-light-text text-sm mt-1">
            Each table has a unique QR code.<br />
            Scan it to see the menu and place your order!
          </p>
        </div>
      </motion.div>
    </div>
  );
}