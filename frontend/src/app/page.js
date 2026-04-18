'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useInView, useAnimation } from 'framer-motion';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '../lib/api';

function AnimatedSection({ children, className, delay }) {
  var ref = useRef(null);
  var isInView = useInView(ref, { once: true, margin: '-50px' });
  
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.5, delay: delay || 0, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function SlideIn({ children, direction, className, delay }) {
  var ref = useRef(null);
  var isInView = useInView(ref, { once: true, margin: '-50px' });
  var x = direction === 'left' ? -50 : direction === 'right' ? 50 : 0;
  
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, x: x }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: x }}
      transition={{ duration: 0.5, delay: delay || 0, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function CountUp({ target, duration, suffix }) {
  var ref = useRef(null);
  var isInView = useInView(ref, { once: true });
  var [count, setCount] = useState(0);
  
  useEffect(function() {
    if (!isInView) return;
    var start = 0;
    var end = parseInt(target);
    var dur = duration || 2000;
    var stepTime = Math.abs(Math.floor(dur / end));
    
    var timer = setInterval(function() {
      start += 1;
      setCount(start);
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      }
    }, stepTime);
    
    return function() { clearInterval(timer); };
  }, [isInView, target, duration]);
  
  return (
    <span ref={ref}>
      {count}{suffix || ''}
    </span>
  );
}

export default function HomePage() {
  var [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  var [scrolled, setScrolled] = useState(false);
  var [formSubmitted, setFormSubmitted] = useState(false);
  var [isSubmitting, setIsSubmitting] = useState(false);
  var [videoLoaded, setVideoLoaded] = useState(false);
  var [formData, setFormData] = useState({
    restaurantName: '',
    ownerName: '',
    phone: '',
    email: '',
    city: '',
    message: ''
  });

  function handleFormChange(e) {
    setFormData(function(prev) {
      var updated = {};
      for (var key in prev) {
        updated[key] = prev[key];
      }
      updated[e.target.name] = e.target.value;
      return updated;
    });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!formData.restaurantName || !formData.ownerName || !formData.phone || !formData.email || !formData.city) {
      toast.error('Please fill all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      var whatsappMessage = 'New Foodie TZ Trial Request!\n\n' +
        'Restaurant: ' + formData.restaurantName + '\n' +
        'Owner: ' + formData.ownerName + '\n' +
        'Phone: ' + formData.phone + '\n' +
        'Email: ' + formData.email + '\n' +
        'City: ' + formData.city + '\n' +
        'Message: ' + (formData.message || 'No message');

      window.open('https://wa.me/255768067832?text=' + encodeURIComponent(whatsappMessage), '_blank');
      
      setFormSubmitted(true);
      toast.success('Request sent! We will contact you soon! 🎉');
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function scrollToSection(id) {
    var element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  }

  return (
    <div className="min-h-screen" style={{ fontFamily: "'Open Sans', sans-serif" }}>
      
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&family=Open+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      
      {/* Font Awesome */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between bg-black/30 backdrop-blur-md rounded-2xl px-6 py-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🍽️</span>
              <span className="text-white font-bold text-xl" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Foodie TZ
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              {['Home', 'Features', 'Pricing', 'Contact'].map(function(item) {
                return (
                  <button
                    key={item}
                    onClick={function() { scrollToSection(item.toLowerCase()); }}
                    className="text-white/80 hover:text-white text-sm font-medium transition-colors"
                  >
                    {item}
                  </button>
                );
              })}
              <Link href="/admin/login" className="text-white/80 hover:text-white text-sm font-medium transition-colors">
                Login
              </Link>
              <button
                onClick={function() { scrollToSection('contact'); }}
                className="px-5 py-2 rounded-full text-white text-sm font-semibold transition-all hover:scale-105"
                style={{ backgroundColor: '#d16404' }}
              >
                Get Started
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={function() { setMobileMenuOpen(!mobileMenuOpen); }}
              className="md:hidden text-white text-xl"
            >
              <i className={mobileMenuOpen ? 'fas fa-times' : 'fas fa-bars'}></i>
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              className="md:hidden mt-2 bg-black/90 backdrop-blur-md rounded-2xl p-6"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {['Home', 'Features', 'Pricing', 'Contact'].map(function(item) {
                return (
                  <button
                    key={item}
                    onClick={function() { scrollToSection(item.toLowerCase()); }}
                    className="block w-full text-left text-white/80 hover:text-white py-3 text-sm font-medium border-b border-white/10"
                  >
                    {item}
                  </button>
                );
              })}
              <Link href="/admin/login" className="block text-white/80 hover:text-white py-3 text-sm font-medium border-b border-white/10">
                Login
              </Link>
              <button
                onClick={function() { scrollToSection('contact'); }}
                className="w-full mt-3 px-5 py-3 rounded-full text-white text-sm font-semibold"
                style={{ backgroundColor: '#d16404' }}
              >
                Get Started
              </button>
            </motion.div>
          )}
        </div>
      </nav>

      {/* SECTION 1: HERO */}
      <section id="home" className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Fallback gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 z-0" />
        
        {/* Video Background - z-10 to be above gradient */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/hero-poster.jpg"
          className="absolute inset-0 w-full h-full object-cover z-10"
          style={{ opacity: videoLoaded ? 1 : 0, transition: 'opacity 0.8s ease-in' }}
          onLoadedData={function() { setVideoLoaded(true); }}
          onCanPlay={function() { setVideoLoaded(true); }}
        >
          <source src="/videos/hero-video.mp4" type="video/mp4" />
        </video>
        
        {/* Dark overlay - z-20 */}
        <div className="absolute inset-0 bg-black/60 z-20" />

        {/* Hero Content - z-30 to be above overlay */}
        <div className="relative z-30 text-center px-6 max-w-4xl">
          <motion.h1
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
          >
            Transform Your Restaurant with{' '}
            <span style={{ color: '#d16404' }}>Smart Ordering</span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            Smart QR code ordering system that helps your restaurant take orders faster,
            reduce mistakes, and grow revenue.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
          >
            <button
              onClick={function() { scrollToSection('contact'); }}
              className="px-8 py-4 rounded-full text-white text-lg font-bold transition-all hover:scale-105 shadow-xl"
              style={{ backgroundColor: '#d16404' }}
            >
              <i className="fas fa-rocket mr-2"></i>
              Start Free Trial
            </button>
            <button
              onClick={function() { scrollToSection('features'); }}
              className="px-8 py-4 rounded-full text-white text-lg font-bold border-2 border-white/30 hover:bg-white/10 transition-all hover:scale-105"
            >
              <i className="fas fa-play mr-2"></i>
              Watch Demo
            </button>
          </motion.div>
        </div>

        {/* Scroll Down Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <i className="fas fa-chevron-down text-white/50 text-2xl"></i>
        </motion.div>
      </section>

      {/* SECTION 2: TRUSTED BY */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#d16404' }}>
              Trusted by restaurants across Tanzania
            </p>
            <div className="flex flex-wrap justify-center items-center gap-12 mt-8 opacity-50">
              {['🏨 Serengeti Hotel', '🍽️ Safari Grill', '☕ Moshi Coffee', '🌊 Zanzibar Bites', '🏔️ Kilimanjaro Eats'].map(function(name, i) {
                return (
                  <motion.span
                    key={i}
                    className="text-gray-400 font-bold text-lg"
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 0.5 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                  >
                    {name}
                  </motion.span>
                );
              })}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
              Simple & Easy
            </p>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              How It Works
            </h2>
            <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
              Get your restaurant up and running in minutes with our simple 3-step process
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connection Line */}
            <div className="hidden md:block absolute top-24 left-1/4 right-1/4 h-0.5 bg-gray-200" />

            {[
              { num: '1', icon: 'fas fa-qrcode', title: 'Scan QR Code', desc: 'Customer scans the QR code on their table using their phone camera. Menu opens instantly!' },
              { num: '2', icon: 'fas fa-utensils', title: 'Browse & Order', desc: 'Customer browses your beautiful menu, adds items to cart and places order with one tap.' },
              { num: '3', icon: 'fas fa-check-circle', title: 'Track & Enjoy', desc: 'Order goes to kitchen in real time. Customer tracks progress until food is served!' }
            ].map(function(step, index) {
              return (
                <AnimatedSection key={step.num} className="text-center relative" delay={index * 0.2}>
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl shadow-xl relative z-10"
                    style={{ backgroundColor: '#d16404' }}
                  >
                    <i className={step.icon}></i>
                  </div>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-4 flex items-center justify-center text-xs font-bold z-20"
                    style={{ borderColor: '#d16404', color: '#d16404', marginTop: '-8px' }}
                  >
                    {step.num}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    {step.title}
                  </h3>
                  <p className="text-gray-500 leading-relaxed">{step.desc}</p>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: FEATURES */}
      <section id="features" className="py-24 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection className="text-center mb-20">
            <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
              Powerful Features
            </p>
            <h2 className="text-3xl md:text-5xl font-bold" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Everything You Need
            </h2>
            <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
              All the tools your restaurant needs to serve customers better and grow faster
            </p>
          </AnimatedSection>

          {/* Feature 1 */}
          <div className="flex flex-col lg:flex-row items-center gap-12 mb-24">
            <SlideIn direction="left" className="flex-1">
              <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
                Smart Menu
              </p>
              <h3 className="text-2xl md:text-4xl font-bold mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                QR Code Digital Menu
              </h3>
              <p className="text-gray-400 leading-relaxed mb-6">
                Beautiful digital menu that opens instantly when customers scan your QR code. 
                No app download needed. Add photos, descriptions, prices and dietary tags to every item.
              </p>
              <div className="space-y-3">
                {['Beautiful food photos', 'Categories and search', 'Real time availability', 'Dietary tags (Halal, Vegan, Spicy)'].map(function(item, i) {
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <i className="fas fa-check-circle" style={{ color: '#d16404' }}></i>
                      <span className="text-gray-300">{item}</span>
                    </div>
                  );
                })}
              </div>
            </SlideIn>
            <SlideIn direction="right" className="flex-1">
              <div className="bg-gray-800 rounded-3xl p-8 shadow-2xl">
                <div className="text-center text-6xl mb-4">📱</div>
                <div className="space-y-3">
                  {['Grilled Chicken - TZS 15,000', 'Chips Mayai - TZS 8,000', 'Pilau Special - TZS 12,000'].map(function(item, i) {
                    return (
                      <div key={i} className="bg-gray-700 rounded-xl p-3 flex justify-between items-center">
                        <span className="text-gray-300 text-sm">{item}</span>
                        <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#d16404', color: 'white' }}>
                          + Add
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </SlideIn>
          </div>

          {/* Feature 2 */}
          <div className="flex flex-col lg:flex-row-reverse items-center gap-12 mb-24">
            <SlideIn direction="right" className="flex-1">
              <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
                Real Time
              </p>
              <h3 className="text-2xl md:text-4xl font-bold mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Live Kitchen Dashboard
              </h3>
              <p className="text-gray-400 leading-relaxed mb-6">
                Orders appear instantly on your kitchen screen. Chef sees what to cook, 
                updates status in real time. Customer tracks their order live!
              </p>
              <div className="space-y-3">
                {['Instant order notifications', 'Real time status updates', 'Sound alerts for new orders', 'Order priority management'].map(function(item, i) {
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <i className="fas fa-check-circle" style={{ color: '#d16404' }}></i>
                      <span className="text-gray-300">{item}</span>
                    </div>
                  );
                })}
              </div>
            </SlideIn>
            <SlideIn direction="left" className="flex-1">
              <div className="bg-gray-800 rounded-3xl p-8 shadow-2xl">
                <div className="text-center text-6xl mb-4">👨‍🍳</div>
                <div className="space-y-3">
                  {[
                    { status: 'New', color: '#EF4444', order: '#FD001' },
                    { status: 'Preparing', color: '#F59E0B', order: '#FD002' },
                    { status: 'Ready', color: '#22C55E', order: '#FD003' }
                  ].map(function(item, i) {
                    return (
                      <div key={i} className="bg-gray-700 rounded-xl p-3 flex justify-between items-center">
                        <span className="text-gray-300 text-sm">Order {item.order}</span>
                        <span className="text-xs px-3 py-1 rounded-full text-white" style={{ backgroundColor: item.color }}>
                          {item.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </SlideIn>
          </div>

          {/* Feature 3 */}
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <SlideIn direction="left" className="flex-1">
              <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
                Insights
              </p>
              <h3 className="text-2xl md:text-4xl font-bold mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Smart Analytics & Reports
              </h3>
              <p className="text-gray-400 leading-relaxed mb-6">
                Know exactly what sells, when your peak hours are, and how much revenue 
                you make. Data driven decisions to grow your restaurant.
              </p>
              <div className="space-y-3">
                {['Daily and monthly revenue reports', 'Popular items tracking', 'Customer feedback analytics', 'Peak hours identification'].map(function(item, i) {
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <i className="fas fa-check-circle" style={{ color: '#d16404' }}></i>
                      <span className="text-gray-300">{item}</span>
                    </div>
                  );
                })}
              </div>
            </SlideIn>
            <SlideIn direction="right" className="flex-1">
              <div className="bg-gray-800 rounded-3xl p-8 shadow-2xl">
                <div className="text-center text-6xl mb-4">📊</div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Revenue', value: 'TZS 892K', icon: '💰' },
                    { label: 'Orders', value: '147', icon: '📦' },
                    { label: 'Rating', value: '4.8/5', icon: '⭐' },
                    { label: 'Customers', value: '89', icon: '👥' }
                  ].map(function(stat, i) {
                    return (
                      <div key={i} className="bg-gray-700 rounded-xl p-4 text-center">
                        <span className="text-2xl">{stat.icon}</span>
                        <p className="text-white font-bold mt-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                          {stat.value}
                        </p>
                        <p className="text-gray-400 text-xs">{stat.label}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* SECTION 5: WHY CHOOSE US */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
              Why Foodie TZ
            </p>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Why Restaurants Choose Us
            </h2>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: 'fas fa-bolt', title: 'Faster Service', desc: 'Reduce order time by 70%. No more waiting for waiters to take orders.', num: '70', suffix: '%' },
              { icon: 'fas fa-times-circle', title: 'Zero Mistakes', desc: 'Digital orders eliminate handwriting errors and miscommunication.', num: '0', suffix: '' },
              { icon: 'fas fa-chart-line', title: 'Grow Revenue', desc: 'Restaurants see 30% increase in revenue within first month.', num: '30', suffix: '%' },
              { icon: 'fas fa-smile', title: 'Happy Customers', desc: 'Modern ordering experience that customers love and remember.', num: '98', suffix: '%' }
            ].map(function(item, index) {
              return (
                <AnimatedSection key={index} delay={index * 0.15}>
                  <div className="bg-gray-50 rounded-2xl p-8 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white text-xl group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: '#d16404' }}
                    >
                      <i className={item.icon}></i>
                    </div>
                    <h3 className="text-4xl font-bold text-gray-900 mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      <CountUp target={item.num} duration={2000} suffix={item.suffix} />
                    </h3>
                    <h4 className="text-lg font-bold text-gray-900 mb-3" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      {item.title}
                    </h4>
                    <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: PRICING */}
      <section id="pricing" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
              Simple Pricing
            </p>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Choose Your Plan
            </h2>
            <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
              Start with a free trial. No credit card required.
            </p>
          </AnimatedSection>

          <div className="flex flex-col lg:flex-row items-end justify-center gap-8 max-w-5xl mx-auto">
            {/* Trial */}
            <AnimatedSection className="w-full lg:w-1/3" delay={0}>
              <div className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                <h3 className="font-bold text-xl text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  🎁 Free Trial
                </h3>
                <p className="text-gray-500 text-sm mt-2">Try everything free</p>
                <div className="mt-6">
                  <span className="text-4xl font-bold text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    FREE
                  </span>
                  <span className="text-gray-500 text-sm ml-2">/ 14 days</span>
                </div>
                <div className="mt-8 space-y-3">
                  {['Full access to all features', 'Up to 5 tables', '1 chef account', 'Basic reports', 'Email support'].map(function(feature, i) {
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <i className="fas fa-check text-sm" style={{ color: '#d16404' }}></i>
                        <span className="text-gray-600 text-sm">{feature}</span>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={function() { scrollToSection('contact'); }}
                  className="w-full mt-8 py-3 rounded-full font-semibold border-2 transition-all hover:scale-105"
                  style={{ borderColor: '#d16404', color: '#d16404' }}
                >
                  Start Free Trial
                </button>
              </div>
            </AnimatedSection>

            {/* Premium - Elevated */}
            <AnimatedSection className="w-full lg:w-1/3" delay={0.15}>
              <div className="rounded-3xl p-8 shadow-2xl text-white relative transform lg:-translate-y-4" style={{ backgroundColor: '#d16404' }}>
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-yellow-400 text-gray-900 text-xs font-bold px-4 py-1 rounded-full">
                  ⭐ BEST VALUE
                </div>
                <h3 className="font-bold text-xl" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  🏆 Premium
                </h3>
                <p className="text-white/80 text-sm mt-2">For growing restaurants</p>
                <div className="mt-6">
                  <span className="text-4xl font-bold" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    TZS 150K
                  </span>
                  <span className="text-white/80 text-sm ml-2">/ month</span>
                </div>
                <div className="mt-8 space-y-3">
                  {['Unlimited tables', 'Unlimited staff accounts', 'Full analytics & reports', 'Priority support', 'Custom QR code branding', 'Delivery system (coming soon)'].map(function(feature, i) {
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <i className="fas fa-check text-yellow-300 text-sm"></i>
                        <span className="text-white/90 text-sm">{feature}</span>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={function() { scrollToSection('contact'); }}
                  className="w-full mt-8 py-3 rounded-full font-semibold bg-white transition-all hover:scale-105"
                  style={{ color: '#d16404' }}
                >
                  Get Premium
                </button>
              </div>
            </AnimatedSection>

            {/* Starter */}
            <AnimatedSection className="w-full lg:w-1/3" delay={0.3}>
              <div className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                <h3 className="font-bold text-xl text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  🟡 Starter
                </h3>
                <p className="text-gray-500 text-sm mt-2">For small restaurants</p>
                <div className="mt-6">
                  <span className="text-4xl font-bold text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    TZS 80K
                  </span>
                  <span className="text-gray-500 text-sm ml-2">/ month</span>
                </div>
                <div className="mt-8 space-y-3">
                  {['Up to 10 tables', '1 chef account', 'Menu management', 'Basic reports', 'Email support'].map(function(feature, i) {
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <i className="fas fa-check text-sm" style={{ color: '#d16404' }}></i>
                        <span className="text-gray-600 text-sm">{feature}</span>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={function() { scrollToSection('contact'); }}
                  className="w-full mt-8 py-3 rounded-full font-semibold border-2 transition-all hover:scale-105"
                  style={{ borderColor: '#d16404', color: '#d16404' }}
                >
                  Get Starter
                </button>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* SECTION 7: TESTIMONIALS */}
      <section className="py-24 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
              Testimonials
            </p>
            <h2 className="text-3xl md:text-5xl font-bold" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              What Restaurants Say
            </h2>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'John M.', restaurant: 'Safari Grill House', text: 'Foodie TZ transformed our ordering process. Orders come in faster, no mistakes, and our customers love it!', rating: 5 },
              { name: 'Mary K.', restaurant: 'Zanzibar Bites', text: 'The kitchen dashboard is incredible. Our chef sees orders in real time and food gets to tables faster than ever.', rating: 5 },
              { name: 'Peter L.', restaurant: 'Moshi Coffee', text: 'We started with the free trial and upgraded to Premium within a week. The analytics help us understand our business better.', rating: 5 }
            ].map(function(testimonial, index) {
              return (
                <AnimatedSection key={index} delay={index * 0.15}>
                  <div className="bg-gray-800 rounded-2xl p-8 hover:bg-gray-750 transition-colors">
                    <div className="flex items-center gap-1 mb-4">
                      {[1, 2, 3, 4, 5].map(function(star) {
                        return (
                          <i key={star} className="fas fa-star text-yellow-400 text-sm"></i>
                        );
                      })}
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-6 italic">
                      "{testimonial.text}"
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: '#d16404' }}>
                        {testimonial.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">{testimonial.name}</p>
                        <p className="text-gray-500 text-xs">{testimonial.restaurant}</p>
                      </div>
                    </div>
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 8: FAQ */}
      <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#d16404' }}>
              FAQ
            </p>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Frequently Asked Questions
            </h2>
          </AnimatedSection>

          <div className="space-y-4">
            {[
              { q: 'How does the free trial work?', a: 'You get 14 days of full access to all features. No credit card required. After the trial you can choose a plan that fits your restaurant.' },
              { q: 'Do my customers need to download an app?', a: 'No! Customers just scan the QR code with their phone camera. The menu opens directly in their browser. No app download needed.' },
              { q: 'Can I change my plan later?', a: 'Yes! You can upgrade or downgrade your plan at any time. Contact our support team and we will help you switch.' },
              { q: 'What equipment do I need?', a: 'Just a laptop or tablet for the kitchen dashboard, and printed QR codes for your tables. We generate the QR codes for you!' },
              { q: 'Is my data secure?', a: 'Absolutely. We use encrypted connections, secure databases, and follow best practices to keep your restaurant data safe.' },
              { q: 'Do you support Swahili?', a: 'Yes! Foodie TZ supports both English and Swahili. Your customers can choose their preferred language when ordering.' }
            ].map(function(faq, index) {
              return (
                <AnimatedSection key={index} delay={index * 0.05}>
                  <details className="bg-gray-50 rounded-2xl overflow-hidden group">
                    <summary className="px-6 py-5 cursor-pointer flex items-center justify-between font-semibold text-gray-900 hover:bg-gray-100 transition-colors" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      {faq.q}
                      <i className="fas fa-chevron-down text-sm transition-transform group-open:rotate-180" style={{ color: '#d16404' }}></i>
                    </summary>
                    <div className="px-6 pb-5">
                      <p className="text-gray-500 leading-relaxed">{faq.a}</p>
                    </div>
                  </details>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 9: CONTACT / GET STARTED */}
      <section id="contact" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #d16404 0%, #e8820a 50%, #d16404 100%)' }} />
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left - Info */}
            <AnimatedSection>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Ready to Transform Your Restaurant?
              </h2>
              <p className="text-white/80 text-lg mb-8 leading-relaxed">
                Join restaurants across Tanzania that are already using Foodie TZ to serve customers 
                faster and grow their business. Start your free 14-day trial today!
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <i className="fab fa-whatsapp text-white text-xl"></i>
                  </div>
                  <div>
                    <p className="text-white font-semibold">WhatsApp</p>
                    <a href="https://wa.me/255768067832" className="text-white/80 hover:text-white transition-colors">
                      +255 768 067 832
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <i className="fas fa-envelope text-white text-xl"></i>
                  </div>
                  <div>
                    <p className="text-white font-semibold">Email</p>
                    <a href="mailto:salminsimba41@gmail.com" className="text-white/80 hover:text-white transition-colors">
                      salminsimba41@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <i className="fas fa-map-marker-alt text-white text-xl"></i>
                  </div>
                  <div>
                    <p className="text-white font-semibold">Location</p>
                    <p className="text-white/80">Kibaha, Tanzania 🇹🇿</p>
                  </div>
                </div>
              </div>
            </AnimatedSection>

            {/* Right - Form */}
            <AnimatedSection delay={0.2}>
              {formSubmitted ? (
                <div className="bg-white rounded-3xl p-8 text-center shadow-2xl">
                  <span className="text-6xl">🎉</span>
                  <h3 className="text-2xl font-bold text-gray-900 mt-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    Request Sent!
                  </h3>
                  <p className="text-gray-500 mt-2">
                    We will contact you within 24 hours to set up your restaurant!
                  </p>
                  <button
                    onClick={function() { setFormSubmitted(false); setFormData({ restaurantName: '', ownerName: '', phone: '', email: '', city: '', message: '' }); }}
                    className="mt-6 px-6 py-3 rounded-full text-white font-semibold"
                    style={{ backgroundColor: '#d16404' }}
                  >
                    Send Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="bg-white rounded-3xl p-8 shadow-2xl">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    <i className="fas fa-rocket mr-2" style={{ color: '#d16404' }}></i>
                    Start Free Trial
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-gray-700">Restaurant Name *</label>
                      <input
                        type="text"
                        name="restaurantName"
                        value={formData.restaurantName}
                        onChange={handleFormChange}
                        placeholder="Your restaurant name"
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100 text-gray-900"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">Your Name *</label>
                      <input
                        type="text"
                        name="ownerName"
                        value={formData.ownerName}
                        onChange={handleFormChange}
                        placeholder="Your full name"
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100 text-gray-900"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">Phone Number *</label>
                      <input
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={handleFormChange}
                        placeholder="+255 XXX XXX XXX"
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100 text-gray-900"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleFormChange}
                        placeholder="your@email.com"
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100 text-gray-900"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">City *</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleFormChange}
                        placeholder="Dar es Salaam"
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100 text-gray-900"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">Message (optional)</label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleFormChange}
                        placeholder="Tell us about your restaurant..."
                        rows={3}
                        className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100 text-gray-900 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-full text-white font-bold text-lg transition-all hover:scale-105 shadow-lg disabled:opacity-70"
                      style={{ backgroundColor: '#d16404' }}
                    >
                      {isSubmitting ? (
                        <span>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Sending...
                        </span>
                      ) : (
                        <span>
                          <i className="fas fa-rocket mr-2"></i>
                          Start Free Trial
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* SECTION 10: FOOTER */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🍽️</span>
                <span className="text-xl font-bold" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  Foodie TZ
                </span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Smart ordering system for modern restaurants in Tanzania. 
                Transform your restaurant with QR code digital ordering.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold text-lg mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Quick Links
              </h4>
              <div className="space-y-3">
                {[
                  { label: 'Home', id: 'home' },
                  { label: 'Features', id: 'features' },
                  { label: 'Pricing', id: 'pricing' },
                  { label: 'Contact', id: 'contact' }
                ].map(function(link) {
                  return (
                    <button
                      key={link.id}
                      onClick={function() { scrollToSection(link.id); }}
                      className="block text-gray-400 hover:text-white transition-colors text-sm"
                    >
                      {link.label}
                    </button>
                  );
                })}
                <Link href="/admin/login" className="block text-gray-400 hover:text-white transition-colors text-sm">
                  Restaurant Login
                </Link>
              </div>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-bold text-lg mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Contact
              </h4>
              <div className="space-y-3">
                <a href="mailto:salminsimba41@gmail.com" className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors text-sm">
                  <i className="fas fa-envelope"></i>
                  salminsimba41@gmail.com
                </a>
                <a href="https://wa.me/255768067832" className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors text-sm">
                  <i className="fab fa-whatsapp"></i>
                  +255 768 067 832
                </a>
                <div className="flex items-center gap-3 text-gray-400 text-sm">
                  <i className="fas fa-map-marker-alt"></i>
                  Kibaha, Tanzania 🇹🇿
                </div>
                <div className="flex items-center gap-3 text-gray-400 text-sm">
                  <i className="fas fa-clock"></i>
                  Mon - Sat: 8AM - 8PM
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              © 2025 Foodie TZ. All rights reserved.
            </p>
            <p className="text-gray-500 text-sm">
              Made with ❤️ in Tanzania 🇹🇿
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
