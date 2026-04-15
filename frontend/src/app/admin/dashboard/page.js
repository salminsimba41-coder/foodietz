'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiMenu } from 'react-icons/fi';
import AdminSidebar from '../../../components/admin/AdminSidebar';
import AdminHome from '../../../components/admin/AdminHome';
import MenuManagement from '../../../components/admin/MenuManagement';
import TableManagement from '../../../components/admin/TableManagement';
import StaffManagement from '../../../components/admin/StaffManagement';
import OrderHistory from '../../../components/admin/OrderHistory';
import FeedbackView from '../../../components/admin/FeedbackView';
import SalesReport from '../../../components/admin/SalesReport';
import Settings from '../../../components/admin/Settings';

export default function AdminDashboard() {
  var router = useRouter();
  var [user, setUser] = useState(null);
  var [activePage, setActivePage] = useState('home');
  var [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(function() {
    var token = localStorage.getItem('foodietz_token');
    var userData = localStorage.getItem('foodietz_user');

    if (!token || !userData) {
      router.push('/admin/login');
      return;
    }

    var parsed = JSON.parse(userData);
    if (parsed.role !== 'RESTAURANT_ADMIN') {
      router.push('/admin/login');
      return;
    }

    setUser(parsed);

    // Update page title with restaurant name
    if (parsed.restaurant) {
      document.title = parsed.restaurant.name + ' - Admin Dashboard';
    }
  }, [router]);

  function handleLogout() {
    localStorage.removeItem('foodietz_token');
    localStorage.removeItem('foodietz_user');
    router.push('/admin/login');
  }

  function renderPage() {
    switch (activePage) {
      case 'home':
        return <AdminHome />;
      case 'menu':
        return <MenuManagement />;
      case 'tables':
        return <TableManagement />;
      case 'staff':
        return <StaffManagement />;
      case 'orders':
        return <OrderHistory />;
      case 'feedback':
        return <FeedbackView />;
      case 'sales':
        return <SalesReport />;
      case 'settings':
        return <Settings />;
      default:
        return <AdminHome />;
    }
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-bg-main flex">
      {/* Sidebar */}
      <AdminSidebar
        activePage={activePage}
        onPageChange={setActivePage}
        user={user}
        onLogout={handleLogout}
        isMobileOpen={isMobileMenuOpen}
        onMobileClose={function() { setIsMobileMenuOpen(false); }}
      />

      {/* Main Content */}
      <div className="flex-1 min-h-screen">
        {/* Mobile Top Bar */}
        <div className="bg-white shadow-sm px-6 py-4 flex items-center justify-between lg:hidden">
          <button
            onClick={function() { setIsMobileMenuOpen(true); }}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiMenu size={24} />
          </button>
          <div className="flex items-center gap-2">
            {user && user.restaurant && user.restaurant.logo && (
              <img
                src={user.restaurant.logo}
                alt="logo"
                className="w-8 h-8 rounded-full object-cover"
              />
            )}
            <h1 className="font-poppins font-bold text-dark-text">
              🍽️ {user && user.restaurant ? user.restaurant.name : 'Foodie TZ'}
            </h1>
          </div>
          <div className="w-10" />
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:flex bg-white shadow-sm px-6 py-4 items-center justify-between">
          <div className="flex items-center gap-3">
            {user && user.restaurant && user.restaurant.logo && (
              <img
                src={user.restaurant.logo}
                alt="logo"
                className="w-10 h-10 rounded-full object-cover border-2 border-primary"
              />
            )}
            <div>
              <h1 className="font-poppins font-bold text-dark-text text-lg">
                {user && user.restaurant ? user.restaurant.name : 'Foodie TZ'}
              </h1>
              <p className="text-light-text text-xs">Restaurant Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-light-text text-sm">
              👤 {user ? user.name : ''}
            </span>
            <span className={'px-3 py-1 rounded-full text-xs font-medium ' +
              (user && user.restaurant && user.restaurant.plan === 'PREMIUM'
                ? 'bg-primary-light text-primary'
                : 'bg-gray-100 text-light-text')}>
              {user && user.restaurant ? user.restaurant.plan : ''}
            </span>
          </div>
        </div>

        {/* Page Content */}
        <div className="p-6">
          {renderPage()}
        </div>
      </div>
    </div>
  );
}