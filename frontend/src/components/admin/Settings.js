'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSave, FiLock } from 'react-icons/fi';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function Settings() {
  var [user, setUser] = useState(null);
  var [currentPassword, setCurrentPassword] = useState('');
  var [newPassword, setNewPassword] = useState('');
  var [confirmPassword, setConfirmPassword] = useState('');

  useEffect(function() {
    var userData = localStorage.getItem('foodietz_user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  function handleChangePassword(e) {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    toast.success('Password change feature coming soon!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  if (!user) return null;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-poppins font-bold text-2xl text-dark-text">⚙️ Settings</h1>
        <p className="text-light-text text-sm mt-1">Manage your account settings</p>
      </div>

      {/* Account Info */}
      <motion.div
        className="bg-white rounded-2xl p-6 shadow-sm mb-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h3 className="font-poppins font-bold text-lg text-dark-text mb-4">
          👤 Account Information
        </h3>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-light-text">Name</label>
            <p className="font-medium text-dark-text mt-1">{user.name}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-light-text">Email</label>
            <p className="font-medium text-dark-text mt-1">{user.email}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-light-text">Role</label>
            <p className="font-medium text-dark-text mt-1">
              {user.role === 'RESTAURANT_ADMIN' ? '🏨 Restaurant Admin' : user.role}
            </p>
          </div>

          {user.restaurant && (
            <div>
              <label className="text-sm font-medium text-light-text">Restaurant</label>
              <p className="font-medium text-dark-text mt-1">{user.restaurant.name}</p>
              <p className="text-xs text-light-text">
                Plan: <span className="text-primary font-medium">{user.restaurant.plan}</span>
              </p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Change Password */}
      <motion.div
        className="bg-white rounded-2xl p-6 shadow-sm mb-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="font-poppins font-bold text-lg text-dark-text mb-4 flex items-center gap-2">
          <FiLock size={20} /> Change Password
        </h3>

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <div>
            <label className="text-sm font-medium text-dark-text">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={function(e) { setCurrentPassword(e.target.value); }}
              placeholder="Enter current password"
              className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                         focus:border-primary focus:outline-none text-dark-text"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-dark-text">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={function(e) { setNewPassword(e.target.value); }}
              placeholder="Enter new password"
              className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                         focus:border-primary focus:outline-none text-dark-text"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-dark-text">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={function(e) { setConfirmPassword(e.target.value); }}
              placeholder="Confirm new password"
              className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                         focus:border-primary focus:outline-none text-dark-text"
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 gradient-orange text-white rounded-xl font-medium
                       shadow-lg shadow-primary/30"
          >
            <FiSave size={18} />
            Update Password
          </button>
        </form>
      </motion.div>

      {/* App Info */}
      <motion.div
        className="bg-white rounded-2xl p-6 shadow-sm"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="font-poppins font-bold text-lg text-dark-text mb-4">
          ℹ️ About Foodie TZ
        </h3>

        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-light-text text-sm">Version</span>
            <span className="font-medium text-dark-text text-sm">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-light-text text-sm">Platform</span>
            <span className="font-medium text-dark-text text-sm">Foodie TZ 🇹🇿</span>
          </div>
          <div className="flex justify-between">
            <span className="text-light-text text-sm">Support</span>
            <span className="font-medium text-primary text-sm">support@foodietz.co.tz</span>
          </div>
          <div className="flex justify-between">
            <span className="text-light-text text-sm">WhatsApp</span>
            <span className="font-medium text-primary text-sm">+255 XXX XXX XXX</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}