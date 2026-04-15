'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import api from '../../lib/api';
import toast from 'react-hot-toast';

var categories = ['BREAKFAST', 'MAIN', 'DRINKS', 'DESSERTS', 'SALADS', 'SOUPS', 'SNACKS'];

export default function MenuManagement() {
  var [items, setItems] = useState([]);
  var [loading, setLoading] = useState(true);
  var [showForm, setShowForm] = useState(false);
  var [editingItem, setEditingItem] = useState(null);
  var [filterCategory, setFilterCategory] = useState('ALL');

  // Form state
  var [name, setName] = useState('');
  var [description, setDescription] = useState('');
  var [price, setPrice] = useState('');
  var [category, setCategory] = useState('MAIN');
  var [prepTime, setPrepTime] = useState('15');
  var [stock, setStock] = useState('100');
  var [isInstant, setIsInstant] = useState(false);
  var [isSpicy, setIsSpicy] = useState(false);
  var [isHalal, setIsHalal] = useState(false);
  var [isVegan, setIsVegan] = useState(false);
  var [isPopular, setIsPopular] = useState(false);
  var [imageFile, setImageFile] = useState(null);
  var [imagePreview, setImagePreview] = useState('');
  var [isUploading, setIsUploading] = useState(false);

  var user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('foodietz_user') || '{}') : {};

  function fetchItems() {
    api.get('/api/menu/restaurant/' + (user.restaurant ? user.restaurant.id : ''))
      .then(function(response) {
        if (response.data.success) {
          setItems(response.data.data);
        }
      })
      .catch(function(error) {
        console.error('Fetch menu error:', error);
      })
      .finally(function() {
        setLoading(false);
      });
  }

  useEffect(function() {
    fetchItems();
  }, []);

   function resetForm() {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('MAIN');
    setPrepTime('15');
    setStock('100');
    setIsInstant(false);
    setIsSpicy(false);
    setIsHalal(false);
    setIsVegan(false);
    setIsPopular(false);
    setEditingItem(null);
    setImageFile(null);
    setImagePreview('');
  }

    function handleImageChange(e) {
    var file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }
      setImageFile(file);
      var reader = new FileReader();
      reader.onloadend = function() {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  async function uploadImage() {
    if (!imageFile) return null;

    setIsUploading(true);
    try {
      var formData = new FormData();
      formData.append('image', imageFile);

      var response = await api.post('/api/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        return response.data.data.url;
      }
      return null;
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
      return null;
    } finally {
      setIsUploading(false);
    }
  }

  function openAddForm() {
    resetForm();
    setShowForm(true);
  }

  function openEditForm(item) {
    setName(item.name);
    setDescription(item.description || '');
    setPrice(item.price.toString());
    setCategory(item.category);
    setPrepTime(item.prepTime.toString());
    setStock(item.stock.toString());
    setIsInstant(item.isInstant);
    setIsSpicy(item.isSpicy);
    setIsHalal(item.isHalal);
    setIsVegan(item.isVegan);
    setIsPopular(item.isPopular);
    setEditingItem(item);
    setImagePreview(item.image || '');
    setImageFile(null);
    setShowForm(true);
  }

    async function handleSubmit(e) {
    e.preventDefault();

    if (!name || !price) {
      toast.error('Name and price are required');
      return;
    }

    // Upload image first if selected
    var imageUrl = editingItem ? editingItem.image : null;
    if (imageFile) {
      var uploaded = await uploadImage();
      if (uploaded) {
        imageUrl = uploaded;
      }
    }

    var data = {
      name: name,
      description: description,
      price: parseFloat(price),
      category: category,
      prepTime: parseInt(prepTime),
      stock: parseInt(stock),
      isInstant: isInstant,
      isSpicy: isSpicy,
      isHalal: isHalal,
      isVegan: isVegan,
      isPopular: isPopular,
      image: imageUrl
    };

    try {
      if (editingItem) {
        var response = await api.put('/api/menu/' + editingItem.id, data);
        if (response.data.success) {
          toast.success('Menu item updated!');
        }
      } else {
        var response = await api.post('/api/menu', data);
        if (response.data.success) {
          toast.success('Menu item created!');
        }
      }

      fetchItems();
      setShowForm(false);
      resetForm();
    } catch (error) {
      var message = error.response ? error.response.data.message : 'Failed to save';
      toast.error(message);
    }
  }
  
  async function handleToggle(itemId) {
    try {
      var response = await api.put('/api/menu/' + itemId + '/toggle');
      if (response.data.success) {
        toast.success(response.data.message);
        fetchItems();
      }
    } catch (error) {
      toast.error('Failed to toggle availability');
    }
  }

  async function handleDelete(itemId, itemName) {
    if (!confirm('Delete ' + itemName + '? This cannot be undone.')) return;

    try {
      var response = await api.delete('/api/menu/' + itemId);
      if (response.data.success) {
        toast.success('Item deleted');
        fetchItems();
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  }

  function formatPrice(p) {
    return 'TZS ' + p.toLocaleString();
  }

  var filteredItems = filterCategory === 'ALL'
    ? items
    : items.filter(function(item) { return item.category === filterCategory; });

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(function(i) {
          return <div key={i} className="h-24 skeleton rounded-2xl" />;
        })}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="font-poppins font-bold text-2xl text-dark-text">🍽️ Menu Management</h1>
          <p className="text-light-text text-sm mt-1">{items.length} items total</p>
        </div>
        <button
          onClick={openAddForm}
          className="flex items-center gap-2 px-4 py-2 gradient-orange text-white rounded-xl font-medium
                     shadow-lg shadow-primary/30"
        >
          <FiPlus size={18} />
          Add New Item
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
        {['ALL'].concat(categories).map(function(cat) {
          return (
            <button
              key={cat}
              onClick={function() { setFilterCategory(cat); }}
              className={'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ' +
                (filterCategory === cat
                  ? 'bg-primary text-white'
                  : 'bg-white text-dark-text border border-gray-200 hover:border-primary')}
            >
              {cat === 'ALL' ? 'All' : cat.charAt(0) + cat.slice(1).toLowerCase()}
            </button>
          );
        })}
      </div>

      {/* Menu Items List */}
      <div className="space-y-4">
        {filteredItems.map(function(item) {
          return (
            <motion.div
              key={item.id}
              className="bg-white rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              layout
            >
              {/* Image */}
              <div className="w-16 h-16 bg-primary-light rounded-xl flex items-center justify-center flex-shrink-0">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <span className="text-2xl">🍽️</span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-poppins font-semibold text-dark-text">{item.name}</h3>
                  {!item.isAvailable && (
                    <span className="text-xs bg-red-50 text-danger px-2 py-0.5 rounded-full">Sold Out</span>
                  )}
                  {item.isPopular && (
                    <span className="text-xs bg-primary-light text-primary px-2 py-0.5 rounded-full">⭐ Popular</span>
                  )}
                </div>
                <p className="text-light-text text-sm">{item.category} • {item.prepTime} min • Stock: {item.stock}</p>
                <p className="font-poppins font-bold text-primary mt-1">{formatPrice(item.price)}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={function() { handleToggle(item.id); }}
                  className={'p-2 rounded-lg transition-colors ' +
                    (item.isAvailable ? 'text-success hover:bg-green-50' : 'text-danger hover:bg-red-50')}
                  title={item.isAvailable ? 'Mark Sold Out' : 'Mark Available'}
                >
                  {item.isAvailable ? <FiToggleRight size={22} /> : <FiToggleLeft size={22} />}
                </button>
                <button
                  onClick={function() { openEditForm(item); }}
                  className="p-2 rounded-lg text-primary hover:bg-primary-light transition-colors"
                >
                  <FiEdit2 size={18} />
                </button>
                <button
                  onClick={function() { handleDelete(item.id, item.name); }}
                  className="p-2 rounded-lg text-danger hover:bg-red-50 transition-colors"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </motion.div>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <span className="text-5xl">🍽️</span>
            <p className="font-poppins font-semibold text-dark-text mt-4">No menu items yet</p>
            <p className="text-light-text text-sm mt-1">Click Add New Item to get started</p>
          </div>
        )}
      </div>

      {/* Add/Edit Form Modal */}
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
              className="fixed top-0 right-0 h-full w-full max-w-lg bg-white z-50 overflow-y-auto shadow-xl"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-poppins font-bold text-xl text-dark-text">
                    {editingItem ? '✏️ Edit Item' : '➕ Add New Item'}
                  </h2>
                  <button
                    onClick={function() { setShowForm(false); }}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <FiX size={20} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Image Upload */}
                  <div>
                    <label className="text-sm font-medium text-dark-text">Food Image</label>
                    <div className="mt-2">
                      {imagePreview ? (
                        <div className="relative w-full h-48 rounded-xl overflow-hidden bg-gray-100">
                          <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={function() { setImageFile(null); setImagePreview(''); }}
                            className="absolute top-2 right-2 w-8 h-8 bg-danger text-white rounded-full flex items-center justify-center text-sm font-bold hover:bg-red-600"
                          >
                            ✕
                          </button>
                          {isUploading && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <div className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                            </div>
                          )}
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-full h-48 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 cursor-pointer hover:border-primary hover:bg-primary-light/30 transition-all">
                          <span className="text-4xl mb-2">📸</span>
                          <span className="text-sm font-medium text-dark-text">Click to upload image</span>
                          <span className="text-xs text-light-text mt-1">JPEG, PNG or WEBP (max 5MB)</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-dark-text">Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={function(e) { setName(e.target.value); }}
                      placeholder="Grilled Chicken Tikka"
                      className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                                 focus:border-primary focus:outline-none text-dark-text"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-dark-text">Description</label>
                    <textarea
                      value={description}
                      onChange={function(e) { setDescription(e.target.value); }}
                      placeholder="Juicy tender chicken marinated in special spices..."
                      rows={2}
                      className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                                 focus:border-primary focus:outline-none text-dark-text resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-dark-text">Price (TZS) *</label>
                      <input
                        type="number"
                        value={price}
                        onChange={function(e) { setPrice(e.target.value); }}
                        placeholder="15000"
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                                   focus:border-primary focus:outline-none text-dark-text"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-text">Category</label>
                      <select
                        value={category}
                        onChange={function(e) { setCategory(e.target.value); }}
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                                   focus:border-primary focus:outline-none text-dark-text"
                      >
                        {categories.map(function(cat) {
                          return <option key={cat} value={cat}>{cat}</option>;
                        })}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-dark-text">Prep Time (min)</label>
                      <input
                        type="number"
                        value={prepTime}
                        onChange={function(e) { setPrepTime(e.target.value); }}
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                                   focus:border-primary focus:outline-none text-dark-text"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-dark-text">Stock</label>
                      <input
                        type="number"
                        value={stock}
                        onChange={function(e) { setStock(e.target.value); }}
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                                   focus:border-primary focus:outline-none text-dark-text"
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="text-sm font-medium text-dark-text mb-2 block">Tags</label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { key: 'isInstant', label: '⚡ Ready Made', value: isInstant, set: setIsInstant },
                        { key: 'isSpicy', label: '🌶️ Spicy', value: isSpicy, set: setIsSpicy },
                        { key: 'isHalal', label: '🥬 Halal', value: isHalal, set: setIsHalal },
                        { key: 'isVegan', label: '🌿 Vegan', value: isVegan, set: setIsVegan },
                        { key: 'isPopular', label: '⭐ Popular', value: isPopular, set: setIsPopular }
                      ].map(function(tag) {
                        return (
                          <button
                            key={tag.key}
                            type="button"
                            onClick={function() { tag.set(!tag.value); }}
                            className={'px-3 py-2 rounded-xl text-sm font-medium transition-all ' +
                              (tag.value
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-dark-text hover:bg-gray-200')}
                          >
                            {tag.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    className="w-full gradient-orange text-white font-poppins font-bold py-3 rounded-xl
                               shadow-lg shadow-primary/30 mt-4"
                  >
                    {editingItem ? 'Update Item ✅' : 'Create Item ✅'}
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}