'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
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
      className="bg-white rounded-2xl overflow-hidden shadow-sm premium-card"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
    >
      {/* Food Image */}
      <div className="relative h-48 bg-gray-100 overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 skeleton" />
        )}
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className={'w-full h-full object-cover transition-opacity duration-300 ' +
              (imageLoaded ? 'opacity-100' : 'opacity-0')}
            onLoad={function() { setImageLoaded(true); }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary-light">
            <span className="text-6xl">🍽️</span>
          </div>
        )}

        {/* Prep Time Badge */}
        <div className="absolute top-3 right-3 glass rounded-full px-3 py-1 flex items-center gap-1">
          <FiClock className="text-white" size={14} />
          <span className="text-white text-xs font-medium">
            {item.isInstant ? 'Ready' : item.prepTime + ' min'}
          </span>
        </div>

        {/* Sold Out Overlay */}
        {(item.stock <= 0 || !item.isAvailable) && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-danger text-white px-4 py-2 rounded-full font-poppins font-bold">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-2">
          {item.isPopular && (
            <span className="text-xs bg-primary-light text-primary px-2 py-0.5 rounded-full font-medium">
              ⭐ Popular
            </span>
          )}
          {item.isSpicy && (
            <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full font-medium">
              🌶️ Spicy
            </span>
          )}
          {item.isHalal && (
            <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full font-medium">
              🥬 Halal
            </span>
          )}
          {item.isVegan && (
            <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full font-medium">
              🌿 Vegan
            </span>
          )}
        </div>

        {/* Name */}
        <h3 className="font-poppins font-semibold text-dark-text text-lg leading-tight">
          {item.name}
        </h3>

        {/* Description */}
        {item.description && (
          <p className="text-light-text text-sm mt-1 line-clamp-2">
            {item.description}
          </p>
        )}

        {/* Stock Warning */}
        {item.stock > 0 && item.stock <= 5 && (
          <p className="text-danger text-xs font-medium mt-2">
            🔥 Only {item.stock} left
          </p>
        )}

        {/* Price and Add Button */}
        <div className="flex items-center justify-between mt-3">
          <span className="font-poppins font-bold text-primary text-lg">
            {formatPrice(item.price)}
          </span>

          {/* Add/Quantity Button */}
          {quantity === 0 ? (
            <motion.button
              onClick={handleAdd}
              disabled={item.stock <= 0 || !item.isAvailable}
              className={'flex items-center gap-1 px-4 py-2 rounded-full font-medium text-sm transition-all ' +
                (item.stock <= 0 || !item.isAvailable
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-primary text-white hover:bg-primary-dark active:scale-95 shadow-lg shadow-primary/30')}
              whileTap={{ scale: 0.95 }}
            >
              <FiPlus size={16} />
              <span>Add</span>
            </motion.button>
          ) : (
            <motion.div
              className="flex items-center gap-3 bg-primary rounded-full px-2 py-1"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <button
                onClick={handleDecrease}
                className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/20 rounded-full transition-colors"
              >
                <FiMinus size={16} />
              </button>
              <motion.span
                key={quantity}
                className="text-white font-poppins font-bold min-w-[20px] text-center"
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {quantity}
              </motion.span>
              <button
                onClick={handleIncrease}
                className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/20 rounded-full transition-colors"
              >
                <FiPlus size={16} />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}