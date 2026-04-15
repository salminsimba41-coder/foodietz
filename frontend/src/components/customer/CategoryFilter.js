'use client';

import { motion } from 'framer-motion';

var categoryIcons = {
  BREAKFAST: '🍳',
  MAIN: '🍕',
  DRINKS: '🥤',
  DESSERTS: '🍰',
  SALADS: '🥗',
  SOUPS: '🍲',
  SNACKS: '🍿',
  ALL: '🍽️'
};

export default function CategoryFilter({ categories, selected, onSelect, allLabel }) {
  var allCategories = ['ALL'].concat(categories || []);

  return (
    <div className="flex overflow-x-auto gap-3 py-4 px-1 scrollbar-hide">
      {allCategories.map(function(category, index) {
        var isSelected = selected === category;

        return (
          <motion.button
            key={category}
            onClick={function() { onSelect(category); }}
            className={
              'flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ' +
              (isSelected
                ? 'bg-primary text-white shadow-lg shadow-primary/30'
                : 'bg-white text-dark-text border border-gray-200 hover:border-primary')
            }
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-lg">{categoryIcons[category] || '🍽️'}</span>
            <span>{category === 'ALL' ? (allLabel || 'All') : category.charAt(0) + category.slice(1).toLowerCase()}</span>
          </motion.button>
        );
      })}
    </div>
  );
}