'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaChartBar, FaBox, FaCheckCircle, FaTimesCircle, FaClock, FaMugHot, FaPizzaSlice, FaGlassWhiskey, FaIceCream, FaCarrot, FaUtensilSpoon, FaPopcorn, FaUtensils } from 'react-icons/fa';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function SalesReport() {
  var [report, setReport] = useState(null);
  var [loading, setLoading] = useState(true);
  var [period, setPeriod] = useState('today');

  function fetchReport() {
    setLoading(true);
    api.get('/api/analytics/sales?period=' + period)
      .then(function(response) {
        if (response.data.success) {
          setReport(response.data.data);
        }
      })
      .catch(function(error) {
        console.error('Fetch report error:', error);
        toast.error('Failed to load report');
      })
      .finally(function() {
        setLoading(false);
      });
  }

  useEffect(function() {
    fetchReport();
  }, [period]);

  function formatPrice(price) {
    return 'TZS ' + (price || 0).toLocaleString();
  }

  var categoryIcons = {
    BREAKFAST: FaMugHot,
    MAIN: FaPizzaSlice,
    DRINKS: FaGlassWhiskey,
    DESSERTS: FaIceCream,
    SALADS: FaCarrot,
    SOUPS: FaUtensilSpoon,
    SNACKS: FaPopcorn
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-12 skeleton w-1/3 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(function(i) {
            return <div key={i} className="h-32 skeleton rounded-2xl" />;
          })}
        </div>
        <div className="h-64 skeleton rounded-2xl" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="font-poppins font-bold text-2xl text-dark-text flex items-center gap-2"><FaChartBar className="text-primary" /> Sales Report</h1>
          <p className="text-light-text text-sm mt-1">Track your restaurant performance</p>
        </div>

        {/* Period Filter */}
        <div className="flex gap-2">
          {[
            { key: 'today', label: 'Today' },
            { key: 'week', label: 'This Week' },
            { key: 'month', label: 'This Month' }
          ].map(function(p) {
            return (
              <button
                key={p.key}
                onClick={function() { setPeriod(p.key); }}
                className={'px-4 py-2 rounded-xl text-sm font-medium transition-all ' +
                  (period === p.key
                    ? 'bg-primary text-white shadow-lg shadow-primary/30'
                    : 'bg-white text-dark-text border border-gray-200 hover:border-primary')}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {report && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <motion.div
              className="bg-white rounded-2xl p-6 shadow-sm"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <p className="text-light-text text-sm">Total Revenue</p>
              <p className="font-poppins font-bold text-2xl text-primary mt-2">
                {formatPrice(report.totalRevenue)}
              </p>
              <p className="text-light-text text-xs mt-1">
                {period === 'today' ? 'Today' : period === 'week' ? 'This week' : 'This month'}
              </p>
            </motion.div>

            <motion.div
              className="bg-white rounded-2xl p-6 shadow-sm"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <p className="text-light-text text-sm">Total Orders</p>
              <p className="font-poppins font-bold text-2xl text-dark-text mt-2">
                {report.totalOrders}
              </p>
              <p className="text-light-text text-xs mt-1">orders completed</p>
            </motion.div>

            <motion.div
              className="bg-white rounded-2xl p-6 shadow-sm"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-light-text text-sm">Average Order Value</p>
              <p className="font-poppins font-bold text-2xl text-dark-text mt-2">
                {formatPrice(report.averageOrderValue)}
              </p>
              <p className="text-light-text text-xs mt-1">per order</p>
            </motion.div>
          </div>

          {/* Category Breakdown */}
          <motion.div
            className="bg-white rounded-2xl p-6 shadow-sm mb-6"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className="font-poppins font-bold text-lg text-dark-text mb-4 flex items-center gap-2">
              <FaChartBar className="text-primary" /> Sales by Category
            </h3>

            {Object.keys(report.categoryBreakdown).length > 0 ? (
              <div className="space-y-4">
                {Object.keys(report.categoryBreakdown).map(function(cat, index) {
                  var data = report.categoryBreakdown[cat];
                  var maxRevenue = Math.max.apply(null, Object.values(report.categoryBreakdown).map(function(d) { return d.revenue; }));
                  var percentage = maxRevenue > 0 ? Math.round((data.revenue / maxRevenue) * 100) : 0;

                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{(() => { var Icon = categoryIcons[cat] || FaUtensils; return <Icon className="text-primary" size={20} />; })()}</span>
                          <span className="font-medium text-dark-text text-sm">
                            {cat.charAt(0) + cat.slice(1).toLowerCase()}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-poppins font-bold text-dark-text text-sm">
                            {formatPrice(data.revenue)}
                          </span>
                          <span className="text-light-text text-xs ml-2">
                            ({data.count} items)
                          </span>
                        </div>
                      </div>
                      <div className="bg-gray-100 rounded-full h-3 overflow-hidden">
                        <motion.div
                          className="bg-primary h-full rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: percentage + '%' }}
                          transition={{ duration: 0.8, delay: index * 0.1 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-light-text text-sm text-center py-4">No sales data for this period</p>
            )}
          </motion.div>

          {/* Recent Orders */}
          <motion.div
            className="bg-white rounded-2xl p-6 shadow-sm"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="font-poppins font-bold text-lg text-dark-text mb-4 flex items-center gap-2">
              <FaBox className="text-primary" /> Recent Orders
            </h3>

            {report.orders && report.orders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left text-xs font-medium text-light-text pb-3 pr-4">Order #</th>
                      <th className="text-left text-xs font-medium text-light-text pb-3 pr-4">Items</th>
                      <th className="text-left text-xs font-medium text-light-text pb-3 pr-4">Status</th>
                      <th className="text-right text-xs font-medium text-light-text pb-3">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.orders.slice(0, 10).map(function(order) {
                      return (
                        <tr key={order.id} className="border-b border-gray-50 last:border-0">
                          <td className="py-3 pr-4">
                            <span className="font-medium text-dark-text text-sm">#{order.orderNumber}</span>
                          </td>
                          <td className="py-3 pr-4">
                            <span className="text-light-text text-sm">{(order.orderItems || []).length} items</span>
                          </td>
                          <td className="py-3 pr-4">
                            <span className="text-xs font-medium">
                              {(() => {
                                if (order.status === 'SERVED') return <><FaCheckCircle className="inline text-success mr-1" /> {order.status}</>;
                                if (order.status === 'REJECTED') return <><FaTimesCircle className="inline text-danger mr-1" /> {order.status}</>;
                                return <><FaClock className="inline text-warning mr-1" /> {order.status}</>;
                              })()}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <span className="font-poppins font-bold text-primary text-sm">
                              {formatPrice(order.totalAmount)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-light-text text-sm text-center py-4">No orders for this period</p>
            )}
          </motion.div>
        </>
      )}
    </div>
  );
}