'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiClock } from 'react-icons/fi';
import api from '../../lib/api';
import toast from 'react-hot-toast';

var statusColors = {
  PLACED: 'bg-blue-50 text-blue-600',
  PREPARING: 'bg-yellow-50 text-warning',
  READY: 'bg-green-50 text-success',
  SERVED: 'bg-gray-100 text-dark-text',
  REJECTED: 'bg-red-50 text-danger'
};

var statusIcons = {
  PLACED: '📋',
  PREPARING: '👨‍🍳',
  READY: '🍽️',
  SERVED: '✅',
  REJECTED: '❌'
};

export default function OrderHistory() {
  var [orders, setOrders] = useState([]);
  var [loading, setLoading] = useState(true);
  var [page, setPage] = useState(1);
  var [totalPages, setTotalPages] = useState(1);
  var [filterStatus, setFilterStatus] = useState('');
  var [expandedOrder, setExpandedOrder] = useState(null);

  function fetchOrders() {
    var url = '/api/orders/restaurant?page=' + page + '&limit=15';
    if (filterStatus) {
      url = url + '&status=' + filterStatus;
    }

    api.get(url)
      .then(function(response) {
        if (response.data.success) {
          setOrders(response.data.data);
          setTotalPages(response.data.pagination.pages);
        }
      })
      .catch(function(error) {
        console.error('Fetch orders error:', error);
        toast.error('Failed to load orders');
      })
      .finally(function() {
        setLoading(false);
      });
  }

  useEffect(function() {
    fetchOrders();
  }, [page, filterStatus]);

  function formatPrice(price) {
    return 'TZS ' + (price || 0).toLocaleString();
  }

  function formatDate(dateStr) {
    var date = new Date(dateStr);
    var day = date.getDate().toString().padStart(2, '0');
    var month = (date.getMonth() + 1).toString().padStart(2, '0');
    var year = date.getFullYear();
    var hours = date.getHours().toString().padStart(2, '0');
    var minutes = date.getMinutes().toString().padStart(2, '0');
    return day + '/' + month + '/' + year + ' ' + hours + ':' + minutes;
  }

  function toggleExpand(orderId) {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(orderId);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map(function(i) {
          return <div key={i} className="h-20 skeleton rounded-2xl" />;
        })}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-poppins font-bold text-2xl text-dark-text">📦 Order History</h1>
        <p className="text-light-text text-sm mt-1">View all past orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['', 'PLACED', 'PREPARING', 'READY', 'SERVED', 'REJECTED'].map(function(status) {
          var label = status === '' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase();
          return (
            <button
              key={status}
              onClick={function() { setFilterStatus(status); setPage(1); }}
              className={'px-4 py-2 rounded-full text-sm font-medium transition-all ' +
                (filterStatus === status
                  ? 'bg-primary text-white'
                  : 'bg-white text-dark-text border border-gray-200 hover:border-primary')}
            >
              {status ? statusIcons[status] + ' ' : '🍽️ '}{label}
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {orders.map(function(order) {
          var isExpanded = expandedOrder === order.id;

          return (
            <motion.div
              key={order.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden"
              layout
            >
              {/* Order Header - Clickable */}
              <button
                onClick={function() { toggleExpand(order.id); }}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-poppins font-bold text-dark-text">#{order.orderNumber}</p>
                    <p className="text-light-text text-xs mt-1">
                      <FiClock className="inline mr-1" size={12} />
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-light-text text-sm">
                    📍 {order.table ? order.table.name : 'N/A'}
                  </span>
                  <span className="font-poppins font-bold text-dark-text">
                    {formatPrice(order.totalAmount)}
                  </span>
                  <span className={'px-3 py-1 rounded-full text-xs font-medium ' + (statusColors[order.status] || '')}>
                    {statusIcons[order.status]} {order.status}
                  </span>
                </div>
              </button>

              {/* Expanded Details */}
              {isExpanded && (
                <motion.div
                  className="px-4 pb-4 border-t border-gray-100"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="pt-4">
                    <h4 className="font-poppins font-semibold text-dark-text text-sm mb-3">Order Items:</h4>

                    <div className="space-y-2">
                      {order.items && order.items.map(function(item) {
                        return (
                          <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-primary-light rounded-lg flex items-center justify-center">
                                <span className="text-sm">🍽️</span>
                              </div>
                              <div>
                                <p className="text-dark-text text-sm font-medium">
                                  {item.menuItem ? item.menuItem.name : 'Item'}
                                </p>
                                <p className="text-light-text text-xs">x{item.quantity}</p>
                              </div>
                            </div>
                            <span className="text-dark-text text-sm font-medium">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Special Note */}
                    {order.specialNote && (
                      <div className="mt-3 p-3 bg-primary-light rounded-xl">
                        <p className="text-xs text-light-text">📝 Special Note</p>
                        <p className="text-sm text-dark-text">{order.specialNote}</p>
                      </div>
                    )}

                    {/* Rejection Reason */}
                    {order.status === 'REJECTED' && order.rejectionReason && (
                      <div className="mt-3 p-3 bg-red-50 rounded-xl">
                        <p className="text-xs text-danger">❌ Rejection Reason</p>
                        <p className="text-sm text-dark-text">{order.rejectionReason}</p>
                      </div>
                    )}

                    {/* Total */}
                    <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
                      <span className="font-poppins font-bold text-dark-text">Total</span>
                      <span className="font-poppins font-bold text-primary text-lg">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}

        {orders.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <span className="text-5xl">📦</span>
            <p className="font-poppins font-semibold text-dark-text mt-4">No orders found</p>
            <p className="text-light-text text-sm mt-1">Orders will appear here once customers start ordering</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            onClick={function() { if (page > 1) setPage(page - 1); }}
            disabled={page <= 1}
            className="px-4 py-2 bg-white rounded-xl border border-gray-200 text-sm font-medium
                       disabled:opacity-50 disabled:cursor-not-allowed hover:border-primary transition-colors"
          >
            ← Previous
          </button>

          <span className="text-dark-text font-medium text-sm">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={function() { if (page < totalPages) setPage(page + 1); }}
            disabled={page >= totalPages}
            className="px-4 py-2 bg-white rounded-xl border border-gray-200 text-sm font-medium
                       disabled:opacity-50 disabled:cursor-not-allowed hover:border-primary transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}