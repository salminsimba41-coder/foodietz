'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function AIChatbot({ restaurantId, tableId, menuItems, language }) {
  var [isOpen, setIsOpen] = useState(false);
  var [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: language === 'sw' 
        ? 'Hujambo! Ninaweza kukusaidia vipi leo? Unaweza kuuliza kuhusu chakula, bei, au kuweka oda.'
        : 'Hello! How can I help you today? You can ask about food, prices, or place an order.',
      timestamp: new Date()
    }
  ]);
  var [inputMessage, setInputMessage] = useState('');
  var [isTyping, setIsTyping] = useState(false);
  var [sessionId, setSessionId] = useState(null);
  var [recommendedItems, setRecommendedItems] = useState([]);
  var messagesEndRef = useRef(null);
  var { addToCart } = useCart();

  // Auto-scroll to bottom
  useEffect(function() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message to AI
  var sendMessage = async function() {
    if (!inputMessage.trim()) return;

    var userMessage = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(function(prev) { return [...prev, userMessage]; });
    setInputMessage('');
    setIsTyping(true);
    setRecommendedItems([]);

    try {
      var response = await api.post('/api/chatbot/chat', {
        restaurantId: restaurantId,
        tableId: tableId,
        message: inputMessage,
        sessionId: sessionId,
        customerName: 'Guest'
      });

      if (response.data.success) {
        var aiMessage = {
          role: 'assistant',
          content: response.data.data.response,
          timestamp: new Date()
        };

        setMessages(function(prev) { return [...prev, aiMessage]; });
        setSessionId(response.data.data.sessionId);
        
        if (response.data.data.recommendedItems?.length > 0) {
          setRecommendedItems(response.data.data.recommendedItems);
        }
      }
    } catch (error) {
      var errorMessage = {
        role: 'assistant',
        content: language === 'sw'
          ? 'Samahani, kuna hitilafu. Tafadhali jaribu tena.'
          : 'Sorry, there was an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(function(prev) { return [...prev, errorMessage]; });
    } finally {
      setIsTyping(false);
    }
  };

  // Add item to cart from chat
  var addItemToCart = function(item) {
    var menuItem = menuItems.find(function(m) { return m.id === item.id; });
    if (menuItem) {
      addToCart(menuItem);
      toast.success(
        language === 'sw' 
          ? item.name + ' imeongezwa kwenye kikapu!'
          : item.name + ' added to cart!'
      );
    }
  };

  // Quick suggestion buttons
  var quickSuggestions = language === 'sw' 
    ? ['Chakula cha mboga?', 'Chakula maarufu', 'Bei za vinywaji', 'Msaada']
    : ['Vegetarian food?', 'Popular items', 'Drink prices', 'Help'];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 mb-4 overflow-hidden border border-gray-200"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-orange-500 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl">🤖</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    {language === 'sw' ? 'Msaada wa AI' : 'AI Assistant'}
                  </h3>
                  <p className="text-white/70 text-xs flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    {language === 'sw' ? 'Mtandaoni' : 'Online'}
                  </p>
                </div>
              </div>
              <button
                onClick={function() { setIsOpen(false); }}
                className="text-white/70 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Messages */}
            <div className="h-80 overflow-y-auto p-4 bg-gray-50">
              {messages.map(function(msg, index) {
                var isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: isUser ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                        isUser
                          ? 'bg-primary text-white rounded-br-md'
                          : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </motion.div>
                );
              })}

              {/* Typing Indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start mb-3"
                >
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                    <div className="flex gap-1">
                      <motion.span
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                      <motion.span
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                      <motion.span
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Recommended Items */}
              {recommendedItems.length > 0 && !isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 space-y-2"
                >
                  <p className="text-xs text-gray-500 font-medium">
                    {language === 'sw' ? 'Unaweza kuongeza:' : 'You can add:'}
                  </p>
                  {recommendedItems.map(function(item) {
                    return (
                      <button
                        key={item.id}
                        onClick={function() { addItemToCart(item); }}
                        className="w-full flex items-center justify-between p-3 bg-white border border-primary/20 rounded-xl hover:bg-primary/5 transition-colors group"
                      >
                        <div className="text-left">
                          <p className="font-medium text-gray-800 text-sm group-hover:text-primary">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate max-w-[180px]">
                            {item.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-primary text-sm">
                            TZS {item.price?.toLocaleString()}
                          </span>
                          <span className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs">
                            +
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions */}
            <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {quickSuggestions.map(function(suggestion, index) {
                  return (
                    <button
                      key={index}
                      onClick={function() {
                        setInputMessage(suggestion);
                      }}
                      className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs text-gray-600 whitespace-nowrap hover:bg-primary hover:text-white hover:border-primary transition-all"
                    >
                      {suggestion}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={function(e) { setInputMessage(e.target.value); }}
                  onKeyPress={function(e) { 
                    if (e.key === 'Enter' && !isTyping) sendMessage(); 
                  }}
                  placeholder={language === 'sw' ? 'Andika ujumbe...' : 'Type a message...'}
                  className="flex-1 px-4 py-2.5 bg-gray-100 border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  disabled={isTyping}
                />
                <button
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isTyping}
                  className="px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        onClick={function() { setIsOpen(!isOpen); }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 bg-gradient-to-r from-primary to-orange-500 rounded-full shadow-lg shadow-primary/30 flex items-center justify-center text-white hover:shadow-xl transition-shadow"
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        ) : (
          <span className="text-2xl">💬</span>
        )}
      </motion.button>
    </div>
  );
}
