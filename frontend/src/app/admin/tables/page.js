'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import api from '../../../lib/api';
import toast from 'react-hot-toast';
import QRCode from 'qrcode';

export default function TableManagement() {
  var router = useRouter();
  var [user, setUser] = useState(null);
  var [loading, setLoading] = useState(true);
  var [sidebarOpen, setSidebarOpen] = useState(false);
  var [tables, setTables] = useState([]);
  var [showAddModal, setShowAddModal] = useState(false);
  var [showQRModal, setShowQRModal] = useState(false);
  var [selectedTable, setSelectedTable] = useState(null);
  var [qrCodes, setQrCodes] = useState({});
  var [newTableForm, setNewTableForm] = useState({
    name: '',
    description: '',
    seats: 4,
    status: 'Active'
  });

  useEffect(function() {
    var token = localStorage.getItem('foodietz_token');
    var userData = localStorage.getItem('foodietz_user');

    if (!token || !userData) {
      router.push('/admin/login');
      return;
    }

    try {
      if (userData && userData.trim() !== '') {
        userData = JSON.parse(userData);
        setUser(userData);
      } else {
        console.error('User data is empty');
        router.push('/admin/login');
        return;
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/admin/login');
      return;
    }

    loadTables();
    setLoading(false);
  }, [router]);

  async function generateQRCode(tableId, tableName) {
    try {
      // Use IP address for phone access - replace with your actual IP
      var ipAddress = '192.168.1.2'; // Your IP from the error log
      var qrData = `http://${ipAddress}:3000/menu/1/${tableId}`;
      var qrDataUrl = await QRCode.toDataURL(qrData, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      return qrDataUrl;
    } catch (error) {
      console.error('Error generating QR code:', error);
      return null;
    }
  }

  async function loadTables() {
    try {
      // Fetch real tables from the backend API
      var response = await api.get('/api/tables');
      var tablesData = response.data.data || [];
      
      // Transform API data to match our component structure
      var formattedTables = tablesData.map(function(table) {
        return {
          id: table.id,
          name: table.name,
          seats: table.seats || 4,
          status: table.isActive ? 'Active' : 'Inactive',
          qrCode: `QR-TABLE${table.id}`
        };
      });
      
      setTables(formattedTables);
      
      var qrCodeData = {};
      try {
        for (var i = 0; i < formattedTables.length; i++) {
          var table = formattedTables[i];
          try {
            var qrDataUrl = await generateQRCode(table.id, table.name);
            if (qrDataUrl) {
              qrCodeData[table.id] = qrDataUrl;
            }
          } catch (qrError) {
            console.error('Error generating QR for table', table.name, qrError);
          }
        }
        setQrCodes(qrCodeData);
      } catch (qrGenerationError) {
        console.error('Error in QR generation process:', qrGenerationError);
        setQrCodes({});
      }
    } catch (error) {
      console.error('Error loading tables:', error);
      toast.error('Failed to load tables from database');
    }
  }

  function handleLogout() {
    localStorage.removeItem('foodietz_token');
    localStorage.removeItem('foodietz_user');
    toast.success('Logged out successfully');
    router.push('/admin/login');
  }

  function handleAddTable() {
    setShowAddModal(true);
    setNewTableForm({
      name: '',
      description: '',
      seats: 4,
      status: 'Active'
    });
  }

  function handleDownloadQR(table) {
    setSelectedTable(table);
    setShowQRModal(true);
  }

  function handleEditTable(table) {
    toast.info('Edit functionality coming soon');
  }

  function handleDeleteTable(table) {
    if (confirm('Are you sure you want to delete this table?')) {
      toast.success('Table deleted successfully');
      loadTables();
    }
  }

  async function handleCreateTable() {
    try {
      // Save new table to database via API
      var tableData = {
        name: newTableForm.name || `Table ${tables.length + 1}`,
        description: newTableForm.description,
        seats: newTableForm.seats,
        isActive: newTableForm.status === 'Active'
      };
      
      var response = await api.post('/api/tables', tableData);
      var newTable = response.data.data;
      
      // Format the new table to match our component structure
      var formattedTable = {
        id: newTable.id,
        name: newTable.name,
        seats: newTable.seats || 4,
        status: newTable.isActive ? 'Active' : 'Inactive',
        qrCode: `QR-TABLE${newTable.id}`
      };
      
      var updatedTables = [...tables, formattedTable];
      setTables(updatedTables);
      
      // Generate QR code for new table
      try {
        var qrDataUrl = await generateQRCode(newTable.id, newTable.name);
        if (qrDataUrl) {
          setQrCodes(function(prev) {
            var newQrCodes = {};
            for (var key in prev) {
              newQrCodes[key] = prev[key];
            }
            newQrCodes[newTable.id] = qrDataUrl;
            return newQrCodes;
          });
        }
      } catch (error) {
        console.error('Error generating QR for new table:', error);
      }
      
      setShowAddModal(false);
      toast.success('Table created successfully!');
    } catch (error) {
      console.error('Error creating table:', error);
      toast.error('Failed to create table: ' + (error.response?.data?.message || error.message));
    }
  }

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
            <button 
              onClick={function() { router.push('/admin/menu'); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-dark-text hover:bg-primary/10 rounded-xl transition-colors"
            >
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
            <button className="w-full flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-xl transition-colors">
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

        {/* Table Management Content */}
        <main className="p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-poppins font-bold text-2xl text-dark-text">
                Table & QR Management
              </h1>
              <motion.button
                onClick={handleAddTable}
                className="bg-primary text-white px-6 py-3 rounded-xl font-poppins font-semibold shadow-lg shadow-primary/30 hover:bg-primary-dark transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                + Add New Table
              </motion.button>
            </div>

            {/* Tables Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {tables.map(function(table, index) {
                return (
                  <motion.div
                    key={table.id}
                    className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -2 }}
                  >
                    {/* QR Code Section */}
                    <div className="h-32 bg-gray-100 relative flex items-center justify-center">
                      <div className="text-center">
                        {qrCodes[table.id] ? (
                          <img 
                            src={qrCodes[table.id]} 
                            alt={`${table.name} QR Code`}
                            className="w-20 h-20 rounded-lg mx-auto mb-2"
                          />
                        ) : (
                          <div className="w-20 h-20 bg-gray-300 rounded-lg mx-auto mb-2 flex items-center justify-center">
                            <span className="text-2xl">QR</span>
                          </div>
                        )}
                        <span className="text-xs text-gray-500">QR Code img</span>
                      </div>
                    </div>

                    {/* Table Info */}
                    <div className="p-4">
                      <h3 className="font-poppins font-bold text-lg text-dark-text mb-2">
                        {table.name}
                      </h3>
                      
                      <div className="flex items-center justify-between mb-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          table.status === 'Active' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {table.status === 'Active' ? 'Active' : 'Inactive'}
                        </span>
                        <span className="text-sm text-light-text">
                          {table.seats} seats
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={function() { handleDownloadQR(table); }}
                          className="flex-1 px-2 py-1 bg-blue-500 text-white rounded-lg text-xs font-medium hover:bg-blue-600 transition-colors"
                        >
                          Download
                        </button>
                        <button
                          onClick={function() { handleEditTable(table); }}
                          className="flex-1 px-2 py-1 bg-gray-500 text-white rounded-lg text-xs font-medium hover:bg-gray-600 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={function() { handleDeleteTable(table); }}
                          className="flex-1 px-2 py-1 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Download All QR Codes */}
            <motion.div
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <button
                onClick={function() { toast.success('All QR codes downloaded as ZIP!'); }}
                className="w-full px-6 py-3 bg-primary text-white rounded-xl font-poppins font-semibold shadow-lg shadow-primary/30 hover:bg-primary-dark transition-colors"
              >
                Download All QR Codes as ZIP
              </button>
            </motion.div>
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

      {/* Add Table Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <motion.div
            className="bg-white rounded-2xl p-6 max-w-md w-full"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring' }}
          >
            <h2 className="font-poppins font-bold text-xl text-dark-text mb-4">
              Add New Table
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Table Name</label>
                <input 
                  type="text" 
                  placeholder="Table 9"
                  value={newTableForm.name}
                  onChange={function(e) { 
                    setNewTableForm(function(prev) { 
                      return { ...prev, name: e.target.value }; 
                    }); 
                  }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Table Description (optional)</label>
                <input 
                  type="text" 
                  placeholder="Near window, 4 seats"
                  value={newTableForm.description}
                  onChange={function(e) { 
                    setNewTableForm(function(prev) { 
                      return { ...prev, description: e.target.value }; 
                    }); 
                  }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Seats Capacity</label>
                <input 
                  type="number" 
                  placeholder="4"
                  value={newTableForm.seats}
                  onChange={function(e) { 
                    setNewTableForm(function(prev) { 
                      return { ...prev, seats: parseInt(e.target.value) || 4 }; 
                    }); 
                  }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-text mb-1">Status</label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input 
                      type="radio" 
                      name="status" 
                      className="mr-2" 
                      checked={newTableForm.status === 'Active'}
                      onChange={function() { 
                        setNewTableForm(function(prev) { 
                          return { ...prev, status: 'Active' }; 
                        }); 
                      }}
                    />
                    <span className="text-sm">Active</span>
                  </label>
                  <label className="flex items-center">
                    <input 
                      type="radio" 
                      name="status" 
                      className="mr-2" 
                      checked={newTableForm.status === 'Inactive'}
                      onChange={function() { 
                        setNewTableForm(function(prev) { 
                          return { ...prev, status: 'Inactive' }; 
                        }); 
                      }}
                    />
                    <span className="text-sm">Inactive</span>
                  </label>
                </div>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <p className="text-sm text-green-800">
                  QR Code will be generated automatically!
                </p>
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
                onClick={handleCreateTable}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
              >
                Create Table
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* QR Code Download Modal */}
      {showQRModal && selectedTable && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <motion.div
            className="bg-white rounded-2xl p-6 max-w-md w-full"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring' }}
          >
            <h2 className="font-poppins font-bold text-xl text-dark-text mb-4">
              Download QR Code
            </h2>
            
            <div className="text-center mb-4">
              <p className="text-lg font-medium text-dark-text mb-2">{selectedTable.name}</p>
              {qrCodes[selectedTable.id] ? (
                <img 
                  src={qrCodes[selectedTable.id]} 
                  alt={`${selectedTable.name} QR Code`}
                  className="w-32 h-32 rounded-lg mx-auto mb-4"
                />
              ) : (
                <div className="w-32 h-32 bg-gray-300 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <span className="text-3xl">QR</span>
                </div>
              )}
              <p className="text-sm text-gray-500">QR Code Preview (large view)</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-text mb-2">Download Format:</label>
                <div className="flex gap-2">
                  <button className="px-3 py-1 bg-primary text-white rounded-lg text-sm">PNG</button>
                  <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg text-sm">PDF</button>
                  <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg text-sm">SVG</button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-dark-text mb-2">Size:</label>
                <div className="flex gap-2">
                  <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg text-sm">Small</button>
                  <button className="px-3 py-1 bg-primary text-white rounded-lg text-sm">Medium</button>
                  <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg text-sm">Large</button>
                </div>
                <p className="text-xs text-gray-500 mt-1">(for sticker) (table) (poster)</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-dark-text mb-2">Include:</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" defaultChecked />
                    <span className="text-sm">Restaurant name</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" defaultChecked />
                    <span className="text-sm">Table number</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" defaultChecked />
                    <span className="text-sm">"Scan to Order" text</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" defaultChecked />
                    <span className="text-sm">Foodie TZ branding</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={function() { setShowQRModal(false); }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={async function() { 
                  if (qrCodes[selectedTable.id]) {
                    var link = document.createElement('a');
                    link.download = `${selectedTable.name}-QR-Code.png`;
                    link.href = qrCodes[selectedTable.id];
                    link.click();
                    toast.success('QR Code downloaded successfully!');
                    setShowQRModal(false);
                  } else {
                    toast.error('QR Code not ready');
                  }
                }}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
              >
                Download
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
