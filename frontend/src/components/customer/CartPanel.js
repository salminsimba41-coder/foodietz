'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiPlus, FiMinus, FiTrash2, FiClock } from 'react-icons/fi';
import { FaCheckCircle, FaUtensils } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { t } from '../../lib/translations';
import PaymentModal from '../payment/PaymentModal';

export default function CartPanel({ isOpen, onClose, restaurantId, tableId, onOrderPlaced, language }) {
  var { cartItems, specialNote, setSpecialNote, updateQuantity, removeFromCart,
        getTotalAmount, getTotalItems, getMaxPrepTime, clearCart } = useCart();
  var [isPlacing, setIsPlacing] = useState(false);
  var [showPaymentModal, setShowPaymentModal] = useState(false);
  var [currentOrderId, setCurrentOrderId] = useState(null);
  var [currentOrder, setCurrentOrder] = useState(null);

  function formatPrice(price) {
    return 'TZS ' + price.toLocaleString();
  }

  async function handlePlaceOrder() {
    if (cartItems.length === 0) {
      toast.error('Your order is empty!');
      return;
    }

    setIsPlacing(true);

    try {
      var orderItems = cartItems.map(function(item) {
        return {
          menuItemId: item.id,
          quantity: item.quantity,
          notes: ''
        };
      });

      var response = await api.post('/api/orders/place', {
        restaurantId: restaurantId,
        tableId: tableId,
        items: orderItems,
        specialNote: specialNote
      });

      if (response.data.success) {
        setCurrentOrderId(response.data.data.id);
        setCurrentOrder(response.data.data);  // Store full order data
        setShowPaymentModal(true);
      }
    } catch (error) {
      var message = error.response ? error.response.data.message : 'Failed to place order';
      toast.error(message);
    } finally {
      setIsPlacing(false);
    }
  }

  async function handlePaymentComplete(paymentData) {
    try {
      clearCart();
      onClose();
      // Pass full order data with payment info
      if (onOrderPlaced) onOrderPlaced({ ...currentOrder, payment: paymentData });
      toast.success('Payment successful! Order placed!');
    } catch (error) {
      toast.error('Failed to complete order after payment');
    }
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />

            {/* Panel */}
            <motion.div
              className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {/* Drag Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-gray-300 rounded-full" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-6 pb-4">
                <h2 className="font-poppins font-bold text-xl text-dark-text">
                  {t(language, 'yourOrder')}
                </h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200"
                >
                  <FiX size={18} />
                </button>
              </div>

              {/* Cart Items */}
              <div className="px-6 space-y-4">
                {cartItems.length === 0 ? (
                  <div className="text-center py-12">
                    <FaUtensils className="text-6xl mx-auto text-gray-300" />
                    <p className="font-poppins font-semibold text-dark-text mt-4">{t(language, 'emptyOrder')}</p>
                    <p className="text-light-text text-sm mt-1">{t(language, 'emptyOrderSubtitle')}</p>
                  </div>
                ) : (
                  cartItems.map(function(item) {
                    return (
                      <motion.div
                        key={item.id}
                        className="flex items-center gap-4 bg-gray-50 rounded-2xl p-3"
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                      >
                        {/* Item Image */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-primary-light flex-shrink-0">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FaUtensils className="text-2xl text-gray-400" />
                            </div>
                          )}
                        </div>

                        {/* Item Details */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-poppins font-semibold text-dark-text text-sm truncate">
                            {item.name}
                          </h4>
                          <p className="text-primary font-semibold text-sm">
                            {formatPrice(item.price)}
                          </p>
                          <p className="text-light-text text-xs">
                            Total: {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={function() {
                              if (item.quantity <= 1) {
                                removeFromCart(item.id);
                              } else {
                                updateQuantity(item.id, item.quantity - 1);
                              }
                            }}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:border-primary"
                          >
                            <FiMinus size={14} />
                          </button>
                          <span className="font-poppins font-bold text-dark-text min-w-[20px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={function() { updateQuantity(item.id, item.quantity + 1); }}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-primary text-white"
                          >
                            <FiPlus size={14} />
                          </button>
                        </div>

                        {/* Delete */}
                        <button
                          onClick={function() { removeFromCart(item.id); }}
                          className="text-danger hover:bg-red-50 p-2 rounded-full"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </motion.div>
                    );
                  })
                )}
              </div>

              {/* Special Instructions */}
              {cartItems.length > 0 && (
                <div className="px-6 mt-6">
                  <label className="font-poppins font-semibold text-dark-text text-sm flex items-center gap-2">
                    {t(language, 'specialInstructions')}
                  </label>
                  <textarea
                    value={specialNote}
                    onChange={function(e) { setSpecialNote(e.target.value); }}
                    placeholder={t(language, 'specialInstructionsPlaceholder')}
                    rows={2}
                    className="w-full mt-2 p-3 bg-gray-50 rounded-xl border border-gray-200 
                               focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                               text-sm placeholder:text-light-text resize-none"
                  />
                </div>
              )}

              {/* Order Summary */}
              {cartItems.length > 0 && (
                <div className="px-6 mt-6 pt-4 border-t border-gray-100">
                  <div className="flex justify-between text-sm text-light-text mb-2">
                    <span>{t(language, 'subtotal')}</span>
                    <span>{formatPrice(getTotalAmount())}</span>
                  </div>
                  <div className="flex justify-between text-sm text-light-text mb-2">
                    <span>{t(language, 'items')}</span>
                    <span>{getTotalItems()} items</span>
                  </div>
                  <div className="flex justify-between text-sm text-light-text mb-4">
                    <span className="flex items-center gap-1">
                      <FiClock size={14} /> {t(language, 'estimatedTime')}
                    </span>
                    <span>~{getMaxPrepTime()} min</span>
                  </div>
                </div>
              )}

              {/* Place Order Button */}
              {cartItems.length > 0 && (
                <div className="px-6 pb-8 mt-2">
                  <motion.button
                    onClick={handlePlaceOrder}
                    disabled={isPlacing}
                    className="w-full gradient-orange text-white font-poppins font-bold text-lg py-4 rounded-2xl
                               shadow-xl shadow-primary/30 disabled:opacity-70 disabled:cursor-not-allowed
                               active:scale-[0.98] transition-transform"
                    whileTap={{ scale: 0.98 }}
                    animate={isPlacing ? {} : { scale: [1, 1.02, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {isPlacing ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {t(language, 'placingOrder')}
                      </span>
                    ) : (
                      <span>{t(language, 'placeOrder')} {formatPrice(getTotalAmount())}</span>
                    )}
                  </motion.button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={function() { setShowPaymentModal(false); }}
        onPaymentComplete={handlePaymentComplete}
        orderTotal={getTotalAmount()}
        orderId={currentOrderId}
      />
    </>
  );
}