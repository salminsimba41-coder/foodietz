'use client';

import { motion } from 'framer-motion';
import { FiHome, FiMenu, FiGrid, FiUsers, FiShoppingBag, FiStar, FiBarChart2, FiSettings, FiLogOut, FiX } from 'react-icons/fi';

var menuItems = [
  { key: 'home', label: 'Home', icon: FiHome },
  { key: 'menu', label: 'Menu Management', icon: FiMenu },
  { key: 'tables', label: 'Tables & QR', icon: FiGrid },
  { key: 'staff', label: 'Staff', icon: FiUsers },
  { key: 'orders', label: 'Order History', icon: FiShoppingBag },
  { key: 'feedback', label: 'Feedback', icon: FiStar },
  { key: 'sales', label: 'Sales Report', icon: FiBarChart2 },
  { key: 'settings', label: 'Settings', icon: FiSettings }
];

export default function AdminSidebar({ activePage, onPageChange, user, onLogout, isMobileOpen, onMobileClose }) {

  var restaurantName = user && user.restaurant ? user.restaurant.name : 'Foodie TZ';
  var restaurantPlan = user && user.restaurant ? user.restaurant.plan : 'N/A';
  var restaurantLogo = user && user.restaurant ? user.restaurant.logo : null;

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar */}
      <motion.div
        className={'fixed top-0 left-0 h-full bg-white shadow-lg z-50 w-64 flex flex-col ' +
          'lg:static lg:translate-x-0 transition-transform ' +
          (isMobileOpen ? 'translate-x-0' : '-translate-x-full')}
        initial={false}
      >
        {/* Logo and Restaurant Name */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Restaurant Logo */}
              {restaurantLogo ? (
                <img
                  src={restaurantLogo}
                  alt={restaurantName}
                  className="w-10 h-10 rounded-full object-cover border-2 border-primary"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center">
                  <span className="text-lg">🍽️</span>
                </div>
              )}
              {/* Restaurant Name */}
              <div>
                <h1 className="font-poppins font-bold text-base text-dark-text leading-tight">
                  {restaurantName}
                </h1>
                <p className="text-xs text-light-text mt-0.5">Admin Portal</p>
              </div>
            </div>
            {/* Mobile Close Button */}
            <button
              onClick={onMobileClose}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* Restaurant Plan Info */}
        <div className="p-4 mx-4 mt-4 bg-primary-light rounded-xl">
          <div className="flex items-center gap-2">
            {restaurantLogo && (
              <img
                src={restaurantLogo}
                alt=""
                className="w-8 h-8 rounded-lg object-cover"
              />
            )}
            <div>
              <p className="font-poppins font-semibold text-dark-text text-sm">
                {restaurantName}
              </p>
              <p className="text-xs text-light-text mt-0.5">
                Plan: <span className="text-primary font-medium">{restaurantPlan}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {menuItems.map(function(item) {
            var Icon = item.icon;
            var isActive = activePage === item.key;

            return (
              <button
                key={item.key}
                onClick={function() {
                  onPageChange(item.key);
                  if (onMobileClose) onMobileClose();
                }}
                className={'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ' +
                  (isActive
                    ? 'bg-primary text-white shadow-lg shadow-primary/30'
                    : 'text-dark-text hover:bg-gray-50')}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                       text-danger hover:bg-red-50 transition-colors"
          >
            <FiLogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </motion.div>
    </>
  );
}