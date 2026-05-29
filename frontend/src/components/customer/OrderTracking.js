'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiCheck, FiX } from 'react-icons/fi';
import { FaClipboardList, FaFire, FaUtensils, FaCheckCircle, FaBell, FaSmileBeam, FaStar } from 'react-icons/fa';
import { getSocket } from '../../lib/socket';
import api from '../../lib/api';
import { t } from '../../lib/translations';

function getStatusSteps(language) {
  var lang = language || 'en';
  return [
    { key: 'PLACED', label: t(lang, 'statusPlaced'), icon: FaClipboardList, message: t(lang, 'statusPlacedMsg') },
    { key: 'PREPARING', label: t(lang, 'statusPreparing'), icon: FaFire, message: t(lang, 'statusPreparingMsg') },
    { key: 'READY', label: t(lang, 'statusReady'), icon: FaUtensils, message: t(lang, 'statusReadyMsg') },
    { key: 'SERVED', label: t(lang, 'statusServed'), icon: FaCheckCircle, message: t(lang, 'statusServedMsg') }
  ];
}

export default function OrderTracking({ order, onFeedback, language }) {
  var [currentOrder, setCurrentOrder] = useState(order);
  var [countdown, setCountdown] = useState(0);
  var [isRejected, setIsRejected] = useState(false);

  // Calculate initial countdown
  useEffect(function() {
    if (currentOrder.estimatedTime) {
      var orderTime = new Date(currentOrder.createdAt).getTime();
      var estimatedEnd = orderTime + (currentOrder.estimatedTime * 60 * 1000);
      var remaining = Math.max(0, Math.floor((estimatedEnd - Date.now()) / 1000));
      setCountdown(remaining);
    }
  }, [currentOrder]);

  // Countdown timer
  useEffect(function() {
    if (countdown <= 0) return;
    if (currentOrder.status === 'READY' || currentOrder.status === 'SERVED') return;

    var timer = setInterval(function() {
      setCountdown(function(prev) {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return function() { clearInterval(timer); };
  }, [countdown, currentOrder.status]);

  // Listen for real time updates
  useEffect(function() {
    var socket = getSocket();
    socket.emit('join_order', currentOrder.id);

    socket.on('order_status_update', function(data) {
      setCurrentOrder(data.order);

      if (data.order.status === 'REJECTED') {
        setIsRejected(true);
      }

      if (data.order.status === 'READY') {
        // Vibrate phone if supported
        if (navigator.vibrate) {
          navigator.vibrate([200, 100, 200, 100, 200]);
        }
      }
    });

    return function() {
      socket.off('order_status_update');
    };
  }, [currentOrder.id]);

  // Also poll for updates every 10 seconds as backup
  useEffect(function() {
    var interval = setInterval(function() {
      api.get('/api/orders/track/' + currentOrder.id)
        .then(function(response) {
          if (response.data.success) {
            setCurrentOrder(response.data.data);
            if (response.data.data.status === 'REJECTED') {
              setIsRejected(true);
            }
          }
        })
        .catch(function() {});
    }, 10000);

    return function() { clearInterval(interval); };
  }, [currentOrder.id]);

  function formatTime(seconds) {
    var mins = Math.floor(seconds / 60);
    var secs = seconds % 60;
    return mins.toString().padStart(2, '0') + ':' + secs.toString().padStart(2, '0');
  }

  function formatPrice(price) {
    if (price === undefined || price === null) return 'TZS 0';
    return 'TZS ' + price.toLocaleString();
  }

  function getStatusIndex(status) {
    for (var i = 0; i < statusSteps.length; i++) {
      if (statusSteps[i].key === status) return i;
    }
    return 0;
  }

  var statusSteps = getStatusSteps(language);
  var currentStatusIndex = getStatusIndex(currentOrder.status);

  // Rejected order screen
  if (isRejected) {
    return (
      <div className="min-h-screen bg-bg-main flex flex-col items-center justify-center px-6">
        <motion.div
          className="text-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          <div className="w-20 h-20 bg-danger rounded-full flex items-center justify-center mx-auto">
            <FiX size={40} className="text-white" />
          </div>
          <h2 className="font-poppins font-bold text-xl text-dark-text mt-4">
            {t(language, 'orderDeclined')}
          </h2>
          <p className="text-light-text mt-2">
            {currentOrder.rejectionReason || 'The kitchen was unable to fulfill your order'}
          </p>
          <p className="text-light-text text-sm mt-4">
            {t(language, 'modifyOrder')}
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main px-6 py-8">

      {/* Header */}
      <motion.div
        className="text-center mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h1 className="font-poppins font-bold text-xl text-dark-text">
          Order #{currentOrder.orderNumber}
        </h1>
        <p className="text-light-text text-sm mt-1">
          {currentOrder.table && currentOrder.table.name} • {currentOrder.restaurant && currentOrder.restaurant.name}
        </p>
      </motion.div>

      {/* Countdown Timer */}
      {currentOrder.status !== 'SERVED' && currentOrder.status !== 'READY' && (
        <motion.div
          className="bg-white rounded-2xl p-6 text-center mb-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <p className="text-light-text text-sm mb-2">
            <FiClock className="inline mr-1" /> {t(language, 'estimatedTimeRemaining')}
          </p>
          <p className="font-poppins font-bold text-4xl text-primary">
            {countdown > 0 ? formatTime(countdown) : t(language, 'almostReady')}
          </p>
        </motion.div>
      )}

      {/* Ready Notification */}
      {currentOrder.status === 'READY' && (
        <motion.div
          className="bg-success/10 border-2 border-success rounded-2xl p-6 text-center mb-6"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <FaBell className="text-5xl text-success mx-auto" />
          <h2 className="font-poppins font-bold text-xl text-success mt-2">
            {t(language, 'yourFoodReady')}
          </h2>
          <p className="text-light-text mt-1">
            {t(language, 'waiterBringing')}
          </p>
        </motion.div>
      )}

      {/* Served Message */}
      {currentOrder.status === 'SERVED' && (
        <motion.div
          className="bg-success/10 border-2 border-success rounded-2xl p-6 text-center mb-6"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <FaSmileBeam className="text-5xl text-success mx-auto" />
          <h2 className="font-poppins font-bold text-xl text-success mt-2">
            {t(language, 'enjoyMeal')}
          </h2>
          <p className="text-light-text mt-1">{t(language, 'bonAppetit')}</p>
        </motion.div>
      )}

      {/* Progress Bar */}
      <motion.div
        className="bg-white rounded-2xl p-6 mb-6 shadow-sm"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="font-poppins font-semibold text-dark-text mb-4">{t(language, 'orderStatus')}</h3>

        <div className="relative">
          {statusSteps.map(function(step, index) {
            var isCompleted = index < currentStatusIndex;
            var isCurrent = index === currentStatusIndex;
            var isWaiting = index > currentStatusIndex;

            return (
              <div key={step.key} className="flex items-start mb-6 last:mb-0">
                {/* Status Circle */}
                <div className="relative flex flex-col items-center mr-4">
                  <motion.div
                    className={'w-10 h-10 rounded-full flex items-center justify-center text-lg ' +
                      (isCompleted ? 'bg-success' :
                       isCurrent ? 'bg-primary animate-pulse-slow' :
                       'bg-gray-200')}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    {isCompleted ? (
                      <FiCheck className="text-white" size={20} />
                    ) : (
                      <step.icon className="text-white" size={18} />
                    )}
                  </motion.div>

                  {/* Connector Line */}
                  {index < statusSteps.length - 1 && (
                    <div className={'w-0.5 h-8 mt-1 ' +
                      (isCompleted ? 'bg-success' :
                       isCurrent ? 'bg-primary' :
                       'bg-gray-200')}
                    />
                  )}
                </div>

                {/* Status Text */}
                <div className="pt-1.5">
                  <p className={'font-poppins font-semibold text-sm ' +
                    (isCompleted || isCurrent ? 'text-dark-text' : 'text-light-text')}>
                    {step.label}
                  </p>
                  <p className={'text-xs mt-0.5 ' +
                    (isCurrent ? 'text-primary' : 'text-light-text')}>
                    {isCurrent ? step.message : isCompleted ? <><FaCheckCircle className="inline mr-1" /> Done</> : 'Waiting...'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Order Summary */}
      <motion.div
        className="bg-white rounded-2xl p-6 mb-6 shadow-sm"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="font-poppins font-semibold text-dark-text mb-4">{t(language, 'yourOrder')}</h3>
        
        <div className="space-y-3">
          {(currentOrder.orderItems || []).map(function(item, index) {
            return (
              <div key={index} className="flex justify-between items-center">
                <div className="flex-1">
                  <p className="font-poppins font-medium text-dark-text text-sm">
                    {item.quantity}x {item.menuItem?.name || 'Item'}
                  </p>
                  {item.notes && (
                    <p className="text-xs text-light-text mt-1">
                      Note: {item.notes}
                    </p>
                  )}
                </div>
                <p className="font-poppins font-medium text-dark-text">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            );
          })}
          
          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between items-center">
              <p className="font-poppins font-semibold text-dark-text">Total</p>
              <p className="font-poppins font-bold text-lg text-primary">
                {formatPrice(currentOrder.totalAmount)}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Feedback Button */}
      {currentOrder.status === 'SERVED' && onFeedback && (
        <motion.button
          onClick={onFeedback}
          className="w-full bg-primary text-white py-4 rounded-2xl font-poppins font-semibold shadow-lg"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {t(language, 'rateExperience')}
        </motion.button>
      )}
    </div>
  );
} 