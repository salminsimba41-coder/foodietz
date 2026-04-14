'use client';

import { createContext, useContext, useState } from 'react';

var CartContext = createContext();

export function CartProvider({ children }) {
  var [cartItems, setCartItems] = useState([]);
  var [specialNote, setSpecialNote] = useState('');

  // Add item to cart
  function addToCart(item) {
    setCartItems(function(prev) {
      var existing = prev.find(function(i) {
        return i.id === item.id;
      });

      if (existing) {
        return prev.map(function(i) {
          if (i.id === item.id) {
            return { ...i, quantity: i.quantity + 1 };
          }
          return i;
        });
      }

      return [...prev, { ...item, quantity: 1 }];
    });
  }

  // Remove item from cart
  function removeFromCart(itemId) {
    setCartItems(function(prev) {
      return prev.filter(function(i) {
        return i.id !== itemId;
      });
    });
  }

  // Update quantity
  function updateQuantity(itemId, quantity) {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCartItems(function(prev) {
      return prev.map(function(i) {
        if (i.id === itemId) {
          return { ...i, quantity: quantity };
        }
        return i;
      });
    });
  }

  // Get total amount
  function getTotalAmount() {
    return cartItems.reduce(function(total, item) {
      return total + (item.price * item.quantity);
    }, 0);
  }

  // Get total items count
  function getTotalItems() {
    return cartItems.reduce(function(total, item) {
      return total + item.quantity;
    }, 0);
  }

  // Get max prep time
  function getMaxPrepTime() {
    if (cartItems.length === 0) return 0;
    return Math.max.apply(null, cartItems.map(function(item) {
      return item.isInstant ? 0 : item.prepTime;
    }));
  }

  // Clear cart
  function clearCart() {
    setCartItems([]);
    setSpecialNote('');
  }

  var value = {
    cartItems: cartItems,
    specialNote: specialNote,
    setSpecialNote: setSpecialNote,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateQuantity: updateQuantity,
    getTotalAmount: getTotalAmount,
    getTotalItems: getTotalItems,
    getMaxPrepTime: getMaxPrepTime,
    clearCart: clearCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}