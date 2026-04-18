'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { FiClock, FiPlus, FiMinus } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function MenuCard({ item, index }) {
  var { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();
  var [imageLoaded, setImageLoaded] = useState(false);

  // Find if item is in cart
  var cartItem = cartItems.find(function(i) {
    return i.id === item.id;
  });
  var quantity = cartItem ? cartItem.quantity : 0;

  function handleAdd() {
    if (item.stock <= 0) {
      toast.error(item.name + ' is sold out!');
      return;
    }
    addToCart(item);
    toast.success(item.name + ' added to order!');
  }

  function handleIncrease() {
    if (quantity >= item.stock) {
      toast.error('Only ' + item.stock + ' available');
      return;
    }
    updateQuantity(item.id, quantity + 1);
  }

  function handleDecrease() {
    if (quantity <= 1) {
      removeFromCart(item.id);
      toast(item.name + ' removed from order');
      return;
    }
    updateQuantity(item.id, quantity - 1);
  }

  // Format price with commas
  function formatPrice(price) {
    return 'TZS ' + price.toLocaleString();
  }

  return (
    <motion.div
      className="bg-white rounded-3xl overflow-hidden shadow-lg premium-card hover:shadow-xl transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.4, type: 'spring' }}
      whileHover={{ y: -2 }}
    >
      {/* Food Image - Instagram Style */}
      <div className="relative h-64 bg-gray-100 overflow-hidden group">
        {/* Premium Skeleton Loading */}
        {!imageLoaded && (
          <div className="absolute inset-0">
            <div className="skeleton h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/10 to-transparent animate-shimmer" />
          </div>
        )}
        
        {item.image ? (
          <motion.div
            className={'relative w-full h-full transition-all duration-500 ' +
              (imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105')}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
          >
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              loading={index < 4 ? 'eager' : 'lazy'}
              priority={index < 4}
              onLoad={function() { setImageLoaded(true); }}
            />
          </motion.div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-light to-primary">
            <motion.span 
              className="text-7xl" 
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              🍽️
            </motion.span>
          </div>
        )}

        {/* Premium Prep Time Badge with Frosted Glass */}
        <motion.div 
          className="absolute top-4 right-4 glass rounded-full px-3 py-2 flex items-center gap-2 shadow-lg"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 + Math.min(index * 0.03, 0.2), type: 'spring' }}
        >
          <FiClock className="text-white" size={16} />
          <span className="text-white text-sm font-semibold">
            {item.isInstant ? 'Ready' : item.prepTime + ' min'}
          </span>
        </motion.div>

        {/* Premium Sold Out Overlay */}
        {(item.stock <= 0 || !item.isAvailable) && (
          <motion.div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="bg-danger/90 backdrop-blur px-6 py-3 rounded-2xl shadow-xl"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring' }}
            >
              <span className="text-white font-poppins font-bold text-lg">Sold Out</span>
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Premium Content */}
      <div className="p-6">
        {/* Smart Tags - Premium Pills */}
        <motion.div 
          className="flex flex-wrap gap-2 mb-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 + index * 0.1 }}
        >
          {item.isPopular && (
            <motion.span 
              className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full font-semibold border border-primary/20"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 + index * 0.1 }}
            >
              ⭐ Popular
            </motion.span>
          )}
          {item.isSpicy && (
            <motion.span 
              className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-full font-semibold border border-red-100"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.6 + index * 0.1 }}
            >
              🌶️ Spicy
            </motion.span>
          )}
          {item.isHalal && (
            <motion.span 
              className="text-xs bg-green-50 text-green-600 px-3 py-1.5 rounded-full font-semibold border border-green-100"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
            >
              🥬 Halal
            </motion.span>
          )}
          {item.isVegan && (
            <motion.span 
              className="text-xs bg-green-50 text-green-600 px-3 py-1.5 rounded-full font-semibold border border-green-100"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.8 + index * 0.1 }}
            >
              🌿 Vegan
            </motion.span>
          )}
        </motion.div>

        {/* Premium Name */}
        <motion.h3 
          className="font-poppins font-bold text-xl text-dark-text leading-tight mb-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 + index * 0.1 }}
        >
          {item.name}
        </motion.h3>

        {/* Premium Description */}
        {item.description && (
          <motion.p 
            className="text-light-text text-sm leading-relaxed line-clamp-2 mb-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 + index * 0.1 }}
          >
            {item.description}
          </motion.p>
        )}

        {/* Smart Availability Indicators */}
        <motion.div 
          className="mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 + index * 0.1 }}
        >
          {item.stock > 0 && item.stock <= 3 && (
            <p className="text-danger text-sm font-bold flex items-center gap-1">
              <span className="animate-pulse">🔥</span> Only {item.stock} left
            </p>
          )}
          {item.stock > 3 && item.stock <= 10 && (
            <p className="text-warning text-sm font-medium flex items-center gap-1">
              � {item.stock} available
            </p>
          )}
          {item.stock > 10 && (
            <p className="text-success text-sm font-medium flex items-center gap-1">
              ✅ Available
            </p>
          )}
        </motion.div>

        {/* Premium Price and Add Button */}
        <motion.div 
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 + index * 0.1 }}
        >
          <div>
            <span className="font-poppins font-bold text-2xl text-primary">
              {formatPrice(item.price)}
            </span>
            {item.originalPrice && item.originalPrice > item.price && (
              <span className="text-light-text text-sm line-through ml-2">
                {formatPrice(item.originalPrice)}
              </span>
            )}
          </div>

          {/* Premium Add/Quantity Button */}
          {quantity === 0 ? (
            <motion.button
              onClick={handleAdd}
              disabled={item.stock <= 0 || !item.isAvailable}
              className={'flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold text-base transition-all ' +
                (item.stock <= 0 || !item.isAvailable
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-primary text-white hover:bg-primary-dark active:scale-95 shadow-lg shadow-primary/30 hover:shadow-xl')}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05 }}
            >
              <FiPlus size={18} />
              <span>Add</span>
            </motion.button>
          ) : (
            <motion.div
              className="flex items-center gap-2 bg-primary rounded-2xl px-3 py-2 shadow-lg shadow-primary/30"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              <motion.button
                onClick={handleDecrease}
                className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-xl transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <FiMinus size={18} />
              </motion.button>
              <motion.span
                key={quantity}
                className="text-white font-poppins font-bold text-lg min-w-[24px] text-center"
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                {quantity}
              </motion.span>
              <motion.button
                onClick={handleIncrease}
                className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-xl transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <FiPlus size={18} />
              </motion.button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}