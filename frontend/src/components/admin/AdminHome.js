'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiDollarSign, FiShoppingBag, FiUsers, FiStar, FiAlertTriangle } from 'react-icons/fi';
import api from '../../lib/api';

export default function AdminHome() {
  var [stats, setStats] = useState(null);
  var [loading, setLoading] = useState(true);

  useEffect(function() {
    api.get('/api/analytics/dashboard')
      .then(function(response) {
        if (response.data.success) {
          setStats(response.data.data);
        }
      })
      .catch(function(error) {
        console.error('Fetch stats error:', error);
      })
      .finally(function() {
        setLoading(false);
      });
  }, []);

  function formatPrice(price) {
    return 'TZS ' + (price || 0).toLocaleString();
  }

  function getGreeting() {
    var hour = new Date().getHours();
    if (hour < 12) return 'Good Morning 👋';
    if (hour < 17) return 'Good Afternoon 👋';
    return 'Good Evening 👋';
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 skeleton w-1/3 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(function(i) {
            return <div key={i} className="h-32 skeleton rounded-2xl" />;
          })}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-64 skeleton rounded-2xl" />
          <div className="h-64 skeleton rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h1 className="font-poppins font-bold text-2xl text-dark-text">{getGreeting()}</h1>
        <p className="text-light-text text-sm mt-1">Here is your restaurant overview for today</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-primary-light rounded-xl flex items-center justify-center">
              <FiDollarSign className="text-primary" size={24} />
            </div>
          </div>
          <p className="text-light-text text-sm">Today's Revenue</p>
          <p className="font-poppins font-bold text-2xl text-dark-text mt-1">
            {stats ? formatPrice(stats.today.revenue) : 'TZS 0'}
          </p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
              <FiShoppingBag className="text-blue-500" size={24} />
            </div>
          </div>
          <p className="text-light-text text-sm">Today's Orders</p>
          <p className="font-poppins font-bold text-2xl text-dark-text mt-1">
            {stats ? stats.today.orders : 0}
          </p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
              <FiUsers className="text-success" size={24} />
            </div>
          </div>
          <p className="text-light-text text-sm">Today's Customers</p>
          <p className="font-poppins font-bold text-2xl text-dark-text mt-1">
            {stats ? stats.today.customers : 0}
          </p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center">
              <FiStar className="text-warning" size={24} />
            </div>
          </div>
          <p className="text-light-text text-sm">Rating</p>
          <p className="font-poppins font-bold text-2xl text-dark-text mt-1">
            {stats ? stats.rating.average.toFixed(1) : '0'} ⭐
          </p>
          <p className="text-light-text text-xs">{stats ? stats.rating.total : 0} reviews</p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
              <span className="text-2xl">👨‍🍳</span>
            </div>
          </div>
          <p className="text-light-text text-sm">Staff Members</p>
          <p className="font-poppins font-bold text-2xl text-dark-text mt-1">
            {stats ? stats.totalChefs || 0 : 0}
          </p>
          <p className="text-light-text text-xs">Active chefs</p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🍽️</span>
            </div>
          </div>
          <p className="text-light-text text-sm">Menu Items</p>
          <p className="font-poppins font-bold text-2xl text-dark-text mt-1">
            {stats ? stats.totalMenuItems || 0 : 0}
          </p>
          <p className="text-light-text text-xs">Total dishes</p>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Popular Items */}
        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="font-poppins font-bold text-lg text-dark-text mb-4">
            🔥 Popular Items Today
          </h3>
          {stats && stats.popularItems.length > 0 ? (
            <div className="space-y-3">
              {stats.popularItems.map(function(item, index) {
                return (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="font-poppins font-bold text-primary w-6">{index + 1}.</span>
                      <span className="text-dark-text font-medium text-sm">{item.name}</span>
                    </div>
                    <span className="text-light-text text-sm">{item.totalSold} sold</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-light-text text-sm text-center py-4">No orders yet today</p>
          )}
        </motion.div>

        {/* Alerts */}
        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="font-poppins font-bold text-lg text-dark-text mb-4">
            ⚠️ Alerts & Notifications
          </h3>
          {stats && stats.alerts.lowStock.length > 0 ? (
            <div className="space-y-3">
              {stats.alerts.lowStock.map(function(item) {
                return (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-red-50 rounded-xl">
                    <FiAlertTriangle className="text-danger flex-shrink-0" size={18} />
                    <div>
                      <p className="text-dark-text font-medium text-sm">{item.name}</p>
                      <p className="text-danger text-xs">Only {item.stock} left</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-4">
              <span className="text-4xl">✅</span>
              <p className="text-light-text text-sm mt-2">No alerts - everything is good!</p>
            </div>
          )}

          {/* Active Tables */}
          {stats && stats.activeTables.length > 0 && (
            <div className="mt-6">
              <h4 className="font-poppins font-semibold text-dark-text text-sm mb-3">
                🪑 Active Tables Right Now
              </h4>
              <div className="flex flex-wrap gap-2">
                {stats.activeTables.map(function(t, i) {
                  return (
                    <span key={i} className="px-3 py-1 bg-primary-light text-primary text-xs font-medium rounded-full">
                      {t.table} - {t.status}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Quick Actions Bar */}
      <motion.div
        className="bg-gradient-to-r from-primary/10 to-orange-500/10 rounded-2xl p-4 border border-primary/20"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-poppins font-semibold text-dark-text mr-2">⚡ Quick Actions:</span>
          <a href="/admin/menu" className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm text-sm font-medium text-dark-text hover:bg-primary hover:text-white transition-all">
            🍽️ Manage Menu
          </a>
          <a href="/admin/staff" className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm text-sm font-medium text-dark-text hover:bg-primary hover:text-white transition-all">
            👨‍🍳 Manage Staff
          </a>
          <a href="/admin/tables" className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm text-sm font-medium text-dark-text hover:bg-primary hover:text-white transition-all">
            🪑 Table Orders
          </a>
          <a href="/admin/orders" className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm text-sm font-medium text-dark-text hover:bg-primary hover:text-white transition-all">
            📋 View Orders
          </a>
        </div>
      </motion.div>

      {/* Revenue & Performance Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue */}
        <motion.div
          className="bg-white rounded-2xl p-6 shadow-sm lg:col-span-2"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-poppins font-bold text-lg text-dark-text">
              💰 Revenue Overview
            </h3>
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
              {stats && stats.today.revenue > stats?.yesterday?.revenue ? '📈 Up' : '📊 Stable'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-light-text text-sm">Today's Revenue</p>
              <p className="font-poppins font-bold text-2xl text-primary">
                {stats ? formatPrice(stats.today.revenue) : 'TZS 0'}
              </p>
            </div>
            <div>
              <p className="text-light-text text-sm">Monthly Revenue</p>
              <p className="font-poppins font-bold text-2xl text-dark-text">
                {stats ? formatPrice(stats.monthly.revenue) : 'TZS 0'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Performance Summary */}
        <motion.div
          className="bg-gradient-to-br from-primary to-orange-600 rounded-2xl p-6 shadow-lg text-white"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <h3 className="font-poppins font-bold text-lg mb-4">🎯 Performance</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-white/80 text-sm">Orders Today</span>
              <span className="font-bold">{stats ? stats.today.orders : 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80 text-sm">Avg Order Value</span>
              <span className="font-bold">
                {stats && stats.today.orders > 0 
                  ? formatPrice(stats.today.revenue / stats.today.orders)
                  : 'TZS 0'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80 text-sm">Customer Rating</span>
              <span className="font-bold">{stats ? stats.rating.average.toFixed(1) : '0'} ⭐</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}