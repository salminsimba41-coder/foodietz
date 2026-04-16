'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiToggleLeft, FiToggleRight, FiX } from 'react-icons/fi';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function StaffManagement() {
  var [chefs, setChefs] = useState([]);
  var [loading, setLoading] = useState(true);
  var [showForm, setShowForm] = useState(false);
  var [chefName, setChefName] = useState('');
  var [chefEmail, setChefEmail] = useState('');
  var [chefPhone, setChefPhone] = useState('');
  var [createdChefInfo, setCreatedChefInfo] = useState(null);

  function fetchChefs() {
    api.get('/api/staff/chefs')
      .then(function(response) {
        if (response.data.success) {
          setChefs(response.data.data);
        }
      })
      .catch(function(error) { console.error(error); })
      .finally(function() { setLoading(false); });
  }

  useEffect(function() { fetchChefs(); }, []);

    async function handleAdd(e) {
    e.preventDefault();
    if (!chefName || !chefEmail) {
      toast.error('Name and email are required');
      return;
    }

    var tempPassword = 'ChefTemp@2025';

    try {
      var response = await api.post('/api/staff/chefs', {
        name: chefName,
        email: chefEmail,
        phone: chefPhone,
        password: tempPassword
      });
      if (response.data.success) {
        toast.success('Chef added successfully!');
        fetchChefs();
        setShowForm(false);

        // Show credentials popup
        setCreatedChefInfo({
          name: chefName,
          email: chefEmail,
          password: tempPassword
        });

        setChefName('');
        setChefEmail('');
        setChefPhone('');
      }
    } catch (error) {
      var message = error.response ? error.response.data.message : 'Failed to add chef';
      toast.error(message);
    }
  }

  async function handleToggle(chefId) {
    try {
      var response = await api.put('/api/staff/chefs/' + chefId + '/toggle');
      if (response.data.success) {
        toast.success(response.data.message);
        fetchChefs();
      }
    } catch (error) { toast.error('Failed to toggle status'); }
  }

  async function handleRemove(chefId, name) {
    if (!confirm('Remove ' + name + '?')) return;
    try {
      await api.delete('/api/staff/chefs/' + chefId);
      toast.success('Chef removed');
      fetchChefs();
    } catch (error) { toast.error('Failed to remove'); }
  }

  if (loading) {
    return <div className="space-y-4">{[1, 2].map(function(i) { return <div key={i} className="h-24 skeleton rounded-2xl" />; })}</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-poppins font-bold text-2xl text-dark-text">👨‍🍳 Staff Management</h1>
          <p className="text-light-text text-sm mt-1">{chefs.length} chefs</p>
        </div>
        <button onClick={function() { setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 gradient-orange text-white rounded-xl font-medium shadow-lg shadow-primary/30">
          <FiPlus size={18} /> Add Chef
        </button>
      </div>

      <div className="space-y-4">
        {chefs.map(function(chef) {
          return (
            <motion.div key={chef.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-4" layout>
              <div className="w-12 h-12 bg-primary-light rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xl">👨‍🍳</span>
              </div>
              <div className="flex-1">
                <h3 className="font-poppins font-semibold text-dark-text">{chef.name}</h3>
                <p className="text-light-text text-sm">{chef.email}</p>
                {chef.phone && <p className="text-light-text text-xs">{chef.phone}</p>}
              </div>
              <span className={'px-2 py-1 rounded-full text-xs font-medium ' +
                (chef.isActive ? 'bg-green-50 text-success' : 'bg-red-50 text-danger')}>
                {chef.isActive ? '🟢 Active' : '🔴 Inactive'}
              </span>
              <div className="flex items-center gap-2">
                <button onClick={function() { handleToggle(chef.id); }}
                  className={'p-2 rounded-lg ' + (chef.isActive ? 'text-success hover:bg-green-50' : 'text-danger hover:bg-red-50')}>
                  {chef.isActive ? <FiToggleRight size={22} /> : <FiToggleLeft size={22} />}
                </button>
                <button onClick={function() { handleRemove(chef.id, chef.name); }}
                  className="p-2 rounded-lg text-danger hover:bg-red-50">
                  <FiTrash2 size={18} />
                </button>
              </div>
            </motion.div>
          );
        })}

        {chefs.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <span className="text-5xl">👨‍🍳</span>
            <p className="font-poppins font-semibold text-dark-text mt-4">No chefs yet</p>
            <p className="text-light-text text-sm mt-1">Add your first chef</p>
          </div>
        )}
      </div>

      {/* Add Chef Form Modal */}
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
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-poppins font-bold text-xl text-dark-text">Add New Chef</h2>
                <button
                  onClick={function() { setShowForm(false); }}
                  className="p-2 text-light-text hover:text-dark-text"
                >
                  <FiX size={20} />
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-dark-text">Name *</label>
                  <input
                    type="text"
                    value={chefName}
                    onChange={function(e) { setChefName(e.target.value); }}
                    placeholder="Chef's full name"
                    className="w-full mt-1 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-dark-text">Email *</label>
                  <input
                    type="email"
                    value={chefEmail}
                    onChange={function(e) { setChefEmail(e.target.value); }}
                    placeholder="chef@example.com"
                    className="w-full mt-1 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-dark-text">Phone</label>
                  <input
                    type="tel"
                    value={chefPhone}
                    onChange={function(e) { setChefPhone(e.target.value); }}
                    placeholder="+255..."
                    className="w-full mt-1 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 gradient-orange text-white font-poppins font-bold rounded-xl shadow-lg shadow-primary/30"
                >
                  Add Chef
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Chef Credentials Modal */}
      <AnimatePresence>
        {createdChefInfo && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={function() { setCreatedChefInfo(null); }}
            />
            <motion.div
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <div className="text-center mb-6">
                <span className="text-5xl">✅</span>
                <h2 className="font-poppins font-bold text-xl text-dark-text mt-3">
                  Chef Added Successfully!
                </h2>
                <p className="text-light-text text-sm mt-1">
                  Share these login credentials with the chef
                </p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div>
                  <p className="text-xs text-light-text">Name</p>
                  <p className="font-poppins font-semibold text-dark-text">{createdChefInfo.name}</p>
                </div>
                <div>
                  <p className="text-xs text-light-text">Email</p>
                  <p className="font-poppins font-semibold text-dark-text">{createdChefInfo.email}</p>
                </div>
                <div>
                  <p className="text-xs text-light-text">Password</p>
                  <p className="font-poppins font-bold text-primary text-lg">{createdChefInfo.password}</p>
                </div>
              </div>

              <div className="bg-primary-light rounded-xl p-3 mt-4">
                <p className="text-primary text-sm text-center">
                  📧 These credentials have also been sent to the chef's email
                </p>
              </div>

              <div className="mt-4 space-y-2">
                <button
                  onClick={function() {
                    navigator.clipboard.writeText(
                      'Email: ' + createdChefInfo.email + '\nPassword: ' + createdChefInfo.password
                    );
                    toast.success('Credentials copied!');
                  }}
                  className="w-full py-3 bg-gray-100 text-dark-text rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  📋 Copy Credentials
                </button>
                <button
                  onClick={function() { setCreatedChefInfo(null); }}
                  className="w-full py-3 gradient-orange text-white rounded-xl font-poppins font-bold shadow-lg shadow-primary/30"
                >
                  Done ✅
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}