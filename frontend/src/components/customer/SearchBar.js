'use client';

import { useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';

export default function SearchBar({ onSearch }) {
  var [query, setQuery] = useState('');

  function handleChange(e) {
    var value = e.target.value;
    setQuery(value);
    if (onSearch) onSearch(value);
  }

  function handleClear() {
    setQuery('');
    if (onSearch) onSearch('');
  }

  return (
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-light-text">
        <FiSearch size={20} />
      </div>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="Search menu..."
        className="w-full pl-12 pr-10 py-3 bg-white rounded-2xl border border-gray-200 
                   focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                   text-dark-text placeholder:text-light-text font-inter transition-all"
      />
      {query && (
        <button
          onClick={handleClear}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-light-text hover:text-dark-text"
        >
          <FiX size={20} />
        </button>
      )}
    </div>
  );
}