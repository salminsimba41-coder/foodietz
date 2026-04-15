'use client';

import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

export default function LanguageSelect({ onSelected }) {
  var { selectLanguage } = useLanguage();

  function handleSelect(lang) {
    selectLanguage(lang);
    if (onSelected) onSelected(lang);
  }

  return (
    <div className="fixed inset-0 z-40 gradient-orange flex flex-col items-center justify-center px-8">

      {/* Logo */}
      <motion.div
        className="text-center mb-12"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1
          className="text-5xl text-white mb-2"
          style={{ fontFamily: "'Titan One', cursive" }}
        >
          Foodie
        </h1>
        <p className="text-white/80 text-lg">🍽️</p>
      </motion.div>

      {/* Title */}
      <motion.div
        className="text-center mb-8"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="font-poppins font-bold text-2xl text-white">
          Select Language
        </h2>
        <p className="text-white/70 text-sm mt-1">
          Chagua Lugha
        </p>
      </motion.div>

      {/* Language Buttons */}
      <div className="flex gap-4 w-full">

        {/* English Button */}
        <motion.button
          onClick={function() { handleSelect('en'); }}
          className="flex-1 bg-white rounded-2xl p-6 flex flex-col items-center gap-3
                     shadow-xl active:scale-95 transition-transform"
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="text-5xl">🇬🇧</span>
          <div className="text-center">
            <p className="font-poppins font-bold text-dark-text text-lg">English</p>
            <p className="text-light-text text-xs mt-1">Continue in English</p>
          </div>
        </motion.button>

        {/* Swahili Button */}
        <motion.button
          onClick={function() { handleSelect('sw'); }}
          className="flex-1 bg-white rounded-2xl p-6 flex flex-col items-center gap-3
                     shadow-xl active:scale-95 transition-transform"
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="text-5xl">🇹🇿</span>
          <div className="text-center">
            <p className="font-poppins font-bold text-dark-text text-lg">Kiswahili</p>
            <p className="text-light-text text-xs mt-1">Endelea kwa Kiswahili</p>
          </div>
        </motion.button>

      </div>

      {/* Bottom Text */}
      <motion.p
        className="text-white/60 text-xs mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Your choice will be remembered for next time
        {'\n'}Chaguo lako litakumbukwa mara ijayo
      </motion.p>
    </div>
  );
}