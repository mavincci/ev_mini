import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHome, FaBolt, FaQrcode, FaHistory, FaUser } from 'react-icons/fa';

// Ethio Telecom Official Colors (from guideline_v.1.pdf)
const COLORS = {
  primary: '#8DC63F',      // Lemon Green
  primaryDark: '#7AB32E',
  secondary: '#0072BC',    // Dark Blue
  text: '#231F20',         // Black
  textMuted: '#555555',
  background: '#FFFFFF',
  lightGray: '#F4F4F4',
  border: '#E0E0E0'
};

const NAV_ITEMS = {
  primary: [
    { path: '/', icon: <FaHome size={22} />, label: 'Home' },
    { path: '/charging-detail', icon: <FaBolt size={22} />, label: 'Charge' },
  ],
  secondary: [
    { path: '/record', icon: <FaHistory size={22} />, label: 'History' },
    { path: '/profile', icon: <FaUser size={22} />, label: 'Profile' },
  ],
  central: { path: '/qr-scan', icon: <FaQrcode size={28} />, label: 'Scan' }
};

const BottomNav = () => {
  const location = useLocation();
  const isCentralActive = location.pathname === NAV_ITEMS.central.path;

  const NavItem = ({ item }) => {
    const isActive = location.pathname === item.path;

    return (
      <NavLink
        to={item.path}
        className="flex flex-col items-center justify-center flex-1 tap-highlight-transparent"
        aria-label={item.label}
      >
        <div className="flex flex-col items-center space-y-1">
          {/* Icon */}
          <motion.div
            animate={{ scale: isActive ? 1.1 : 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className={`p-3 rounded-xl transition-colors duration-200 ${
              isActive
                ? 'bg-lemon-lime text-white'
                : 'text-gray-600'
            }`}
            style={{
              backgroundColor: isActive ? COLORS.primary : 'transparent',
              color: isActive ? '#FFFFFF' : COLORS.text
            }}
          >
            {item.icon}
          </motion.div>

          {/* Label */}
          <span
            className={`text-xs font-medium transition-colors duration-200 ${
              isActive ? 'text-lemon-lime font-bold' : 'text-gray-600'
            }`}
            style={{
              color: isActive ? COLORS.primary : COLORS.textMuted,
              fontFamily: '"Gotham Medium", "Noto Sans Ethiopic", sans-serif'
            }}
          >
            {item.label}
          </span>

          {/* Active indicator bar (Ethio style - thin green line) */}
          <AnimatePresence>
            {isActive && (
              <motion.div
                layoutId="ethioNavIndicator"
                className="absolute -top-1 left-1/2 transform -translate-x-1/2 h-1 w-10 rounded-full"
                style={{ backgroundColor: COLORS.primary }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ scaleX: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
          </AnimatePresence>
        </div>
      </NavLink>
    );
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t"
         style={{ borderTopColor: COLORS.border, fontFamily: '"Gotham", "Noto Sans Ethiopic", sans-serif' }}>
      
      {/* Main navigation container */}
      <div className="flex items-end justify-around px-2 pb-2 pt-4">
        
        {/* Left items */}
        {NAV_ITEMS.primary.map((item) => (
          <NavItem key={item.path} item={item} />
        ))}

        {/* Central FAB - Ethio Telecom style (circular, lemon green, prominent but clean) */}
        <div className="relative -top-8">
          <NavLink to={NAV_ITEMS.central.path}>
            <motion.div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white shadow-xl border-4 border-white"
              style={{
                backgroundColor: COLORS.primary,
                boxShadow: '0 8px 25px rgba(141, 198, 63, 0.4)'
              }}
              whileTap={{ scale: 0.92 }}
              animate={{
                y: isCentralActive ? -4 : 0,
                scale: isCentralActive ? 1.12 : 1
              }}
            >
              {NAV_ITEMS.central.icon}
            </motion.div>
          </NavLink>

          {/* Label below FAB */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 text-center">
            <span
              className="text-xs font-bold"
              style={{
                color: isCentralActive ? COLORS.primary : COLORS.textMuted
              }}
            >
              {NAV_ITEMS.central.label}
            </span>
          </div>
        </div>

        {/* Right items */}
        {NAV_ITEMS.secondary.map((item) => (
          <NavItem key={item.path} item={item} />
        ))}
      </div>

      {/* Safe area bottom */}
      <div className="h-6 bg-white" />
    </nav>
  );
};

export default BottomNav;