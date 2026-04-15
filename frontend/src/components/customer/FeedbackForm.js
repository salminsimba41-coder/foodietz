'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { t } from '../../lib/translations';

function getEmojis(language) {
  return [
    { value: '😞', label: t(language, 'bad') },
    { value: '😐', label: t(language, 'okay') },
    { value: '😊', label: t(language, 'good') },
    { value: '😄', label: t(language, 'great') },
    { value: '🤩', label: t(language, 'amazing') }
  ];
}

export default function FeedbackForm({ orderId, onComplete, language }) {
  var [rating, setRating] = useState(0);
  var [selectedEmoji, setSelectedEmoji] = useState('');
  var [comment, setComment] = useState('');
  var [isSubmitting, setIsSubmitting] = useState(false);
  var [submitted, setSubmitted] = useState(false);

  var emojis = getEmojis(language);

  async function handleSubmit() {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setIsSubmitting(true);

    try {
      var response = await api.post('/api/feedback', {
        orderId: orderId,
        rating: rating,
        emoji: selectedEmoji,
        comment: comment
      });

      if (response.data.success) {
        setSubmitted(true);
        toast.success('Thank you for your feedback! 🙏');
      }
    } catch (error) {
      var message = error.response ? error.response.data.message : 'Failed to submit feedback';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Thank you screen after submission
  if (submitted) {
    return (
      <div className="min-h-screen bg-bg-main flex flex-col items-center justify-center px-6">
        <motion.div
          className="text-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <span className="text-6xl">🙏</span>
          <h2 className="font-poppins font-bold text-2xl text-dark-text mt-4">
            {t(language, 'thankYou')}
          </h2>
          <p className="text-light-text mt-2">
            {t(language, 'feedbackHelps')}
          </p>
          <p className="text-light-text text-sm mt-6">
            {t(language, 'closePageNow')}
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main px-6 py-8">

      {/* Header */}
      <motion.div
        className="text-center mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h1 className="font-poppins font-bold text-2xl text-dark-text">
          {t(language, 'howWasExperience')}
        </h1>
        <p className="text-light-text mt-2">
          {t(language, 'feedbackSubtitle')}
        </p>
      </motion.div>

      {/* Emoji Selection */}
      <motion.div
        className="bg-white rounded-2xl p-6 mb-6 shadow-sm"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <p className="font-poppins font-semibold text-dark-text text-center mb-4">
          {t(language, 'howDoYouFeel')}
        </p>
        <div className="flex justify-center gap-4">
          {emojis.map(function(emoji, index) {
            var isSelected = selectedEmoji === emoji.value;

            return (
              <motion.button
                key={emoji.value}
                onClick={function() {
                  setSelectedEmoji(emoji.value);
                  setRating(index + 1);
                }}
                className={'flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ' +
                  (isSelected ? 'bg-primary-light scale-110' : 'hover:bg-gray-50')}
                whileTap={{ scale: 0.9 }}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <span className={'text-3xl transition-transform ' +
                  (isSelected ? 'scale-125' : '')}>
                  {emoji.value}
                </span>
                <span className={'text-xs font-medium ' +
                  (isSelected ? 'text-primary' : 'text-light-text')}>
                  {emoji.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Star Rating */}
      <motion.div
        className="bg-white rounded-2xl p-6 mb-6 shadow-sm"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <p className="font-poppins font-semibold text-dark-text text-center mb-4">
          {t(language, 'rateExperience')}
        </p>
        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map(function(star) {
            var isFilled = star <= rating;

            return (
              <motion.button
                key={star}
                onClick={function() { setRating(star); }}
                className="text-4xl"
                whileTap={{ scale: 0.8 }}
                whileHover={{ scale: 1.2 }}
              >
                {isFilled ? '⭐' : '☆'}
              </motion.button>
            );
          })}
        </div>
        {rating > 0 && (
          <p className="text-center text-primary font-medium mt-2">
            {rating}/5
          </p>
        )}
      </motion.div>

      {/* Comment */}
      <motion.div
        className="bg-white rounded-2xl p-6 mb-6 shadow-sm"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <p className="font-poppins font-semibold text-dark-text mb-3">
          {t(language, 'leaveComment')}
        </p>
        <textarea
          value={comment}
          onChange={function(e) { setComment(e.target.value); }}
          placeholder={t(language, 'commentPlaceholder')}
          rows={3}
          className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 
                     focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                     text-sm placeholder:text-light-text resize-none"
        />
      </motion.div>

      {/* Submit Button */}
      <motion.button
        onClick={handleSubmit}
        disabled={isSubmitting || rating === 0}
        className="w-full gradient-orange text-white font-poppins font-bold py-4 rounded-2xl
                   shadow-xl shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        whileTap={{ scale: 0.98 }}
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-2">
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            {t(language, 'submitting')}
          </span>
        ) : (
          <>{t(language, 'submitFeedback')}</>
        )}
      </motion.button>

      {/* Skip Button */}
      <button
        onClick={function() { if (onComplete) onComplete(); }}
        className="w-full text-light-text font-medium py-3 mt-3 hover:text-dark-text transition-colors"
      >
        {t(language, 'skip')}
      </button>
    </div>
  );
}