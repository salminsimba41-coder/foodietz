'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHome, FiGrid, FiDollarSign, FiBarChart2, FiSettings, FiLogOut, FiPlus, FiX, FiMenu,
         FiEye, FiPause, FiPlay, FiTrash2, FiShield, FiEdit2 } from 'react-icons/fi';
import api from '../../../lib/api';
import toast from 'react-hot-toast';

export default function SuperAdminDashboard() {
  var router = useRouter();
  var [user, setUser] = useState(null);
  var [activePage, setActivePage] = useState('home');
  var [stats, setStats] = useState(null);
  var [analytics, setAnalytics] = useState(null);
  var [restaurants, setRestaurants] = useState([]);
  var [loading, setLoading] = useState(true);
  var [searchQuery, setSearchQuery] = useState('');
  var [filterStatus, setFilterStatus] = useState('all');
  var [filterPlan, setFilterPlan] = useState('all');
  var [showAddForm, setShowAddForm] = useState(false);
  var [showEditForm, setShowEditForm] = useState(false);
  var [editingRestaurant, setEditingRestaurant] = useState(null);
  var [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Form state
  var [formName, setFormName] = useState('');
  var [formType, setFormType] = useState('');
  var [formAddress, setFormAddress] = useState('');
  var [formCity, setFormCity] = useState('');
  var [formPhone, setFormPhone] = useState('');
  var [formPlan, setFormPlan] = useState('TRIAL');
  var [formAdminName, setFormAdminName] = useState('');
  var [formAdminEmail, setFormAdminEmail] = useState('');
  var [formAdminPhone, setFormAdminPhone] = useState('');
  var [formLogo, setFormLogo] = useState(null);
  var [formLogoPreview, setFormLogoPreview] = useState('');
  var [formBanner, setFormBanner] = useState(null);
  var [formBannerPreview, setFormBannerPreview] = useState('');
  var [isUploadingLogo, setIsUploadingLogo] = useState(false);
  var [isUploadingBanner, setIsUploadingBanner] = useState(false);

  useEffect(function() {
    var token = localStorage.getItem('foodietz_token');
    var userData = localStorage.getItem('foodietz_user');

    if (!token || !userData) {
      router.push('/super-admin/login');
      return;
    }

    var parsed = JSON.parse(userData);
    if (parsed.role !== 'SUPER_ADMIN') {
      router.push('/super-admin/login');
      return;
    }

    setUser(parsed);
  }, [router]);

  function fetchData() {
    api.get('/api/super-admin/stats')
      .then(function(response) {
        if (response.data.success) setStats(response.data.data);
      }).catch(function() {});

    api.get('/api/super-admin/analytics')
      .then(function(response) {
        if (response.data.success) setAnalytics(response.data.data);
      }).catch(function() {});

    api.get('/api/super-admin/restaurants')
      .then(function(response) {
        if (response.data.success) setRestaurants(response.data.data);
      }).catch(function() {})
      .finally(function() { setLoading(false); });
  }

  function searchRestaurants(query, status, plan) {
    var params = new URLSearchParams();
    if (query) params.append('query', query);
    if (status && status !== 'all') params.append('status', status);
    if (plan && plan !== 'all') params.append('plan', plan);
    
    api.get('/api/super-admin/restaurants/search?' + params.toString())
      .then(function(response) {
        if (response.data.success) setRestaurants(response.data.data);
      }).catch(function() {
        toast.error('Search failed');
      });
  }

  useEffect(function() {
    if (user) fetchData();
  }, [user]);

  function handleLogoChange(e) {
    var file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }
      setFormLogo(file);
      var reader = new FileReader();
      reader.onloadend = function() {
        setFormLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  function handleBannerChange(e) {
    var file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }
      setFormBanner(file);
      var reader = new FileReader();
      reader.onloadend = function() {
        setFormBannerPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  async function uploadFile(file, folder) {
    try {
      var formData = new FormData();
      formData.append('image', file);

      var response = await api.post('/api/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        return response.data.data.url;
      }
      return null;
    } catch (error) {
      console.error('Upload error:', error);
      return null;
    }
  }

    async function handleAddRestaurant(e) {
    e.preventDefault();

    if (!formName || !formType || !formAddress || !formCity || !formPhone || !formAdminName || !formAdminEmail) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      // Upload logo if selected
      var logoUrl = null;
      if (formLogo) {
        setIsUploadingLogo(true);
        logoUrl = await uploadFile(formLogo);
        setIsUploadingLogo(false);
      }

      // Upload banner if selected
      var bannerUrl = null;
      if (formBanner) {
        setIsUploadingBanner(true);
        bannerUrl = await uploadFile(formBanner);
        setIsUploadingBanner(false);
      }

       var response = await api.post('/api/super-admin/restaurants', {
        name: formName,
        type: formType,
        address: formAddress,
        city: formCity,
        phone: formPhone,
        plan: formPlan,
        logo: logoUrl,
        banner: bannerUrl,
        adminName: formAdminName,
        adminEmail: formAdminEmail,
        adminPhone: formAdminPhone
      });

      if (response.data.success) {
        toast.success('Restaurant created! 🎉');
        fetchData();
        setShowAddForm(false);
        setFormName(''); setFormType(''); setFormAddress(''); setFormCity('');
        setFormPhone(''); setFormPlan('TRIAL'); setFormAdminName('');
        setFormAdminEmail(''); setFormAdminPhone('');
        setFormLogo(null); setFormLogoPreview('');
        setFormBanner(null); setFormBannerPreview('');
      }
    } catch (error) {
      var message = error.response ? error.response.data.message : 'Failed to create';
      toast.error(message);
      setIsUploadingLogo(false);
      setIsUploadingBanner(false);
    }
  }

  async function handleSuspend(id) {
    try {
      await api.put('/api/super-admin/restaurants/' + id + '/suspend');
      toast.success('Restaurant suspended');
      fetchData();
    } catch (error) { toast.error('Failed'); }
  }

  async function handleReactivate(id) {
    try {
      await api.put('/api/super-admin/restaurants/' + id + '/reactivate');
      toast.success('Restaurant reactivated');
      fetchData();
    } catch (error) { toast.error('Failed'); }
  }

  async function handleDelete(id, name) {
    if (!confirm('Delete ' + name + '? This will delete ALL data!')) return;
    try {
      await api.delete('/api/super-admin/restaurants/' + id);
      toast.success('Restaurant deleted');
      fetchData();
    } catch (error) { toast.error('Failed'); }
  }

  function openEditModal(restaurant) {
    setEditingRestaurant(restaurant);
    setFormName(restaurant.name);
    setFormType(restaurant.type || '');
    setFormAddress(restaurant.address || '');
    setFormCity(restaurant.city || '');
    setFormPhone(restaurant.phone || '');
    setFormPlan(restaurant.plan || 'TRIAL');
    setShowEditForm(true);
  }

  function closeEditModal() {
    setShowEditForm(false);
    setEditingRestaurant(null);
    setFormName('');
    setFormType('');
    setFormAddress('');
    setFormCity('');
    setFormPhone('');
    setFormPlan('TRIAL');
  }

  async function handleUpdateRestaurant() {
    if (!editingRestaurant) return;
    
    try {
      var response = await api.put('/api/super-admin/restaurants/' + editingRestaurant.id, {
        name: formName,
        type: formType,
        address: formAddress,
        city: formCity,
        phone: formPhone,
        plan: formPlan
      });

      if (response.data.success) {
        toast.success('Restaurant updated!');
        fetchData();
        closeEditModal();
      }
    } catch (error) {
      var message = error.response?.data?.message || 'Failed to update';
      toast.error(message);
    }
  }

  function handleLogout() {
    localStorage.removeItem('foodietz_token');
    localStorage.removeItem('foodietz_user');
    router.push('/super-admin/login');
  }

  function formatPrice(price) {
    return 'TZS ' + (price || 0).toLocaleString();
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Top Bar */}
      <div className="bg-gray-800 px-6 py-4 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center gap-3">
          <button onClick={function() { setIsMobileMenuOpen(!isMobileMenuOpen); }} className="lg:hidden p-2 hover:bg-gray-700 rounded-lg">
            <FiMenu size={20} />
          </button>
          <FiShield className="text-primary" size={24} />
          <div>
            <h1 className="font-poppins font-bold text-lg">Foodie TZ</h1>
            <p className="text-gray-400 text-xs">Super Admin Panel</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-gray-400 text-sm hidden sm:block">👑 {user.name}</span>
          <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 bg-gray-700 rounded-lg hover:bg-red-900 transition-colors text-sm">
            <FiLogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className={'w-64 bg-gray-800 min-h-screen p-4 flex-shrink-0 ' +
          (isMobileMenuOpen ? 'block fixed z-50 top-0 left-0 h-full' : 'hidden lg:block')}>
          <nav className="space-y-1 mt-4">
            {[
              { key: 'home', label: 'Dashboard', icon: FiHome },
              { key: 'restaurants', label: 'Restaurants', icon: FiGrid }
            ].map(function(item) {
              var Icon = item.icon;
              return (
                <button key={item.key}
                  onClick={function() { setActivePage(item.key); setIsMobileMenuOpen(false); }}
                  className={'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ' +
                    (activePage === item.key ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-700')}>
                  <Icon size={18} /> {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Dashboard Home */}
          {activePage === 'home' && (
            <div className="space-y-6">
              <h2 className="font-poppins font-bold text-2xl">👑 Platform Overview</h2>

              {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                    <p className="text-gray-400 text-sm">Total Restaurants</p>
                    <p className="font-poppins font-bold text-3xl text-white mt-2">{stats.restaurants.total}</p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-success text-xs">🟢 {stats.restaurants.active} active</span>
                      <span className="text-danger text-xs">🔴 {stats.restaurants.inactive} inactive</span>
                    </div>
                  </div>

                  <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                    <p className="text-gray-400 text-sm">Today's Orders</p>
                    <p className="font-poppins font-bold text-3xl text-white mt-2">{stats.orders.today}</p>
                    <p className="text-gray-500 text-xs mt-2">Total: {stats.orders.total}</p>
                  </div>

                  <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                    <p className="text-gray-400 text-sm">Today's Revenue</p>
                    <p className="font-poppins font-bold text-2xl text-primary mt-2">{formatPrice(stats.revenue.today)}</p>
                  </div>

                  <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                    <p className="text-gray-400 text-sm">Today's Customers</p>
                    <p className="font-poppins font-bold text-3xl text-white mt-2">{stats.customersToday}</p>
                  </div>
                </div>
              )}

              {/* Analytics Section */}
              {analytics && (
                <div className="space-y-6 mt-8">
                  <h3 className="font-poppins font-bold text-xl text-white">📊 Platform Analytics</h3>
                  
                  {/* Restaurant Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 rounded-2xl p-5 border border-blue-500/30">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                          <span className="text-xl">🏪</span>
                        </div>
                        <p className="text-gray-400 text-sm">Total Restaurants</p>
                      </div>
                      <p className="font-poppins font-bold text-3xl text-white">{analytics.restaurants.total}</p>
                      <div className="flex gap-2 mt-2 text-xs">
                        <span className="text-green-400">{analytics.restaurants.active} Active</span>
                        <span className="text-gray-500">|</span>
                        <span className="text-red-400">{analytics.restaurants.inactive} Inactive</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 rounded-2xl p-5 border border-green-500/30">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                          <span className="text-xl">👥</span>
                        </div>
                        <p className="text-gray-400 text-sm">Total Users</p>
                      </div>
                      <p className="font-poppins font-bold text-3xl text-white">{analytics.users.totalUsers}</p>
                      <div className="flex gap-2 mt-2 text-xs">
                        <span className="text-blue-400">{analytics.users.totalAdmins} Admins</span>
                        <span className="text-gray-500">|</span>
                        <span className="text-orange-400">{analytics.users.totalChefs} Chefs</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-orange-600/20 to-orange-800/20 rounded-2xl p-5 border border-orange-500/30">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
                          <span className="text-xl">📦</span>
                        </div>
                        <p className="text-gray-400 text-sm">Total Orders</p>
                      </div>
                      <p className="font-poppins font-bold text-3xl text-white">{analytics.orders.total}</p>
                      <div className="flex gap-2 mt-2 text-xs">
                        <span className="text-primary">{analytics.orders.today} Today</span>
                        <span className="text-gray-500">|</span>
                        <span className="text-blue-400">{analytics.orders.thisWeek} This Week</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 rounded-2xl p-5 border border-purple-500/30">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                          <span className="text-xl">💰</span>
                        </div>
                        <p className="text-gray-400 text-sm">Total Revenue</p>
                      </div>
                      <p className="font-poppins font-bold text-2xl text-white">{formatPrice(analytics.revenue.total)}</p>
                      <div className="flex gap-2 mt-2 text-xs">
                        <span className="text-green-400">{formatPrice(analytics.revenue.today)} Today</span>
                      </div>
                    </div>
                  </div>

                  {/* Plan Distribution & New Signups */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                      <h4 className="font-poppins font-bold text-lg text-white mb-4">📈 Plan Distribution</h4>
                      <div className="space-y-3">
                        {analytics.restaurants.planDistribution && analytics.restaurants.planDistribution.map(function(plan) {
                          return (
                            <div key={plan.plan} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className={
                                  'px-2 py-1 rounded-lg text-xs font-medium ' +
                                  (plan.plan === 'premium' ? 'bg-purple-500/20 text-purple-400' :
                                   plan.plan === 'basic' ? 'bg-blue-500/20 text-blue-400' :
                                   'bg-gray-500/20 text-gray-400')
                                }>
                                  {plan.plan.toUpperCase()}
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-primary rounded-full"
                                    style={{width: (plan.count / analytics.restaurants.total * 100) + '%'}}
                                  />
                                </div>
                                <span className="text-white font-medium w-8">{plan.count}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                      <h4 className="font-poppins font-bold text-lg text-white mb-4">🆕 New Signups</h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                              <span className="text-lg">📅</span>
                            </div>
                            <div>
                              <p className="text-white font-medium">This Week</p>
                              <p className="text-gray-400 text-sm">{analytics.restaurants.newThisWeek} new restaurants</p>
                            </div>
                          </div>
                          <span className="text-2xl font-bold text-green-400">+{analytics.restaurants.newThisWeek}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                              <span className="text-lg">📆</span>
                            </div>
                            <div>
                              <p className="text-white font-medium">This Month</p>
                              <p className="text-gray-400 text-sm">{analytics.restaurants.newThisMonth} new restaurants</p>
                            </div>
                          </div>
                          <span className="text-2xl font-bold text-blue-400">+{analytics.restaurants.newThisMonth}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Restaurants Page */}
          {activePage === 'restaurants' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="font-poppins font-bold text-2xl">🏨 All Restaurants</h2>
                <button onClick={function() { setShowAddForm(true); }}
                  className="flex items-center gap-2 px-4 py-2 gradient-orange text-white rounded-xl font-medium shadow-lg shadow-primary/30">
                  <FiPlus size={18} /> Add Restaurant
                </button>
              </div>

              {/* Search & Filter Bar */}
              <div className="bg-gray-800 rounded-2xl p-4 border border-gray-700">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Search Input */}
                  <div className="flex-1">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search by name, email, phone..."
                        value={searchQuery}
                        onChange={function(e) { setSearchQuery(e.target.value); }}
                        onKeyPress={function(e) { if (e.key === 'Enter') searchRestaurants(); }}
                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      />
                      <button
                        onClick={function() { searchRestaurants(searchQuery, filterStatus, filterPlan); }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/80 transition-colors"
                      >
                        🔍 Search
                      </button>
                    </div>
                  </div>

                  {/* Status Filter */}
                  <select
                    value={filterStatus}
                    onChange={function(e) { 
                      var newStatus = e.target.value;
                      setFilterStatus(newStatus); 
                      searchRestaurants(searchQuery, newStatus, filterPlan);
                    }}
                    className="px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-primary transition-all"
                  >
                    <option value="all">All Status</option>
                    <option value="active">🟢 Active</option>
                    <option value="inactive">🔴 Inactive</option>
                  </select>

                  {/* Plan Filter */}
                  <select
                    value={filterPlan}
                    onChange={function(e) { 
                      var newPlan = e.target.value;
                      setFilterPlan(newPlan);
                      searchRestaurants(searchQuery, filterStatus, newPlan);
                    }}
                    className="px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-primary transition-all"
                  >
                    <option value="all">All Plans</option>
                    <option value="trial">Trial</option>
                    <option value="basic">Basic</option>
                    <option value="premium">Premium</option>
                  </select>

                  {/* Clear Filters */}
                  <button
                    onClick={function() {
                      setSearchQuery('');
                      setFilterStatus('all');
                      setFilterPlan('all');
                      api.get('/api/super-admin/restaurants')
                        .then(function(response) {
                          if (response.data.success) setRestaurants(response.data.data);
                        });
                    }}
                    className="px-4 py-3 bg-gray-700 text-white rounded-xl font-medium hover:bg-gray-600 transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {restaurants.map(function(r) {
                  return (
                    <motion.div key={r.id} className="bg-gray-800 rounded-2xl p-6 border border-gray-700" layout>
                      <div className="flex flex-col lg:flex-row justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="font-poppins font-bold text-lg text-white">{r.name}</h3>
                            <span className={'px-2 py-0.5 rounded-full text-xs font-medium ' +
                              (r.isActive ? 'bg-green-900 text-success' : 'bg-red-900 text-danger')}>
                              {r.isActive ? '🟢 Active' : '🔴 Inactive'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-primary">
                              {r.plan}
                            </span>
                          </div>
                          <p className="text-gray-400 text-sm mt-1">📍 {r.city} • {r.type}</p>
                          {r.admins && r.admins[0] && (
                            <p className="text-gray-500 text-xs mt-1">👤 {r.admins[0].name} • {r.admins[0].email}</p>
                          )}
                          <div className="flex gap-4 mt-3">
                            <span className="text-gray-400 text-xs">📦 {r._count.orders} orders</span>
                            <span className="text-gray-400 text-xs">🪑 {r._count.tables} tables</span>
                            <span className="text-gray-400 text-xs">🍽️ {r._count.menuItems} items</span>
                            <span className="text-gray-400 text-xs">👨‍🍳 {r._count.chefs} chefs</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {r.isActive ? (
                            <button onClick={function() { handleSuspend(r.id); }}
                              className="flex items-center gap-1 px-3 py-2 bg-yellow-900 text-warning rounded-lg text-sm hover:bg-yellow-800">
                              <FiPause size={14} /> Suspend
                            </button>
                          ) : (
                            <button onClick={function() { handleReactivate(r.id); }}
                              className="flex items-center gap-1 px-3 py-2 bg-green-900 text-success rounded-lg text-sm hover:bg-green-800">
                              <FiPlay size={14} /> Reactivate
                            </button>
                          )}
                          <button onClick={function() { openEditModal(r); }}
                            className="flex items-center gap-1 px-3 py-2 bg-blue-900 text-blue-400 rounded-lg text-sm hover:bg-blue-800">
                            <FiEdit2 size={14} /> Edit
                          </button>
                          <button onClick={function() { handleDelete(r.id, r.name); }}
                            className="flex items-center gap-1 px-3 py-2 bg-red-900 text-danger rounded-lg text-sm hover:bg-red-800">
                            <FiTrash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Restaurant Modal */}
      <AnimatePresence>
        {showAddForm && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/70 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={function() { setShowAddForm(false); }}
            />
            <motion.div
              className="fixed top-0 right-0 h-full w-full max-w-lg bg-gray-800 z-50 overflow-y-auto"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-poppins font-bold text-xl text-white">➕ Add Restaurant</h2>
                  <button
                    onClick={function() { setShowAddForm(false); }}
                    className="p-2 hover:bg-gray-700 rounded-lg text-gray-400"
                  >
                    <FiX size={20} />
                  </button>
                </div>

                <form onSubmit={handleAddRestaurant} className="space-y-4">

                  <p className="text-primary font-medium text-sm">Restaurant Branding</p>

                  {/* Logo Upload */}
                  <div>
                    <label className="text-sm font-medium text-gray-300">Restaurant Logo</label>
                    <div className="mt-2">
                      {formLogoPreview ? (
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-gray-700">
                          <img src={formLogoPreview} alt="Logo" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={function() { setFormLogo(null); setFormLogoPreview(''); }}
                            className="absolute top-1 right-1 w-6 h-6 bg-danger text-white rounded-full flex items-center justify-center text-xs"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-24 h-24 bg-gray-700 rounded-xl border-2 border-dashed border-gray-500 cursor-pointer hover:border-primary transition-all">
                          <span className="text-2xl">🖼️</span>
                          <span className="text-xs text-gray-400 mt-1">Logo</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleLogoChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Banner Upload */}
                  <div>
                    <label className="text-sm font-medium text-gray-300">Restaurant Banner</label>
                    <div className="mt-2">
                      {formBannerPreview ? (
                        <div className="relative w-full h-32 rounded-xl overflow-hidden bg-gray-700">
                          <img src={formBannerPreview} alt="Banner" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={function() { setFormBanner(null); setFormBannerPreview(''); }}
                            className="absolute top-2 right-2 w-6 h-6 bg-danger text-white rounded-full flex items-center justify-center text-xs"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-full h-32 bg-gray-700 rounded-xl border-2 border-dashed border-gray-500 cursor-pointer hover:border-primary transition-all">
                          <span className="text-3xl">🏞️</span>
                          <span className="text-sm text-gray-400 mt-1">Click to upload banner</span>
                          <span className="text-xs text-gray-500">Recommended: 1200 x 400px</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleBannerChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <p className="text-primary font-medium text-sm mt-4">Restaurant Information</p>

                  <input
                    type="text"
                    value={formName}
                    onChange={function(e) { setFormName(e.target.value); }}
                    placeholder="Restaurant Name *"
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  />

                  <input
                    type="text"
                    value={formType}
                    onChange={function(e) { setFormType(e.target.value); }}
                    placeholder="Type (e.g African Cuisine) *"
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  />

                  <input
                    type="text"
                    value={formAddress}
                    onChange={function(e) { setFormAddress(e.target.value); }}
                    placeholder="Address *"
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  />

                  <input
                    type="text"
                    value={formCity}
                    onChange={function(e) { setFormCity(e.target.value); }}
                    placeholder="City *"
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  />

                  <input
                    type="text"
                    value={formPhone}
                    onChange={function(e) { setFormPhone(e.target.value); }}
                    placeholder="Phone *"
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  />

                  <select
                    value={formPlan}
                    onChange={function(e) { setFormPlan(e.target.value); }}
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white"
                  >
                    <option value="TRIAL">🎁 Free Trial (14 days)</option>
                    <option value="STARTER">🟡 Starter Plan</option>
                    <option value="PREMIUM">🏆 Premium Plan</option>
                  </select>

                  <p className="text-primary font-medium text-sm mt-4">Admin Account</p>

                  <input
                    type="text"
                    value={formAdminName}
                    onChange={function(e) { setFormAdminName(e.target.value); }}
                    placeholder="Admin Full Name *"
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  />

                  <input
                    type="email"
                    value={formAdminEmail}
                    onChange={function(e) { setFormAdminEmail(e.target.value); }}
                    placeholder="Admin Email *"
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  />

                  <input
                    type="text"
                    value={formAdminPhone}
                    onChange={function(e) { setFormAdminPhone(e.target.value); }}
                    placeholder="Admin Phone"
                    className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  />

                  <p className="text-gray-500 text-xs">
                    ✅ Login credentials will be sent to admin email automatically
                  </p>

                  <button
                    type="submit"
                    disabled={isUploadingLogo || isUploadingBanner}
                    className="w-full gradient-orange text-white font-poppins font-bold py-3 rounded-xl shadow-lg shadow-primary/30 mt-4 disabled:opacity-70"
                  >
                    {isUploadingLogo || isUploadingBanner ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Uploading images...
                      </span>
                    ) : (
                      'Create Restaurant ✅'
                    )}
                  </button>

                </form>
              </div>
            </motion.div>
          </>
        )}

        {/* Edit Restaurant Modal */}
        {showEditForm && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/70 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeEditModal}
            />
            <motion.div
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-gray-800 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-poppins font-bold text-xl text-white">Edit Restaurant</h2>
                <button onClick={closeEditModal} className="p-2 text-gray-400 hover:text-white">
                  <FiX size={20} />
                </button>
              </div>

              <form onSubmit={function(e) { e.preventDefault(); handleUpdateRestaurant(); }} className="space-y-4">
                <input
                  type="text"
                  value={formName}
                  onChange={function(e) { setFormName(e.target.value); }}
                  placeholder="Restaurant Name *"
                  className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                  required
                />

                <input
                  type="text"
                  value={formType}
                  onChange={function(e) { setFormType(e.target.value); }}
                  placeholder="Restaurant Type (e.g., Cafe, Fine Dining)"
                  className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                />

                <input
                  type="text"
                  value={formAddress}
                  onChange={function(e) { setFormAddress(e.target.value); }}
                  placeholder="Address"
                  className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                />

                <input
                  type="text"
                  value={formCity}
                  onChange={function(e) { setFormCity(e.target.value); }}
                  placeholder="City"
                  className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                />

                <input
                  type="text"
                  value={formPhone}
                  onChange={function(e) { setFormPhone(e.target.value); }}
                  placeholder="Phone Number"
                  className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white placeholder:text-gray-500"
                />

                <select
                  value={formPlan}
                  onChange={function(e) { setFormPlan(e.target.value); }}
                  className="w-full px-4 py-3 bg-gray-700 rounded-xl border border-gray-600 focus:border-primary focus:outline-none text-white"
                >
                  <option value="TRIAL">🎯 Trial Plan</option>
                  <option value="BASIC">⭐ Basic Plan</option>
                  <option value="PREMIUM">🏆 Premium Plan</option>
                </select>

                <button
                  type="submit"
                  className="w-full gradient-orange text-white font-poppins font-bold py-3 rounded-xl shadow-lg shadow-primary/30 mt-4"
                >
                  Update Restaurant ✏️
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}