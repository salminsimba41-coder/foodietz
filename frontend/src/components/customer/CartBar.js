'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';

export default function CartBar({ onViewOrder }) {
  var { getTotalItems, getTotalAmount } = useCart();
  var totalItems = getTotalItems();
  var totalAmount = getTotalAmount();

  function formatPrice(price) {
    return 'TZS ' + price.toLocaleString();
  }

  return (
    <AnimatePresence>
      {totalItems > 0 && (
        <motion.div
          className="fixed bottom-0 left-0 right-0 z-40 p-4"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <motion.button
            onClick={onViewOrder}
            className="w-full gradient-orange text-white rounded-2xl p-4 flex items-center justify-between
                       shadow-xl shadow-primary/30 active:scale-[0.98] transition-transform"
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <FiShoppingCart size={24} />
                <motion.span
                  key={totalItems}
                  className="absolute -top-2 -right-2 bg-white text-primary text-xs font-bold w-5 h-5 
                             rounded-full flex items-center justify-center"
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  {totalItems}
                </motion.span>
              </div>
              <span className="font-poppins font-semibold">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-poppins font-bold text-lg">
                {formatPrice(totalAmount)}
              </span>
              <span className="text-white/80">→</span>
            </div>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}