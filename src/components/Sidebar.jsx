// Sidebar.jsx - Clean & Minimal Ethio Telecom Navigation
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaHome, 
  FaMobileAlt, 
  FaWifi, 
  FaHistory, 
  FaUser, 
  FaChevronLeft, 
  FaChevronRight,
  FaHeadset,
  FaGift,
  FaBolt,
  FaQrcode
} from 'react-icons/fa';

// Clean color scheme
const COLORS = {
  primary: '#8DC63F',      // Ethio Green
  secondary: '#0072BC',    // Ethio Blue
  dark: '#1A1A1A',         // Clean dark
  light: '#F8FAFC',        // Very light gray
  border: '#E2E8F0',       // Subtle borders
  text: '#64748B',         // Muted text
  textDark: '#1E293B'      // Dark text
};

const NAV_ITEMS = [
  { path: '/', icon: FaHome, title: 'Home', description: 'Dashboard' },
  // { path: '/mobile', icon: FaMobileAlt, title: 'Mobile', description: 'Prepaid & Postpaid' },
  // { path: '/internet', icon: FaWifi, title: 'Internet', description: 'M2M, VPN, VSAT' },
  // { path: '/ethio-offer', icon: FaGift, title: 'Ethio Offer', description: 'Packages & Promotions' },
  // { path: '/customer-care', icon: FaHeadset, title: 'Support', description: 'Customer Care' },
  { path: '/charging-detail', icon: FaBolt, title: 'Charge', description: 'Charging Detail' },
  { path: '/qr-scan', icon: FaQrcode, title: 'Scan', description: 'Scan QR Code' },
  { path: '/record', icon: FaHistory, title: 'History', description: 'Usage & Billing' },
  { path: '/profile', icon: FaUser, title: 'Profile', description: 'My Account' },
];

const Sidebar = ({ onToggle }) => {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();

  const toggleSidebar = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    onToggle?.(newState);
  };

  return (
    <motion.div
      animate={{ width: isOpen ? 280 : 80 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="
        fixed 
        top-0 left-0 
        h-screen 
        z-50 
        bg-white 
        border-r border-[#E2E8F0]
        flex flex-col 
        py-6
        hidden md:flex
        overflow-hidden
        shadow-sm
      "
    >
      {/* Header - Minimal */}
      <div className="flex items-center justify-between px-6 mb-8">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-[#8DC63F] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">ET</span>
              </div>
              <div>
                <h2 className="text-[#1E293B] font-semibold text-lg">
                  Ethio Telecom
                </h2>
                <p className="text-[#64748B] text-sm">Welcome back</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Button - Simple */}
        <button
          onClick={toggleSidebar}
          className="
            p-2 
            rounded-lg 
            hover:bg-[#F8FAFC] 
            transition-colors 
            duration-200
            text-[#64748B]
            hover:text-[#1E293B]
          "
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <motion.div
            animate={{ rotate: isOpen ? 0 : 180 }}
            transition={{ duration: 0.2 }}
          >
            <FaChevronLeft size={14} />
          </motion.div>
        </button>
      </div>

      {/* Navigation - Clean & Simple */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className="block"
            >
              {({ isActive }) => (
                <motion.div
                  className={`relative flex items-center gap-3 p-3 rounded-lg transition-all duration-200 group ${
                    isActive 
                      ? 'bg-[#8DC63F] text-white' 
                      : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                  }`}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute inset-0 bg-[#8DC63F] rounded-lg"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}

                  {/* Icon */}
                  <div className={`relative z-10 transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-[#64748B] group-hover:text-[#8DC63F]'
                  }`}>
                    <Icon size={18} />
                  </div>

                  {/* Text */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="relative z-10 flex-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className={`font-medium text-sm ${
                            isActive ? 'text-white' : 'text-[#1E293B]'
                          }`}>
                            {item.title}
                          </span>
                        </div>
                        <p className={`text-xs mt-0.5 ${
                          isActive ? 'text-white/90' : 'text-[#64748B]'
                        }`}>
                          {item.description}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Simple active dot for collapsed state */}
                  {!isOpen && isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full"
                    />
                  )}
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer - Minimal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-6 pt-4 border-t border-[#E2E8F0]"
          >
            <div className="text-center">
              <p className="text-[#64748B] text-xs">
                © 2025 Ethio Telecom
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simple logo for collapsed state */}
      {!isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2"
        >
          <div className="w-8 h-8 bg-[#8DC63F] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">ET</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Sidebar;