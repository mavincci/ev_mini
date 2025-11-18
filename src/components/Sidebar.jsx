// Sidebar.jsx - Updated to Ethio Telecom Brand Guideline v.1
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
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
  FaGift
} from 'react-icons/fa';

const tabs = [
  { path: '/', icon: FaHome, title: 'Home', description: 'Dashboard' },
  { path: '/mobile', icon: FaMobileAlt, title: 'Mobile', description: 'Prepaid & Postpaid' },
  { path: '/internet', icon: FaWifi, title: 'Internet', description: 'M2M, VPN, VSAT' },
  { path: '/ethio-offer', icon: FaGift, title: 'Ethio Offer', description: 'Packages & Promotions' },
  { path: '/customer-care', icon: FaHeadset, title: 'Customer Care', description: 'Support & FAQ' },
  { path: '/history', icon: FaHistory, title: 'History', description: 'Usage & Billing' },
  { path: '/profile', icon: FaUser, title: 'Profile', description: 'My Account' },
];

const Sidebar = ({ onToggle }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [hoveredTab, setHoveredTab] = useState(null);

  const toggleSidebar = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    onToggle?.(newState);
  };

  return (
    <motion.div
      animate={{ width: isOpen ? 320 : 96 }}
      transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
      className="
        fixed 
        top-4 left-4 
        h-[calc(100vh-2rem)] 
        z-50 
        bg-white 
        border border-gray-200 
        rounded-2xl 
        shadow-lg 
        flex flex-col 
        py-4 
        hidden md:flex 
        overflow-hidden
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 mb-4 flex-shrink-0">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-3"
            >
              <img 
                src="/ethio-telecom-logo.png" 
                alt="Ethio Telecom" 
                className="w-10 h-10 object-contain"
              />
              <div className="leading-tight">
                <h2 className="text-[#231F20] font-bold text-lg tracking-tight">
                  ethio telecom
                </h2>
                <p className="text-[#8DC63F] text-xs font-medium">
                  Connecting Ethiopia
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={toggleSidebar}
          className="
            p-2 
            rounded-xl 
            bg-[#F4F4F4] 
            hover:bg-gray-200 
            transition-all 
            duration-300 
            border border-gray-300 
            group
            flex-shrink-0
          "
          aria-label="Toggle Sidebar"
        >
          <motion.div
            animate={{ rotate: isOpen ? 0 : 180 }}
            transition={{ duration: 0.3 }}
          >
            {isOpen ? (
              <FaChevronLeft className="text-[#231F20] group-hover:text-[#0072BC] text-lg" />
            ) : (
              <FaChevronRight className="text-[#231F20] group-hover:text-[#0072BC] text-lg" />
            )}
          </motion.div>
        </button>
      </div>

      {/* Navigation (Scrollable) */}
      <nav className="flex-1 px-3 space-y-2 overflow-y-auto pb-4">
        {tabs.map((tab, index) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              end
              className="block"
              onMouseEnter={() => setHoveredTab(index)}
              onMouseLeave={() => setHoveredTab(null)}
            >
              {({ isActive }) => (
                <motion.div
                  className={`relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 overflow-hidden group ${
                    isActive 
                      ? 'bg-[#8DC63F] text-white shadow-md' 
                      : 'bg-white hover:bg-[#F4F4F4] text-[#231F20]'
                  }`}
                  whileHover={{ scale: isOpen ? 1.02 : 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveIndicator"
                      className="absolute inset-0 bg-[#8DC63F] rounded-xl"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}

                  {/* Icon */}
                  <div
                    className={`
                      relative z-10 
                      p-2.5 rounded-lg 
                      transition-all duration-300 
                      flex items-center justify-center
                      ${isActive 
                        ? 'bg-white text-[#8DC63F]' 
                        : 'bg-[#8DC63F]/10 text-[#8DC63F] group-hover:bg-[#8DC63F]/20'
                      }
                    `}
                  >
                    <Icon className="text-xl" />
                  </div>

                  {/* Text */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="relative z-10 flex-1 min-w-0"
                      >
                        <span
                          className={`
                            font-bold text-sm block truncate
                            ${isActive ? 'text-white' : 'text-[#231F20] group-hover:text-[#0072BC]'}
                          `}
                        >
                          {tab.title}
                        </span>
                        <p
                          className={`
                            text-xs mt-0.5 truncate
                            ${isActive ? 'text-white/90' : 'text-gray-600 group-hover:text-[#0072BC]/80'}
                          `}
                        >
                          {tab.description}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Hover overlay when collapsed */}
                  {!isOpen && hoveredTab === index && !isActive && (
                    <motion.div
                      className="absolute inset-0 bg-[#8DC63F]/10 rounded-xl"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    />
                  )}
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer - Brand Compliance Note */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-4 pt-3 pb-4 border-t border-gray-200 flex-shrink-0"
          >
            <div className="bg-[#F4F4F4] rounded-xl p-3 text-center">
              <p className="text-[#231F20] text-xs font-medium">
                © 2025 ethio telecom. All rights reserved.
              </p>
              <p className="text-[#8DC63F] text-xs mt-1">
                Powered by Lemon Green Energy
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsed Icon */}
      {!isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 flex-shrink-0"
        >
          <div className="p-3 bg-[#8DC63F] rounded-xl shadow-lg">
            <img src="/ethio-telecom-logo-white.png" alt="ethio" className="w-8 h-8" />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Sidebar;
