'use client';

import { createContext, useContext, useState, useEffect } from 'react';

var LanguageContext = createContext();

export function LanguageProvider({ children }) {
  var [language, setLanguage] = useState('en');
  var [languageSelected, setLanguageSelected] = useState(false);

  useEffect(function() {
    // Check if language was already saved
    var savedLanguage = localStorage.getItem('foodietz_language');
    if (savedLanguage) {
      setLanguage(savedLanguage);
      setLanguageSelected(true);
    }
  }, []);

  function selectLanguage(lang) {
    setLanguage(lang);
    setLanguageSelected(true);
    localStorage.setItem('foodietz_language', lang);
  }

  function resetLanguage() {
    setLanguageSelected(false);
    localStorage.removeItem('foodietz_language');
  }

  var value = {
    language: language,
    languageSelected: languageSelected,
    selectLanguage: selectLanguage,
    resetLanguage: resetLanguage
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}