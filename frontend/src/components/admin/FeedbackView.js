'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function FeedbackView() {
  var [feedbacks, setFeedbacks] = useState([]);
  var [ratingCounts, setRatingCounts] = useState({});
  var [loading, setLoading] = useState(true);
  var [filterRating, setFilterRating] = useState('');

  function fetchFeedbacks() {
    var url = '/api/feedback/restaurant';
    if (filterRating) {
      url = url + '?rating=' + filterRating;
    }

    api.get(url)
      .then(function(response) {
        if (response.data.success) {
          setFeedbacks(response.data.data.feedbacks);
          setRatingCounts(response.data.data.ratingCounts);
        }
      })
      .catch(function(error) {
        console.error('Fetch feedback error:', error);
        toast.error('Failed to load feedback');
      })
      .finally(function() {
        setLoading(false);
      });
  }

  useEffect(function() {
    fetchFeedbacks();
  }, [filterRating]);

  function formatDate(dateStr) {
    var date = new Date(dateStr);
    var day = date.getDate().toString().padStart(2, '0');
    var month = (date.getMonth() + 1).toString().padStart(2, '0');
    var year = date.getFullYear();
    return day + '/' + month + '/' + year;
  }

  function getStars(rating) {
    var stars = '';
    for (var i = 0; i < 5; i++) {
      stars += i < rating ? '⭐' : '☆';
    }
    return stars;
  }

  // Calculate overall average
  var totalFeedbacks = feedbacks.length;
  var totalRating = feedbacks.reduce(function(sum, f) { return sum + f.rating; }, 0);
  var averageRating = totalFeedbacks > 0 ? (totalRating / totalFeedbacks).toFixed(1) : '0.0';

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 skeleton rounded-2xl" />
        {[1, 2, 3].map(function(i) {
          return <div key={i} className="h-24 skeleton rounded-2xl" />;
        })}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-poppins font-bold text-2xl text-dark-text">⭐ Customer Feedback</h1>
        <p className="text-light-text text-sm mt-1">{totalFeedbacks} reviews total</p>
      </div>

      {/* Overall Rating Card */}
      <motion.div
        className="bg-white rounded-2xl p-6 shadow-sm mb-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Average Rating */}
          <div className="text-center">
            <p className="font-poppins font-bold text-5xl text-primary">{averageRating}</p>
            <p className="text-lg mt-1">{getStars(Math.round(parseFloat(averageRating)))}</p>
            <p className="text-light-text text-sm mt-1">out of 5</p>
            <p className="text-light-text text-xs">{totalFeedbacks} reviews</p>
          </div>

          {/* Rating Breakdown */}
          <div className="flex-1 w-full">
            {[5, 4, 3, 2, 1].map(function(star) {
              var count = ratingCounts[star] || 0;
              var percentage = totalFeedbacks > 0 ? Math.round((count / totalFeedbacks) * 100) : 0;

              return (
                <div key={star} className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-medium text-dark-text w-8">{star}⭐</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                    <motion.div
                      className="bg-primary h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: percentage + '%' }}
                      transition={{ duration: 0.8, delay: (5 - star) * 0.1 }}
                    />
                  </div>
                  <span className="text-sm text-light-text w-12 text-right">{percentage}%</span>
                  <span className="text-xs text-light-text w-8 text-right">({count})</span>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Filter */}
      <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
        {['', '5', '4', '3', '2', '1'].map(function(rating) {
          var label = rating === '' ? 'All' : rating + ' Star';
          return (
            <button
              key={rating}
              onClick={function() { setFilterRating(rating); }}
              className={'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ' +
                (filterRating === rating
                  ? 'bg-primary text-white'
                  : 'bg-white text-dark-text border border-gray-200 hover:border-primary')}
            >
              {rating ? '⭐ ' + label : '🍽️ ' + label}
            </button>
          );
        })}
      </div>

      {/* Feedback List */}
      <div className="space-y-4">
        {feedbacks.map(function(feedback, index) {
          return (
            <motion.div
              key={feedback.id}
              className="bg-white rounded-2xl p-5 shadow-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-lg">{getStars(feedback.rating)}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {feedback.emoji && <span className="text-2xl">{feedback.emoji}</span>}
                    <span className="font-medium text-dark-text text-sm">
                      {feedback.rating}/5
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-light-text text-xs">{formatDate(feedback.createdAt)}</p>
                  {feedback.order && (
                    <p className="text-light-text text-xs mt-1">
                      Order #{feedback.order.orderNumber}
                    </p>
                  )}
                  {feedback.order && feedback.order.table && (
                    <p className="text-light-text text-xs">
                      📍 {feedback.order.table.name}
                    </p>
                  )}
                </div>
              </div>

              {/* Comment */}
              {feedback.comment && (
                <div className="bg-gray-50 rounded-xl p-3 mt-3">
                  <p className="text-dark-text text-sm italic">"{feedback.comment}"</p>
                </div>
              )}

              {/* Ordered Items */}
              {feedback.order && feedback.order.items && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {feedback.order.items.map(function(item, i) {
                    return (
                      <span key={i} className="text-xs bg-primary-light text-primary px-2 py-1 rounded-full">
                        {item.menuItem ? item.menuItem.name : 'Item'}
                      </span>
                    );
                  })}
                </div>
              )}
            </motion.div>
          );
        })}

        {feedbacks.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <span className="text-5xl">⭐</span>
            <p className="font-poppins font-semibold text-dark-text mt-4">No feedback yet</p>
            <p className="text-light-text text-sm mt-1">Customer reviews will appear here after they rate their experience</p>
          </div>
        )}
      </div>
    </div>
  );
}