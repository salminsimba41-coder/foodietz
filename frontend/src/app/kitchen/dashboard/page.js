'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FiClock, FiX, FiLogOut, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { FaCheck, FaCheckCircle, FaMapMarkerAlt, FaStickyNote, FaClock, FaUtensils, FaBell } from 'react-icons/fa';
import api from '../../../lib/api';
import { getSocket } from '../../../lib/socket';
import toast from 'react-hot-toast';

export default function KitchenDashboard() {
  var router = useRouter();
  var [orders, setOrders] = useState({ new: [], preparing: [], ready: [], served: [] });
  var [counts, setCounts] = useState({ new: 0, preparing: 0, ready: 0, served: 0, total: 0 });
  var [user, setUser] = useState(null);
  var [soundEnabled, setSoundEnabled] = useState(true);
  var [selectedOrder, setSelectedOrder] = useState(null);
  var [rejectReason, setRejectReason] = useState('');
  var [showRejectModal, setShowRejectModal] = useState(false);

  // Check auth
  useEffect(function() {
    var token = localStorage.getItem('foodietz_token');
    var userData = localStorage.getItem('foodietz_user');

    if (!token || !userData) {
      router.push('/kitchen/login');
      return;
    }

    var parsed = JSON.parse(userData);
    if (parsed.role !== 'CHEF') {
      router.push('/kitchen/login');
      return;
    }

    setUser(parsed);
  }, [router]);

  // Fetch orders
  function fetchOrders() {
    api.get('/api/orders/kitchen')
      .then(function(response) {
        if (response.data.success) {
          setOrders({
            new: response.data.data.new,
            preparing: response.data.data.preparing,
            ready: response.data.data.ready,
            served: response.data.data.served
          });
          setCounts(response.data.data.counts);
        }
      })
      .catch(function(error) {
        console.error('Fetch orders error:', error);
      });
  }

  useEffect(function() {
    if (!user) return;
    fetchOrders();
  }, [user]);

  // Real time updates
  useEffect(function() {
    if (!user) return;

    var socket = getSocket();
    socket.emit('join_kitchen', user.restaurant.id);

    socket.on('new_order', function(data) {
      fetchOrders();
      toast.success('🔔 New order received!', { duration: 5000 });

      if (soundEnabled) {
        try {
          var audioContext = new (window.AudioContext || window.webkitAudioContext)();
          var oscillator = audioContext.createOscillator();
          var gainNode = audioContext.createGain();
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          oscillator.frequency.value = 800;
          gainNode.gain.value = 0.3;
          oscillator.start();
          setTimeout(function() { oscillator.stop(); }, 500);
        } catch (e) {}
      }

      if (navigator.vibrate) {
        navigator.vibrate([300, 100, 300]);
      }
    });

    socket.on('order_updated', function() {
      fetchOrders();
    });

    // Poll every 15 seconds as backup
    var interval = setInterval(fetchOrders, 15000);

    return function() {
      socket.off('new_order');
      socket.off('order_updated');
      clearInterval(interval);
    };
  }, [user, soundEnabled]);

  // Update order status
  async function updateStatus(orderId, status, reason) {
    try {
      var body = { status: status };
      if (reason) body.rejectionReason = reason;

      var response = await api.put('/api/orders/' + orderId + '/status', body);

      if (response.data.success) {
        fetchOrders();
        toast.success('Order updated to ' + status);
        setShowRejectModal(false);
        setSelectedOrder(null);
        setRejectReason('');
      }
    } catch (error) {
      toast.error('Failed to update order');
    }
  }

  function handleLogout() {
    localStorage.removeItem('foodietz_token');
    localStorage.removeItem('foodietz_user');
    router.push('/kitchen/login');
  }

  function formatPrice(price) {
    return 'TZS ' + price.toLocaleString();
  }

  function getTimeSince(dateStr) {
    var now = new Date();
    var then = new Date(dateStr);
    var diff = Math.floor((now - then) / 1000 / 60);
    if (diff < 1) return 'Just now';
    if (diff === 1) return '1 min ago';
    return diff + ' min ago';
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Top Bar */}
      <div className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-poppins font-bold text-xl text-dark-text">
            🍳 Kitchen Dashboard
          </h1>
          <p className="text-light-text text-sm">
            {user.restaurant ? user.restaurant.name : ''} • Chef: {user.name}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={function() { setSoundEnabled(!soundEnabled); }}
            className={'p-2 rounded-lg transition-colors ' +
              (soundEnabled ? 'bg-primary-light text-primary' : 'bg-gray-100 text-light-text')}
          >
            {soundEnabled ? <FiVolume2 size={20} /> : <FiVolumeX size={20} />}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-light-text hover:text-danger hover:bg-red-50 transition-colors"
          >
            <FiLogOut size={18} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="px-6 py-4 flex gap-4 overflow-x-auto">
        <div className="flex-shrink-0 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-center min-w-[100px]">
          <p className="text-2xl font-poppins font-bold text-danger">{counts.new}</p>
          <p className="text-xs text-danger font-medium flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> New</p>
        </div>
        <div className="flex-shrink-0 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 text-center min-w-[100px]">
          <p className="text-2xl font-poppins font-bold text-warning">{counts.preparing}</p>
          <p className="text-xs text-warning font-medium flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> Preparing</p>
        </div>
        <div className="flex-shrink-0 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-center min-w-[100px]">
          <p className="text-2xl font-poppins font-bold text-success">{counts.ready}</p>
          <p className="text-xs text-success font-medium flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Ready</p>
        </div>
        <div className="flex-shrink-0 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-center min-w-[100px]">
          <p className="text-2xl font-poppins font-bold text-light-text">{counts.served}</p>
          <p className="text-xs text-light-text font-medium flex items-center gap-1"><FaCheckCircle /> Served</p>
        </div>
      </div>

      {/* Three Column Layout */}
      <div className="px-6 pb-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* NEW ORDERS Column */}
        <div>
          <h2 className="font-poppins font-bold text-lg text-danger mb-4">
            <span className="inline-block w-3 h-3 rounded-full bg-red-500 mr-2"></span>New Orders ({counts.new})
          </h2>
          <div className="space-y-4">
            <AnimatePresence>
              {orders.new.map(function(order) {
                return (
                  <motion.div
                    key={order.id}
                    className="bg-white rounded-2xl p-4 shadow-sm border-l-4 border-danger"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    layout
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-poppins font-bold text-dark-text">#{order.orderNumber}</p>
                        <p className="text-sm text-light-text flex items-center gap-1"><FaMapMarkerAlt /> {order.table?.name || 'N/A'}</p>
                      </div>
                      <span className="text-xs text-light-text flex items-center gap-1">
                        <FiClock size={12} /> {getTimeSince(order.createdAt)}
                      </span>
                    </div>

                    {/* Items */}
                    <div className="space-y-1 mb-3">
                      {(order.orderItems || []).map(function(item) {
                        return (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span className="text-dark-text">
                              {item.menuItem?.name || 'Item'} x{item.quantity}
                            </span>
                            {item.notes && (
                              <span className="text-primary text-xs">({item.notes})</span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Special Note */}
                    {order.specialNote && (
                      <div className="bg-primary-light rounded-lg p-2 mb-3">
                        <p className="text-xs text-primary flex items-center gap-1"><FaStickyNote /> {order.specialNote}</p>
                      </div>
                    )}

                    <div className="flex justify-between items-center mb-3">
                      <span className="font-bold text-dark-text">{formatPrice(order.totalAmount)}</span>
                      <span className="text-xs text-light-text flex items-center gap-1"><FaClock /> ~{order.estimatedTime} min</span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={function() { updateStatus(order.id, 'PREPARING'); }}
                        className="flex-1 bg-warning text-white font-medium py-2 rounded-xl text-sm hover:bg-yellow-600 transition-colors"
                      >
                        Start Preparing
                      </button>
                      <button
                        onClick={function() {
                          setSelectedOrder(order);
                          setShowRejectModal(true);
                        }}
                        className="px-3 py-2 bg-red-50 text-danger rounded-xl text-sm hover:bg-red-100 transition-colors"
                      >
                        <FiX size={18} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {orders.new.length === 0 && (
              <div className="text-center py-8 text-light-text bg-white rounded-2xl">
                <span className="text-4xl">😊</span>
                <p className="mt-2 text-sm">No new orders</p>
              </div>
            )}
          </div>
        </div>

        {/* PREPARING Column */}
        <div>
          <h2 className="font-poppins font-bold text-lg text-warning mb-4">
            🟡 Preparing ({counts.preparing})
          </h2>
          <div className="space-y-4">
            <AnimatePresence>
              {orders.preparing.map(function(order) {
                return (
                  <motion.div
                    key={order.id}
                    className="bg-white rounded-2xl p-4 shadow-sm border-l-4 border-warning"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    layout
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-poppins font-bold text-dark-text">#{order.orderNumber}</p>
                        <p className="text-sm text-light-text flex items-center gap-1"><FaMapMarkerAlt /> {order.table?.name || 'N/A'}</p>
                      </div>
                      <span className="text-xs text-light-text flex items-center gap-1">
                        <FiClock size={12} /> {getTimeSince(order.createdAt)}
                      </span>
                    </div>

                    <div className="space-y-1 mb-3">
                      {(order.orderItems || []).map(function(item) {
                        return (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span className="text-dark-text">{item.menuItem?.name || 'Item'} x{item.quantity}</span>
                          </div>
                        );
                      })}
                    </div>

                    {order.specialNote && (
                      <div className="bg-primary-light rounded-lg p-2 mb-3">
                        <p className="text-xs text-primary flex items-center gap-1"><FaStickyNote /> {order.specialNote}</p>
                      </div>
                    )}

                    <button
                      onClick={function() { updateStatus(order.id, 'READY'); }}
                      className="w-full bg-success text-white font-medium py-2 rounded-xl text-sm hover:bg-green-600 transition-colors"
                    >
                      Mark Ready
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {orders.preparing.length === 0 && (
              <div className="text-center py-8 text-light-text bg-white rounded-2xl">
                <FaUtensils className="text-4xl mx-auto" />
                <p className="mt-2 text-sm">Nothing cooking</p>
              </div>
            )}
          </div>
        </div>

        {/* READY Column */}
        <div>
          <h2 className="font-poppins font-bold text-lg text-success mb-4">
            <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2"></span>Ready ({counts.ready})
          </h2>
          <div className="space-y-4">
            <AnimatePresence>
              {orders.ready.map(function(order) {
                return (
                  <motion.div
                    key={order.id}
                    className="bg-white rounded-2xl p-4 shadow-sm border-l-4 border-success"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    layout
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-poppins font-bold text-dark-text">#{order.orderNumber}</p>
                        <p className="text-sm text-light-text flex items-center gap-1"><FaMapMarkerAlt /> {order.table?.name || 'N/A'}</p>
                      </div>
                      <span className="bg-success/10 text-success text-xs font-medium px-2 py-1 rounded-full">
                        Ready! <FaBell className="inline" />
                      </span>
                    </div>

                    <div className="space-y-1 mb-3">
                      {(order.orderItems || []).map(function(item) {
                        return (
                          <div key={item.id} className="text-sm text-dark-text">
                            {item.menuItem?.name || 'Item'} x{item.quantity}
                          </div>
                        );
                      })}
                    </div>

                    <button
                      onClick={function() { updateStatus(order.id, 'SERVED'); }}
                      className="w-full bg-gray-800 text-white font-medium py-2 rounded-xl text-sm hover:bg-gray-900 transition-colors"
                    >
                      <FaCheck className="inline mr-1" /> Mark Served
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {orders.ready.length === 0 && (
              <div className="text-center py-8 text-light-text bg-white rounded-2xl">
                <FaUtensils className="text-4xl mx-auto" />
                <p className="mt-2 text-sm">No orders ready</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <AnimatePresence>
        {showRejectModal && selectedOrder && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={function() { setShowRejectModal(false); }}
            />
            <motion.div
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <h3 className="font-poppins font-bold text-lg text-dark-text mb-4">
                Reject Order #{selectedOrder.orderNumber}?
              </h3>

              <p className="text-light-text text-sm mb-4">Please select a reason:</p>

              <div className="space-y-2 mb-4">
                {['Item(s) sold out', 'Kitchen too busy', 'Item not available today', 'Other reason'].map(function(reason) {
                  return (
                    <button
                      key={reason}
                      onClick={function() { setRejectReason(reason); }}
                      className={'w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ' +
                        (rejectReason === reason
                          ? 'border-danger bg-red-50 text-danger'
                          : 'border-gray-200 text-dark-text hover:border-danger')}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={function() { setShowRejectModal(false); setRejectReason(''); }}
                  className="flex-1 py-2 bg-gray-100 text-dark-text rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={function() { updateStatus(selectedOrder.id, 'REJECTED', rejectReason); }}
                  disabled={!rejectReason}
                  className="flex-1 py-2 bg-danger text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reject Order
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}