'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiDownload, FiTrash2, FiEdit2, FiX } from 'react-icons/fi';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function TableManagement() {
  var [tables, setTables] = useState([]);
  var [loading, setLoading] = useState(true);
  var [showForm, setShowForm] = useState(false);
  var [tableName, setTableName] = useState('');
  var [tableDescription, setTableDescription] = useState('');
  var [tableSeats, setTableSeats] = useState('4');

  function fetchTables() {
    api.get('/api/tables')
      .then(function(response) {
        if (response.data.success) {
          setTables(response.data.data);
        }
      })
      .catch(function(error) {
        console.error('Fetch tables error:', error);
      })
      .finally(function() {
        setLoading(false);
      });
  }

  useEffect(function() {
    fetchTables();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();

    if (!tableName) {
      toast.error('Table name is required');
      return;
    }

    try {
      var response = await api.post('/api/tables', {
        name: tableName,
        description: tableDescription,
        seats: parseInt(tableSeats)
      });

      if (response.data.success) {
        toast.success('Table created with QR code! 🎉');
        fetchTables();
        setShowForm(false);
        setTableName('');
        setTableDescription('');
        setTableSeats('4');
      }
    } catch (error) {
      toast.error('Failed to create table');
    }
  }

  async function handleDelete(tableId, name) {
    if (!confirm('Delete ' + name + '? This cannot be undone.')) return;

    try {
      await api.delete('/api/tables/' + tableId);
      toast.success('Table deleted');
      fetchTables();
    } catch (error) {
      toast.error('Failed to delete table');
    }
  }

  function downloadQR(table) {
    if (table.qrCode) {
      var link = document.createElement('a');
      link.download = table.name.replace(/\s+/g, '_') + '_QR.png';
      link.href = table.qrCode;
      link.click();
      toast.success('QR code downloaded!');
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(function(i) {
          return <div key={i} className="h-48 skeleton rounded-2xl" />;
        })}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-poppins font-bold text-2xl text-dark-text">🪑 Tables & QR Codes</h1>
          <p className="text-light-text text-sm mt-1">{tables.length} tables total</p>
        </div>
        <button
          onClick={function() { setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 gradient-orange text-white rounded-xl font-medium
                     shadow-lg shadow-primary/30"
        >
          <FiPlus size={18} />
          Add Table
        </button>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {tables.map(function(table) {
          return (
            <motion.div
              key={table.id}
              className="bg-white rounded-2xl p-4 shadow-sm text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              layout
            >
              {/* QR Code */}
              <div className="w-32 h-32 mx-auto mb-3 bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center">
                {table.qrCode ? (
                  <img src={table.qrCode} alt={'QR ' + table.name} className="w-full h-full object-contain p-2" />
                ) : (
                  <span className="text-4xl">📱</span>
                )}
              </div>

              <h3 className="font-poppins font-bold text-dark-text">{table.name}</h3>
              {table.description && (
                <p className="text-light-text text-xs mt-1">{table.description}</p>
              )}
              <p className="text-light-text text-xs mt-1">{table.seats} seats</p>

              <span className={'inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-medium ' +
                (table.isActive ? 'bg-green-50 text-success' : 'bg-gray-100 text-light-text')}>
                {table.isActive ? '🟢 Active' : '⚪ Inactive'}
              </span>

              {/* Actions */}
              <div className="flex justify-center gap-2 mt-3">
                <button
                  onClick={function() { downloadQR(table); }}
                  className="p-2 bg-primary-light text-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                  title="Download QR"
                >
                  <FiDownload size={16} />
                </button>
                <button
                  onClick={function() { handleDelete(table.id, table.name); }}
                  className="p-2 bg-red-50 text-danger rounded-lg hover:bg-danger hover:text-white transition-colors"
                  title="Delete"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {tables.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl">
          <span className="text-5xl">🪑</span>
          <p className="font-poppins font-semibold text-dark-text mt-4">No tables yet</p>
          <p className="text-light-text text-sm mt-1">Create your first table to generate a QR code</p>
        </div>
      )}

      {/* Add Table Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={function() { setShowForm(false); }}
            />
            <motion.div
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50
                         bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-poppins font-bold text-xl text-dark-text">➕ Add New Table</h2>
                <button onClick={function() { setShowForm(false); }} className="p-2 hover:bg-gray-100 rounded-lg">
                  <FiX size={20} />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-dark-text">Table Name *</label>
                  <input
                    type="text"
                    value={tableName}
                    onChange={function(e) { setTableName(e.target.value); }}
                    placeholder="Table 1"
                    className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                               focus:border-primary focus:outline-none text-dark-text"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-dark-text">Description</label>
                  <input
                    type="text"
                    value={tableDescription}
                    onChange={function(e) { setTableDescription(e.target.value); }}
                    placeholder="Near window, 4 seats"
                    className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                               focus:border-primary focus:outline-none text-dark-text"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-dark-text">Seats</label>
                  <input
                    type="number"
                    value={tableSeats}
                    onChange={function(e) { setTableSeats(e.target.value); }}
                    className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                               focus:border-primary focus:outline-none text-dark-text"
                  />
                </div>

                <p className="text-sm text-light-text">
                  ✅ QR code will be generated automatically!
                </p>

                <button
                  type="submit"
                  className="w-full gradient-orange text-white font-poppins font-bold py-3 rounded-xl
                             shadow-lg shadow-primary/30"
                >
                  Create Table ✅
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}