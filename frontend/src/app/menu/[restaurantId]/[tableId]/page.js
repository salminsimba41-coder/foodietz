'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiStar } from 'react-icons/fi';
import { FaStar, FaMapMarkerAlt, FaMugHot, FaPizzaSlice, FaGlassWhiskey, FaIceCream, FaCarrot, FaUtensilSpoon, FaPopcorn, FaUtensils } from 'react-icons/fa';
import api from '../../../../lib/api';
import { CartProvider } from '../../../../context/CartContext';
import { LanguageProvider, useLanguage } from '../../../../context/LanguageContext';
import { t } from '../../../../lib/translations';
import LoadingScreen from '../../../../components/shared/LoadingScreen';
import LanguageSelect from '../../../../components/shared/LanguageSelect';
import MenuCard from '../../../../components/customer/MenuCard';
import CartBar from '../../../../components/customer/CartBar';
import CartPanel from '../../../../components/customer/CartPanel';
import OrderConfirmation from '../../../../components/customer/OrderConfirmation';
import OrderTracking from '../../../../components/customer/OrderTracking';
import FeedbackForm from '../../../../components/customer/FeedbackForm';
import AIChatbot from '../../../../components/customer/AIChatbot';
import toast from 'react-hot-toast';

function MenuPageContent() {
  var params = useParams();
  var restaurantId = params.restaurantId;
  var tableId = params.tableId;
  var { language, languageSelected } = useLanguage();

  var [currentPage, setCurrentPage] = useState('menu');
  var [loading, setLoading] = useState(true);
  var [showLoading, setShowLoading] = useState(true);
  var [showLanguageSelect, setShowLanguageSelect] = useState(false);
  var [restaurant, setRestaurant] = useState(null);
  var [table, setTable] = useState(null);
  var [menuItems, setMenuItems] = useState([]);
  var [filteredItems, setFilteredItems] = useState([]);
  var [categories, setCategories] = useState([]);
  var [selectedCategory, setSelectedCategory] = useState('ALL');
  var [searchQuery, setSearchQuery] = useState('');
  var [isCartOpen, setIsCartOpen] = useState(false);
  var [currentOrder, setCurrentOrder] = useState(null);
  var [error, setError] = useState(null);

  function getGreeting() {
    var hour = new Date().getHours();
    if (hour < 12) return t(language, 'goodMorning');
    if (hour < 17) return t(language, 'goodAfternoon');
    return t(language, 'goodEvening');
  }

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
        var message = err.response ? err.response.data.message : t(language, 'failedToLoad');
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [restaurantId, tableId]);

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
    if (!languageSelected) {
      setShowLanguageSelect(true);
    }
  }, [languageSelected]);

  function handleLanguageSelected() {
    setShowLanguageSelect(false);
  }

  function handleOrderPlaced(order) {
    setCurrentOrder(order);
    setCurrentPage('confirmation');
  }

  function handleTrackOrder() {
    setCurrentPage('tracking');
  }

  function handleShowFeedback() {
    setCurrentPage('feedback');
  }

  function handleFeedbackComplete() {
    setCurrentPage('menu');
    setCurrentOrder(null);
  }

  // Show loading screen
  if (showLoading) {
    return <LoadingScreen onFinish={handleLoadingFinish} />;
  }

  // Show language selection
  if (showLanguageSelect) {
    return <LanguageSelect onSelected={handleLanguageSelected} />;
  }

  // Show error
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-main px-6">
        <div className="text-center">
          <span className="text-6xl">😔</span>
          <h2 className="font-poppins font-bold text-xl text-dark-text mt-4">{error}</h2>
          <p className="text-light-text mt-2">{t(language, 'scanAgain')}</p>
        </div>
      </div>
    );
  }

  // Show order confirmation
  if (currentPage === 'confirmation' && currentOrder) {
    return <OrderConfirmation order={currentOrder} onContinue={handleTrackOrder} language={language} />;
  }

  // Show order tracking
  if (currentPage === 'tracking' && currentOrder) {
    return <OrderTracking order={currentOrder} onFeedback={handleShowFeedback} language={language} />;
  }

  // Show feedback form
  if (currentPage === 'feedback' && currentOrder) {
    return <FeedbackForm orderId={currentOrder.id} onComplete={handleFeedbackComplete} language={language} />;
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

  // Show premium menu page
  return (
    <div className="min-h-screen bg-bg-main pb-24">
      {/* Layer 1 - Restaurant Banner */}
      <div className="relative h-64 overflow-hidden">
        {restaurant.banner ? (
          <>
            <img 
              src={restaurant.banner} 
              alt={restaurant.name} 
              className="w-full h-full object-cover filter brightness-75" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          </>
        ) : (
          <div className="w-full h-full gradient-orange">
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-6">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="flex items-end gap-4"
          >
            {restaurant.logo && (
              <motion.img 
                src={restaurant.logo} 
                alt="logo" 
                className="w-16 h-16 rounded-full border-3 border-white shadow-lg"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
              />
            )}
            <div className="flex-1">
              <motion.h1 
                className="font-poppins font-bold text-3xl text-white mb-1"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {restaurant.name}
              </motion.h1>
              <motion.p 
                className="text-white/90 text-medium mb-2"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {restaurant.type}
              </motion.p>
              <motion.div 
                className="flex items-center gap-3"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded-full">
                  <FaStar className="text-yellow-300 text-lg" />
                  <span className="text-white font-medium">{restaurant.rating.toFixed(1)}</span>
                </div>
                <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
                  <FaMapMarkerAlt className="text-white/80" />
                  <span className="text-white font-medium">{table.name}</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Layer 2 - Welcome & Search */}
      <div className="px-6 pt-8">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="mb-6"
        >
          <h2 className="font-poppins font-bold text-2xl text-dark-text mb-2">
            {getGreeting()}
          </h2>
          <p className="font-inter text-light-text text-lg">
            {t(language, 'whatToEat')}
          </p>
        </motion.div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <div className="relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <span className="text-light-text text-xl">🔍</span>
            </div>
            <input
              type="text"
              placeholder={t(language, 'searchMenu')}
              value={searchQuery}
              onChange={function(e) { setSearchQuery(e.target.value); }}
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary font-inter text-dark-text placeholder-light-text transition-all duration-200"
            />
          </div>
        </motion.div>
      </div>

      {/* Layer 3 - Quick Category Filter */}
      <div className="px-6 mt-8">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(function(category, index) {
              var categoryIcons = {
                'Breakfast': <FaMugHot />,
                'Main': <FaPizzaSlice />,
                'Drinks': <FaGlassWhiskey />,
                'Desserts': <FaIceCream />,
                'Salads': <FaCarrot />,
                'Soups': <FaUtensilSpoon />,
                'BREAKFAST': <FaMugHot />,
                'MAIN': <FaPizzaSlice />,
                'DRINKS': <FaGlassWhiskey />,
                'DESSERTS': <FaIceCream />,
                'SALADS': <FaCarrot />,
                'SOUPS': <FaUtensilSpoon />,
                'SNACKS': <FaPopcorn />
              };
              
              var icon = categoryIcons[category] || <FaUtensils />;
              var isSelected = selectedCategory === category;
              
              return (
                <motion.button
                  key={category}
                  onClick={function() { setSelectedCategory(category); }}
                  className={'flex items-center gap-2 px-4 py-3 rounded-2xl whitespace-nowrap transition-all duration-200 ' +
                    (isSelected 
                      ? 'bg-primary text-white shadow-lg scale-105' 
                      : 'bg-white text-dark-text border border-gray-200 shadow-sm hover:shadow-md')}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.0 + index * 0.1, type: 'spring' }}
                  whileHover={{ scale: isSelected ? 1.05 : 1.02 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="text-xl">{icon}</span>
                  <span className="font-poppins font-medium">
                    {category.charAt(0) + category.slice(1).toLowerCase()}
                  </span>
                </motion.button>
              );
            })}
            
            <motion.button
              onClick={function() { setSelectedCategory('ALL'); }}
              className={'flex items-center gap-2 px-4 py-3 rounded-2xl whitespace-nowrap transition-all duration-200 ' +
                (selectedCategory === 'ALL' 
                  ? 'bg-primary text-white shadow-lg scale-105' 
                  : 'bg-white text-dark-text border border-gray-200 shadow-sm hover:shadow-md')}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.0 + categories.length * 0.1, type: 'spring' }}
              whileHover={{ scale: selectedCategory === 'ALL' ? 1.05 : 1.02 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaUtensils className="text-xl" />
              <span className="font-poppins font-medium">{t(language, 'all')}</span>
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Menu Items */}
      <div className="px-6 mt-8">
        {filteredItems.length === 0 ? (
          <motion.div 
            className="text-center py-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <span className="text-6xl">🔍</span>
            <p className="font-poppins font-semibold text-xl text-dark-text mt-4">
              {t(language, 'noItemsFound')}
            </p>
            <p className="font-inter text-light-text mt-2">
              {t(language, 'tryDifferent')}
            </p>
          </motion.div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            {filteredItems.map(function(item, index) {
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.3 + index * 0.1, type: 'spring' }}
                >
                  <MenuCard item={item} index={index} language={language} />
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Cart */}
      <CartBar 
        onViewOrder={function() { setIsCartOpen(true); }} 
        language={language}
      />
      <CartPanel
        isOpen={isCartOpen}
        onClose={function() { setIsCartOpen(false); }}
        restaurantId={restaurantId}
        tableId={tableId}
        onOrderPlaced={handleOrderPlaced}
        language={language}
      />

      {/* AI Chatbot */}
      <AIChatbot
        restaurantId={restaurantId}
        tableId={tableId}
        menuItems={menuItems}
        language={language}
      />
    </div>
  );
}

export default function MenuPage() {
  return (
    <LanguageProvider>
      <CartProvider>
        <MenuPageContent />
      </CartProvider>
    </LanguageProvider>
  );
}