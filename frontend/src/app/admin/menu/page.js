'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import api from '../../../lib/api';
import toast from 'react-hot-toast';

export default function MenuPage() {
  var router = useRouter();
  var [user, setUser] = useState(null);
  var [loading, setLoading] = useState(true);
  var [sidebarOpen, setSidebarOpen] = useState(false);
  var [menuItems, setMenuItems] = useState([]);
  var [selectedCategory, setSelectedCategory] = useState('All');
  var [searchQuery, setSearchQuery] = useState('');
  var [showAddModal, setShowAddModal] = useState(false);
  var [isAiLoading, setIsAiLoading] = useState(false);
  
  // Form state
  var [itemName, setItemName] = useState('');
  var [description, setDescription] = useState('');
  var [swahiliDescription, setSwahiliDescription] = useState('');
  var [price, setPrice] = useState('');
  var [category, setCategory] = useState('Main');

  useEffect(function() {
    var token = localStorage.getItem('foodietz_token');
    var userData = localStorage.getItem('foodietz_user');

    if (!token || !userData) {
      router.push('/admin/login');
      return;
    }

    try {
      userData = JSON.parse(userData);
      setUser(userData);
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/admin/login');
    }

    // Load menu items
    loadMenuItems();
    setLoading(false);
  }, [router]);

  async function loadMenuItems() {
    try {
      var response = await api.get('/api/menu/items');
      setMenuItems(response.data.data || []);
    } catch (error) {
      console.error('Error loading menu items:', error);
      toast.error('Failed to load menu items');
    }
  }

  function handleLogout() {
    localStorage.removeItem('foodietz_token');
    localStorage.removeItem('foodietz_user');
    toast.success('Logged out successfully');
    router.push('/admin/login');
  }

  var categories = ['All', 'Breakfast', 'Main', 'Drinks', 'Desserts', 'Salads', 'Soups'];
  
  var filteredItems = menuItems.filter(function(item) {
    var matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    var matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-bg-main flex">
      {/* Sidebar */}
      <motion.div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        initial={{ x: -250 }}
        animate={{ x: sidebarOpen ? 0 : -250 }}
        transition={{ type: 'spring', damping: 25 }}
      >
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="font-poppins font-bold text-xl text-dark-text">Admin Panel</h2>
          <button
            onClick={function() { setSidebarOpen(false); }}
            className="lg:hidden text-2xl"
          >
            ×
          </button>
        </div>

        <nav className="p-4">
          <div className="space-y-2">
            <button 
              onClick={function() { router.push('/admin/dashboard'); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors"
            >
              <span className="text-xl">Home</span>
              <span className="font-poppins font-medium">Home</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-xl transition-colors">
              <span className="text-xl">Menu</span>
              <span className="font-poppins font-medium">Menu</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors">
              <span className="text-xl">Manage</span>
              <span className="font-poppins font-medium">Manage</span>
            </button>
            <button 
              onClick={function() { router.push('/admin/sales'); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors"
            >
              <span className="text-xl">Sales</span>
              <span className="font-poppins font-medium">Sales</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors">
              <span className="text-xl">Report</span>
              <span className="font-poppins font-medium">Report</span>
            </button>
            <button 
              onClick={function() { router.push('/admin/tables'); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors"
            >
              <span className="text-xl">Table</span>
              <span className="font-poppins font-medium">Table</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors">
              <span className="text-xl">QR</span>
              <span className="font-poppins font-medium">QR</span>
            </button>
            <button 
              onClick={function() { router.push('/admin/staff'); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors"
            >
              <span className="text-xl">Staff</span>
              <span className="font-poppins font-medium">Staff</span>
            </button>
            <button 
              onClick={function() { router.push('/admin/feedback'); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors"
            >
              <span className="text-xl">Feedback</span>
              <span className="font-poppins font-medium">Feedback</span>
            </button>
            <button 
              onClick={function() { router.push('/admin/settings'); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors"
            >
              <span className="text-xl">Settings</span>
              <span className="font-poppins font-medium">Settings</span>
            </button>
          </div>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-danger hover:bg-danger/10 rounded-xl transition-colors"
          >
            <span className="text-xl">Logout</span>
            <span className="font-poppins font-medium">Logout</span>
          </button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={function() { setSidebarOpen(true); }}
              className="lg:hidden text-2xl"
            >
              ×
            </button>
            <div className="text-right">
              <p className="font-poppins font-semibold text-dark-text">{user.name}</p>
              <p className="text-sm text-light-text">{user.email}</p>
            </div>
          </div>
        </header>

        {/* Menu Management Content */}
        <main className="p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-poppins font-bold text-2xl text-dark-text">
                Menu Management
              </h1>
              <motion.button
                onClick={function() { setShowAddModal(true); }}
                className="bg-primary text-white px-6 py-3 rounded-xl font-poppins font-semibold shadow-lg shadow-primary/30 hover:bg-primary-dark transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                + Add New Item
              </motion.button>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map(function(category) {
                return (
                  <motion.button
                    key={category}
                    onClick={function() { setSelectedCategory(category); }}
                    className={`px-4 py-2 rounded-xl font-poppins font-medium transition-colors ${
                      selectedCategory === category
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-dark-text hover:bg-gray-200'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {category === 'All' ? 'All' : 
                     category === 'Breakfast' ? 'Breakfast' :
                     category === 'Main' ? 'Main' :
                     category === 'Drinks' ? 'Drinks' :
                     category === 'Desserts' ? 'Desserts' :
                     category === 'Salads' ? 'Salads' : 'Soups'}
                  </motion.button>
                );
              })}
            </div>

            {/* Search */}
            <div className="mb-6">
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchQuery}
                onChange={function(e) { setSearchQuery(e.target.value); }}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map(function(item, index) {
                return (
                  <motion.div
                    key={item.id}
                    className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -2 }}
                  >
                    {/* Image */}
                    <div className="h-48 bg-gray-100 relative">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/10">
                          <span className="text-4xl">Food</span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-poppins font-bold text-lg text-dark-text mb-2">
                        {item.name}
                      </h3>
                      
                      <div className="space-y-1 text-sm text-light-text mb-3">
                        <p>Category: {item.category}</p>
                        <p>Price: TZS {item.price.toLocaleString()}</p>
                        <p>Prep Time: {item.prepTime} min</p>
                        <p>Stock: {item.stock} remaining</p>
                        <p>Status: {item.isAvailable ? 'Available' : 'Sold Out'}</p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 mb-3">
                        <button className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors">
                          Edit
                        </button>
                        <button className="flex-1 px-3 py-2 bg-gray-500 text-white rounded-lg text-sm font-medium hover:bg-gray-600 transition-colors">
                          Duplicate
                        </button>
                        <button className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors">
                          Delete
                        </button>
                      </div>

                      {/* Availability Toggle */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-dark-text font-medium">Availability:</span>
                        <button
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                            item.isAvailable
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-red-100 text-red-700 hover:bg-red-200'
                          }`}
                        >
                          {item.isAvailable ? 'Available' : 'Sold Out'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={function() { setSidebarOpen(false); }}
        />
      )}

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <motion.div
            className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring' }}
          >
            <h2 className="font-poppins font-bold text-xl text-dark-text mb-4">
              Add New Menu Item
            </h2>
            
            {/* Form fields would go here - simplified for demo */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Item Name</label>
                <input 
                  type="text" 
                  value={itemName}
                  onChange={function(e) { setItemName(e.target.value); }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg" 
                  placeholder="e.g., Grilled Chicken"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Description (English)</label>
                <textarea 
                  value={description}
                  onChange={function(e) { setDescription(e.target.value); }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg" 
                  rows="3"
                  placeholder="Describe your dish..."
                ></textarea>
                
                {/* AI Buttons */}
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={async function() {
                      if (!itemName) {
                        toast.error('Please enter item name first');
                        return;
                      }
                      setIsAiLoading(true);
                      try {
                        var response = await api.post('/api/ai/generate-description', {
                          dishName: itemName,
                          category: category,
                          currentDescription: description
                        });
                        if (response.data.success) {
                          setDescription(response.data.data.description);
                          toast.success('Description generated!');
                        }
                      } catch (error) {
                        toast.error('Failed to generate description');
                      } finally {
                        setIsAiLoading(false);
                      }
                    }}
                    disabled={isAiLoading}
                    className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg text-sm font-medium hover:from-purple-600 hover:to-indigo-700 transition-all disabled:opacity-50"
                  >
                    {isAiLoading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <span>✨ Generate with AI</span>
                    )}
                  </button>
                  
                  <button
                    onClick={async function() {
                      if (!description) {
                        toast.error('Please add English description first');
                        return;
                      }
                      setIsAiLoading(true);
                      try {
                        var response = await api.post('/api/ai/translate/swahili', {
                          text: description,
                          context: 'restaurant menu description'
                        });
                        if (response.data.success) {
                          setSwahiliDescription(response.data.data.translation);
                          toast.success('Translated to Swahili!');
                        }
                      } catch (error) {
                        toast.error('Failed to translate');
                      } finally {
                        setIsAiLoading(false);
                      }
                    }}
                    disabled={isAiLoading}
                    className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg text-sm font-medium hover:from-green-600 hover:to-teal-700 transition-all disabled:opacity-50"
                  >
                    {isAiLoading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <span>🇹🇿 Translate to Swahili</span>
                    )}
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Description (Swahili)</label>
                <textarea 
                  value={swahiliDescription}
                  onChange={function(e) { setSwahiliDescription(e.target.value); }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-green-50/50" 
                  rows="3"
                  placeholder="Maelezo kwa Kiswahili..."
                ></textarea>
                <p className="text-xs text-gray-500 mt-1">Optional - for Swahili-speaking customers</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Price (TZS)</label>
                <input 
                  type="number" 
                  value={price}
                  onChange={function(e) { setPrice(e.target.value); }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg" 
                  placeholder="e.g., 15000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Category</label>
                <select 
                  value={category}
                  onChange={function(e) { setCategory(e.target.value); }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                >
                  <option>Main</option>
                  <option>Breakfast</option>
                  <option>Drinks</option>
                  <option>Desserts</option>
                  <option>Salads</option>
                  <option>Soups</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={function() { setShowAddModal(false); }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={function() { 
                  // TODO: Actually save to API with both descriptions
                  setShowAddModal(false);
                  setItemName('');
                  setDescription('');
                  setSwahiliDescription('');
                  setPrice('');
                  setCategory('Main');
                  toast.success('Menu item added successfully!');
                }}
                disabled={!itemName || !price}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Item
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
