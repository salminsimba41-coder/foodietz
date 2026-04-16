'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import api from '../../lib/api';
import toast from 'react-hot-toast';

// Animated background shapes
function BackgroundAnimation() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.div
        className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1], x: [0, 50, 0], y: [0, -30, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 right-1/4 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl"
        animate={{ scale: [1, 1.3, 1], x: [0, -40, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/2 left-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl"
        animate={{ y: [0, -50, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

// Role selector card
function RoleCard({ emoji, label, isActive, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      className={
        'relative overflow-hidden rounded-xl p-3 transition-all duration-300 text-center ' +
        (isActive 
          ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30 ring-2 ring-orange-400 ring-offset-2 ring-offset-gray-900' 
          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10')
      }
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      <div className="text-2xl mb-1">{emoji}</div>
      <div className="text-xs font-medium">{label}</div>
    </motion.button>
  );
}

// Main component wrapped in Suspense
export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="w-10 h-10 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
      </div>
    }>
      <UnifiedLogin />
    </Suspense>
  );
}

function UnifiedLogin() {
  var router = useRouter();
  var searchParams = useSearchParams();
  
  var roles = {
    kitchen: {
      emoji: '👨‍🍳',
      label: 'Kitchen',
      title: 'Kitchen Staff',
      apiEndpoint: '/api/auth/chef/login',
      redirect: '/kitchen/dashboard'
    },
    admin: {
      emoji: '🏪',
      label: 'Admin',
      title: 'Restaurant Admin',
      apiEndpoint: '/api/auth/admin/login',
      redirect: '/admin/dashboard'
    },
    superadmin: {
      emoji: '👑',
      label: 'Super',
      title: 'Super Admin',
      apiEndpoint: '/api/auth/super-admin/login',
      redirect: '/super-admin/dashboard'
    }
  };

  var [activeRole, setActiveRole] = useState('kitchen');
  var [email, setEmail] = useState('');
  var [password, setPassword] = useState('');
  var [showPassword, setShowPassword] = useState(false);
  var [isLoading, setIsLoading] = useState(false);
  var [focusedInput, setFocusedInput] = useState(null);

  useEffect(function() {
    var roleFromUrl = searchParams.get('role');
    if (roleFromUrl && roles[roleFromUrl]) {
      setActiveRole(roleFromUrl);
    }
  }, [searchParams]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    setIsLoading(true);
    var currentRole = roles[activeRole];

    // Debug logging
    console.log('🔍 Login Debug:');
    console.log('  Role:', activeRole);
    console.log('  Endpoint:', currentRole.apiEndpoint);
    console.log('  Email:', email);
    console.log('  Password length:', password.length);

    try {
      var response = await api.post(currentRole.apiEndpoint, { email: email, password: password });
      console.log('✅ Login response:', response.data);
      if (response.data.success) {
        localStorage.setItem('foodietz_token', response.data.token);
        localStorage.setItem('foodietz_user', JSON.stringify(response.data.data));
        toast.success('Welcome back, ' + currentRole.title + '!');
        router.push(currentRole.redirect);
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      console.error('  Status:', error.response?.status);
      console.error('  Response data:', error.response?.data);
      toast.error(error.response?.data?.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  }

  var currentRole = roles[activeRole];

  return (
    <div className="min-h-screen bg-gray-900 relative flex items-center justify-center p-4">
      <BackgroundAnimation />
      
      <motion.div 
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Glass Card */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl shadow-2xl shadow-black/50 overflow-hidden">
          {/* Header Section */}
          <div className="p-8 pb-0">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30"
            >
              <span className="text-3xl">🍽️</span>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center mb-8"
            >
              <h1 className="font-poppins font-bold text-2xl text-white mb-2">
                Welcome Back
              </h1>
              <p className="text-gray-400 text-sm">
                Sign in to your account
              </p>
            </motion.div>
          </div>

          {/* Role Selection */}
          <div className="px-8 mb-6">
            <p className="text-gray-500 text-xs font-medium mb-3 uppercase tracking-wider">Select Your Role</p>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(roles).map(function([key, role]) {
                return (
                  <RoleCard
                    key={key}
                    emoji={role.emoji}
                    label={role.label}
                    isActive={activeRole === key}
                    onClick={function() { setActiveRole(key); }}
                  />
                );
              })}
            </div>
          </div>

          {/* Form Section */}
          <div className="p-8 pt-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeRole}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email Input */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email Address
                    </label>
                    <div className="relative group">
                      <FiMail 
                        className={
                          'absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ' +
                          (focusedInput === 'email' ? 'text-orange-400' : 'text-gray-500')
                        } 
                        size={20} 
                      />
                      <input
                        type="email"
                        value={email}
                        onChange={function(e) { setEmail(e.target.value); }}
                        onFocus={function() { setFocusedInput('email'); }}
                        onBlur={function() { setFocusedInput(null); }}
                        placeholder="name@restaurant.com"
                        className={
                          'w-full pl-12 pr-4 py-4 rounded-xl bg-white/5 border-2 border-white/10 ' +
                          'text-white placeholder-gray-500 ' +
                          'focus:border-orange-500 focus:bg-white/10 focus:outline-none ' +
                          'transition-all duration-300'
                        }
                        required
                      />
                    </div>
                  </motion.div>

                  {/* Password Input */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Password
                    </label>
                    <div className="relative group">
                      <FiLock 
                        className={
                          'absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ' +
                          (focusedInput === 'password' ? 'text-orange-400' : 'text-gray-500')
                        } 
                        size={20} 
                      />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={function(e) { setPassword(e.target.value); }}
                        onFocus={function() { setFocusedInput('password'); }}
                        onBlur={function() { setFocusedInput(null); }}
                        placeholder="Enter your password"
                        className={
                          'w-full pl-12 pr-12 py-4 rounded-xl bg-white/5 border-2 border-white/10 ' +
                          'text-white placeholder-gray-500 ' +
                          'focus:border-orange-500 focus:bg-white/10 focus:outline-none ' +
                          'transition-all duration-300'
                        }
                        required
                      />
                      <button
                        type="button"
                        onClick={function() { setShowPassword(!showPassword); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                      </button>
                    </div>
                  </motion.div>

                  {/* Forgot Password Link */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="text-sm text-orange-400 hover:text-orange-300 transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    className={
                      'w-full py-4 rounded-xl font-poppins font-bold text-white ' +
                      'bg-gradient-to-r from-orange-500 to-orange-600 ' +
                      'shadow-lg shadow-orange-500/30 ' +
                      'hover:shadow-xl hover:shadow-orange-500/40 ' +
                      'hover:from-orange-400 hover:to-orange-500 ' +
                      'disabled:opacity-50 disabled:cursor-not-allowed ' +
                      'transition-all duration-300 flex items-center justify-center gap-2'
                    }
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <FiArrowRight size={20} />
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <motion.p 
          className="text-center text-gray-500 text-sm mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Need help?{' '}
          <a href="mailto:support@foodietz.co.tz" className="text-orange-400 hover:text-orange-300 transition-colors font-medium">
            Contact Support
          </a>
        </motion.p>
      </motion.div>
    </div>
  );
}
