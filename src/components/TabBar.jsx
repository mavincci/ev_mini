// TabBar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaBolt, FaQrcode, FaHistory, FaUser } from 'react-icons/fa';

const tabs = [
  { path: '/', icon: FaHome, label: 'Home' },
  { path: '/charging-detail', icon: FaBolt, label: 'Charging' },
  { path: '/qr-scan', icon: FaQrcode, label: 'Scan' },
  { path: '/record', icon: FaHistory, label: 'History' },
  { path: '/profile', icon: FaUser, label: 'Profile' },
];

const TabBar = () => {
  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      exit={{ y: 100 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed bottom-6 left-4 right-4 z-50 md:hidden"
    >
      <div className="relative mx-auto max-w-md">
        {/* Glass Background */}
        <div className="absolute inset-0 bg-white/20 backdrop-blur-3xl rounded-full shadow-2xl border border-white/30" />

        {/* Active Indicator (Floating Pill) */}
        <motion.div
          layoutId="mobileActiveTab"
          className="absolute inset-0 m-2 bg-gradient-to-r from-emerald-500 to-lime-600 rounded-full shadow-2xl"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />

        {/* Tabs */}
        <div className="relative flex justify-around items-center py-4 px-6">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                end
                className="relative z-10 flex flex-col items-center gap-1 flex-1"
              >
                {({ isActive }) => (
                  <>
                    <motion.div
                      animate={{
                        scale: isActive ? 1.2 : 1,
                        y: isActive ? -8 : 0,
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                      className="text-2xl"
                    >
                      <Icon className={isActive ? "text-white drop-shadow-lg" : "text-white/70"} />
                    </motion.div>

                    <motion.span
                      animate={{
                        opacity: isActive ? 1 : 0.7,
                        scale: isActive ? 1.1 : 0.9,
                      }}
                      className="text-xs font-medium text-white tracking-wide"
                    >
                      {tab.label}
                    </motion.span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default TabBar;