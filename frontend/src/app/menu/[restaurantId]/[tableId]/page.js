'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiStar } from 'react-icons/fi';
import api from '../../../../lib/api';
import { CartProvider } from '../../../../context/CartContext';
import LoadingScreen from '../../../../components/shared/LoadingScreen';
import CategoryFilter from '../../../../components/customer/CategoryFilter';
import SearchBar from '../../../../components/customer/SearchBar';
import MenuCard from '../../../../components/customer/MenuCard';
import CartBar from '../../../../components/customer/CartBar';
import CartPanel from '../../../../components/customer/CartPanel';
import toast from 'react-hot-toast';

function MenuPageContent() {
  var params = useParams();
  var restaurantId = params.restaurantId;
  var tableId = params.tableId;

  var [loading, setLoading] = useState(true);
  var [showLoading, setShowLoading] = useState(true);
  var [restaurant, setRestaurant] = useState(null);
  var [table, setTable] = useState(null);
  var [menuItems, setMenuItems] = useState([]);
  var [filteredItems, setFilteredItems] = useState([]);
  var [categories, setCategories] = useState([]);
  var [selectedCategory, setSelectedCategory] = useState('ALL');
  var [searchQuery, setSearchQuery] = useState('');
  var [isCartOpen, setIsCartOpen] = useState(false);
  var [orderPlaced, setOrderPlaced] = useState(null);
  var [error, setError] = useState(null);

  // Get time based greeting
  function getGreeting() {
    var hour = new Date().getHours();
    if (hour < 12) return 'Good Morning 👋';
    if (hour < 17) return 'Good Afternoon 👋';
    return 'Good Evening 👋';
  }

  // Fetch restaurant and menu data
  useEffect(function() {
    async function fetchData() {
      try {
        var response = await api.get('/api/customer/menu/' + restaurantId + '/' + tableId);
        if (response.data.success) {
          setRestaurant(response.data.data.restaurant);
          setTable(response.data.data.table);
          setMenuItems(response.data.data.menu.all);
          setFilteredItems(response.data.data.menu.all);
          setCategories(response.data.data.menu.categories);
        }
      } catch (err) {
        var message = err.response ? err.response.data.message : 'Failed to load menu';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [restaurantId, tableId]);

  // Filter items by category and search
  useEffect(function() {
    var filtered = menuItems;

    if (selectedCategory !== 'ALL') {
      filtered = filtered.filter(function(item) {
        return item.category === selectedCategory;
      });
    }

    if (searchQuery) {
      var query = searchQuery.toLowerCase();
      filtered = filtered.filter(function(item) {
        return item.name.toLowerCase().includes(query) ||
               (item.description && item.description.toLowerCase().includes(query));
      });
    }

    setFilteredItems(filtered);
  }, [selectedCategory, searchQuery, menuItems]);

  var handleLoadingFinish = useCallback(function() {
    setShowLoading(false);
  }, []);

  function handleCategorySelect(category) {
    setSelectedCategory(category);
  }

  function handleSearch(query) {
    setSearchQuery(query);
  }

  function handleOrderPlaced(order) {
    setOrderPlaced(order);
  }

  // Show loading screen
  if (showLoading) {
    return <LoadingScreen onFinish={handleLoadingFinish} />;
  }

  // Show error
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-main px-6">
        <div className="text-center">
          <span className="text-6xl">😔</span>
          <h2 className="font-poppins font-bold text-xl text-dark-text mt-4">{error}</h2>
          <p className="text-light-text mt-2">Please scan the QR code again</p>
        </div>
      </div>
    );
  }

  // Show order tracking if order was placed
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-bg-main px-6 py-8">
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            <span className="text-6xl">✅</span>
          </motion.div>
          <h2 className="font-poppins font-bold text-2xl text-dark-text mt-4">Order Placed! 🎉</h2>
          <p className="text-light-text mt-2">Order #{orderPlaced.orderNumber}</p>
          <p className="text-light-text">Table: {orderPlaced.table.name}</p>
          <p className="text-primary font-bold mt-2">
            Estimated Time: ~{orderPlaced.estimatedTime} min
          </p>
          <p className="text-light-text text-sm mt-4">
            Your food is being prepared! Stay at your table.
          </p>
        </div>
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main px-6 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-48 skeleton rounded-2xl" />
          <div className="h-8 skeleton w-1/2" />
          <div className="h-12 skeleton rounded-2xl" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-64 skeleton rounded-2xl" />
            <div className="h-64 skeleton rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main pb-24">
      {/* Restaurant Header */}
      <div className="relative h-48 overflow-hidden">
        {restaurant.banner ? (
          <img
            src={restaurant.banner}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full gradient-orange" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

        {/* Restaurant Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {restaurant.logo && (
              <img
                src={restaurant.logo}
                alt="logo"
                className="w-12 h-12 rounded-full border-2 border-white mb-2"
              />
            )}
            <h1 className="font-poppins font-bold text-2xl text-white">
              {restaurant.name}
            </h1>
            <p className="text-white/80 text-sm">{restaurant.type}</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1 text-yellow-400">
                <FiStar size={14} fill="currentColor" />
                <span className="text-white text-sm font-medium">
                  {restaurant.rating.toFixed(1)}
                </span>
              </div>
              <span className="text-white/60 text-sm">
                ({restaurant.totalRatings} reviews)
              </span>
              <span className="text-white/60 text-sm">•</span>
              <span className="text-white/80 text-sm">
                📍 {table.name}
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Greeting and Search */}
      <div className="px-6 pt-6">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="font-poppins font-semibold text-xl text-dark-text">
            {getGreeting()}
          </h2>
          <p className="text-light-text text-sm mt-1">
            What would you like to eat today?
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          className="mt-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <SearchBar onSearch={handleSearch} />
        </motion.div>
      </div>

      {/* Category Filter */}
      <div className="px-6">
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={handleCategorySelect}
        />
      </div>

      {/* Menu Items Grid */}
      <div className="px-6 mt-2">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-5xl">🔍</span>
            <p className="font-poppins font-semibold text-dark-text mt-4">No items found</p>
            <p className="text-light-text text-sm mt-1">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredItems.map(function(item, index) {
              return <MenuCard key={item.id} item={item} index={index} />;
            })}
          </div>
        )}
      </div>

      {/* Floating Cart Bar */}
      <CartBar onViewOrder={function() { setIsCartOpen(true); }} />

      {/* Cart Panel */}
      <CartPanel
        isOpen={isCartOpen}
        onClose={function() { setIsCartOpen(false); }}
        restaurantId={restaurantId}
        tableId={tableId}
        onOrderPlaced={handleOrderPlaced}
      />
    </div>
  );
}

export default function MenuPage() {
  return (
    <CartProvider>
      <MenuPageContent />
    </CartProvider>
  );
}