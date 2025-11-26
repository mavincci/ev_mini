import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaBolt, FaQrcode, FaHistory, FaUser } from 'react-icons/fa';

// Ethio Telecom Official Colors
const COLORS = {
  primary: '#8DC63F',
  primaryDark: '#7AB32E',
  secondary: '#0072BC',
  text: '#231F20',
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
  central: { path: '/qr-scan', icon: <FaQrcode size={24} />, label: 'Scan' }
};

const BottomNav = () => {
  const location = useLocation();
  const isCentralActive = location.pathname === NAV_ITEMS.central.path;

  const NavItem = ({ item }) => {
    const isActive = location.pathname === item.path;

    return (
      <NavLink
        to={item.path}
        aria-label={item.label}
        className="flex flex-col items-center justify-center flex-1"
      >
        <motion.div
          animate={{ scale: isActive ? 1.1 : 1 }}
          transition={{ type: 'spring', stiffness: 350, damping: 22 }}
          className="flex items-center justify-center rounded-full transition-colors duration-200"
          style={{
            width: 40,
            height: 40,
            backgroundColor: isActive ? 'rgba(141, 198, 63, 0.10)' : 'transparent',
            color: isActive ? COLORS.primary : COLORS.textMuted
          }}
        >
          {item.icon}
        </motion.div>
      </NavLink>
    );
  };

  const CentralNavItem = ({ item }) => {
    return (
      <NavLink
        to={item.path}
        aria-label={item.label}
        className="flex flex-col items-center justify-center flex-1"
      >
        <motion.div
          whileTap={{ scale: 0.95 }}
          animate={{
            scale: isCentralActive ? 1.08 : 1,
            y: isCentralActive ? -2 : 0
          }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="flex items-center justify-center rounded-full border-2"
          style={{
            width: 48,
            height: 48,
            backgroundColor: COLORS.primary,
            color: '#FFFFFF',
            borderColor: 'rgba(141, 198, 63, 0.35)',
            boxShadow: '0 6px 18px rgba(141, 198, 63, 0.35)'
          }}
        >
          {item.icon}
        </motion.div>
      </NavLink>
    );
  };

  // Render order: left items, central QR, right items
  const orderedItems = [
    ...NAV_ITEMS.primary,
    'central',
    ...NAV_ITEMS.secondary
  ];

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 md:hidden"
      style={{ fontFamily: '"Gotham", "Noto Sans Ethiopic", sans-serif' }}
    >
      <div className="mx-auto max-w-md">
        <div
          className="h-16 bg-white border-t flex items-center justify-between px-4"
          style={{
            borderTopColor: COLORS.border,
            boxShadow: '0 -4px 18px rgba(0, 0, 0, 0.04)'
          }}
        >
          {orderedItems.map((item, index) => {
            if (item === 'central') {
              return (
                <CentralNavItem
                  key="central"
                  item={NAV_ITEMS.central}
                />
              );
            }

            return <NavItem key={item.path} item={item} />;
          })}
        </div>

        {/* Safe area padding for gesture bar */}
        <div className="h-3 bg-white" />
      </div>
    </nav>
  );
};

export default BottomNav;
