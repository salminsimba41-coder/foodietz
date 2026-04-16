'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import api from '../../lib/api';
import toast from 'react-hot-toast';

// Main component wrapped in Suspense
export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #fc8803 0%, #ff6b00 100%)' }}>
        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    }>
      <UnifiedLogin />
    </Suspense>
  );
}

function UnifiedLogin() {
  var router = useRouter();
  var searchParams = useSearchParams();
  
  // Role tabs configuration - FoodieTZ Orange/Terracotta Theme
  var tabs = {
    kitchen: {
      icon: '👨‍🍳',
      label: 'Kitchen Staff',
      color: '#E86100',
      gradient: 'from-primary to-primary-dark',
      bgColor: 'bg-primary-light',
      borderColor: 'border-primary',
      textColor: 'text-primary',
      apiEndpoint: '/api/auth/kitchen/login',
      redirect: '/kitchen/dashboard'
    },
    admin: {
      icon: '🏪',
      label: 'Restaurant Admin',
      color: '#C75200',
      gradient: 'from-orange-600 to-red-700',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-600',
      textColor: 'text-orange-700',
      apiEndpoint: '/api/auth/admin/login',
      redirect: '/admin/dashboard'
    },
    superadmin: {
      icon: '👑',
      label: 'Super Admin',
      color: '#8B4513',
      gradient: 'from-amber-700 to-orange-800',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-700',
      textColor: 'text-amber-800',
      apiEndpoint: '/api/auth/superadmin/login',
      redirect: '/super-admin/dashboard'
    }
  };

  var [activeTab, setActiveTab] = useState('kitchen');
  var [email, setEmail] = useState('');
  var [password, setPassword] = useState('');
  var [showPassword, setShowPassword] = useState(false);
  var [rememberMe, setRememberMe] = useState(false);
  var [isLoading, setIsLoading] = useState(false);

  // Check URL param or localStorage on mount
  useEffect(function() {
    var roleFromUrl = searchParams.get('role');
    var savedRole = localStorage.getItem('lastLoginRole');
    
    if (roleFromUrl && tabs[roleFromUrl]) {
      setActiveTab(roleFromUrl);
    } else if (savedRole && tabs[savedRole]) {
      setActiveTab(savedRole);
    }
  }, [searchParams]);

  // Save role when switching
  function handleTabChange(role) {
    setActiveTab(role);
    localStorage.setItem('lastLoginRole', role);
    // Clear form when switching
    setEmail('');
    setPassword('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    setIsLoading(true);
    var currentTab = tabs[activeTab];

    try {
      var response = await api.post(currentTab.apiEndpoint, {
        email: email,
        password: password
      });

      if (response.data.success) {
        // Store token and user data
        localStorage.setItem('foodietz_token', response.data.token);
        localStorage.setItem('foodietz_user', JSON.stringify(response.data.data));
        
        toast.success('Login successful!');
        
        // Redirect based on role
        router.push(currentTab.redirect);
      }
    } catch (error) {
      var message = error.response?.data?.message || 'Login failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  var currentTab = tabs[activeTab];

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, #fc8803 0%, #ff6b00 100%)' }}>
      <motion.div 
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary-dark shadow-xl shadow-primary/30 mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
          >
            <span className="text-4xl">🍽️</span>
          </motion.div>
          <h1 className="font-poppins font-bold text-3xl text-dark-text">FoodieTZ</h1>
          <p className="text-light-text mt-1">Restaurant Management System</p>
        </div>

        {/* Login Card */}
        <motion.div 
          className="bg-white rounded-3xl overflow-hidden"
          style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)' }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          {/* Role Tabs */}
          <div className="flex border-b border-gray-100">
            {Object.entries(tabs).map(function([key, tab]) {
              var isActive = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={function() { handleTabChange(key); }}
                  className={
                    'flex-1 py-4 px-2 text-center transition-all duration-300 relative ' +
                    (isActive ? tab.bgColor + ' ' + tab.textColor : 'text-light-text hover:text-dark-text hover:bg-gray-50')
                  }
                >
                  <div className="text-2xl mb-1">{tab.icon}</div>
                  <div className="text-xs font-medium">{tab.label}</div>
                  {isActive && (
                    <motion.div 
                      className={'absolute bottom-0 left-0 right-0 h-1 ' + tab.bgColor.replace('bg-', 'bg-')}
                      layoutId="activeTab"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Form Content */}
          <div className="p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {/* Welcome Message */}
                <div className="text-center mb-6">
                  <h2 className="font-poppins font-bold text-2xl text-dark-text">
                    Welcome back {currentTab.icon}
                  </h2>
                  <p className="text-light-text mt-1">
                    Sign in as {currentTab.label}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email Input */}
                  <div>
                    <label className="block text-sm font-medium text-dark-text mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="email"
                        value={email}
                        onChange={function(e) { setEmail(e.target.value); }}
                        placeholder="Enter your email"
                        className={
                          'w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-200 ' +
                          'focus:border-current focus:outline-none focus:ring-4 focus:ring-opacity-20 ' +
                          'transition-all duration-200 ' +
                          currentTab.borderColor.replace('border-', 'focus:ring-')
                        }
                        style={{ focusBorderColor: currentTab.color }}
                        required
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <label className="block text-sm font-medium text-dark-text mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={function(e) { setPassword(e.target.value); }}
                        placeholder="Enter your password"
                        className={
                          'w-full pl-12 pr-12 py-3.5 rounded-xl border-2 border-gray-200 ' +
                          'focus:border-current focus:outline-none focus:ring-4 focus:ring-opacity-20 ' +
                          'transition-all duration-200 ' +
                          currentTab.borderColor.replace('border-', 'focus:ring-')
                        }
                        required
                      />
                      <button
                        type="button"
                        onClick={function() { setShowPassword(!showPassword); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me & Forgot Password */}
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={function(e) { setRememberMe(e.target.checked); }}
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span className="text-sm text-light-text">Remember me</span>
                    </label>
                    <button
                      type="button"
                      className={'text-sm font-medium hover:underline ' + currentTab.textColor}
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
                      'bg-gradient-to-r ' + currentTab.gradient + ' ' +
                      'shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ' +
                      'transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed '
                    }
                    whileTap={{ scale: 0.98 }}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Signing in...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        Sign In
                        <span>→</span>
                      </span>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Footer */}
        <p className="text-center text-light-text text-sm mt-6">
          Need help?{' '}
          <a href="mailto:support@foodietz.co.tz" className="text-primary hover:underline font-medium">
            Contact Support
          </a>
        </p>
      </motion.div>
    </div>
  );
}
