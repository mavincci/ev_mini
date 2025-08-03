import React, { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHome, FaBolt, FaQrcode, FaHistory, FaUser } from 'react-icons/fa';

const tabs = [
  { path: '/', icon: <FaHome />, title: 'Home' },
  { path: '/charging-detail', icon: <FaBolt />, title: 'Charging' },
  { path: '/qr-scan', icon: <FaQrcode />, title: 'Scan' },
  { path: '/record', icon: <FaHistory />, title: 'History' },
  { path: '/profile', icon: <FaUser />, title: 'Profile' },
];

const TabBar = () => {
  const tabBarRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  // Scroll Logic for TabBar Visibility
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollThreshold = 100;

      if (Math.abs(currentScrollY - lastScrollY.current) < 10) {
        return;
      }

      if (currentScrollY > lastScrollY.current && currentScrollY > scrollThreshold) {
        if (isVisible) {
          setIsVisible(false);
        }
      } else if (currentScrollY < lastScrollY.current) {
        if (!isVisible) {
          setIsVisible(true);
        }
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={tabBarRef}
          className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center py-2 px-4 bg-white/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-gray-100/50 md:hidden"
          style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)' }}
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          {tabs.map((tab, index) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center p-3 w-1/5 rounded-xl transition-all duration-300 group ${
                  isActive ? 'text-white' : 'text-gray-600 hover:text-emerald-600'
                }`
              }
              aria-label={`Navigate to ${tab.title}`}
              title={tab.title}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute inset-0 flex items-center justify-center"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    >
                      <div className="relative w-full h-full">
                        {/* Main active indicator with curved cutouts */}
                        <div
                          className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl"
                          style={{
                            clipPath: 'path("M10 0 H60 C65 0, 70 5, 70 10 V40 C70 45, 65 50, 60 50 H40 C38 50, 36 48, 36 46 A10 10 0 0 1 26 46 H10 C5 50, 0 45, 0 40 V10 C0 5, 5 0, 10 0 Z")',
                            boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)',
                          }}
                        />
                        {/* Left circular cutout */}
                        <div
                          className="absolute top-0 left-0 w-3 h-3 bg-white/90 rounded-br-full"
                          style={{ transform: 'translate(-50%, -50%)' }}
                        />
                        {/* Right circular cutout */}
                        <div
                          className="absolute top-0 right-0 w-3 h-3 bg-white/90 rounded-bl-full"
                          style={{ transform: 'translate(50%, -50%)' }}
                        />
                      </div>
                    </motion.div>
                  )}
                  <motion.div
                    className={`relative z-10 text-2xl transition-colors duration-200 ${
                      isActive ? 'text-white' : 'text-gray-600 group-hover:text-emerald-600'
                    }`}
                    whileTap={{ scale: 0.85 }}
                    whileHover={{ scale: 1.1 }}
                    animate={{ color: isActive ? '#FFFFFF' : '#4B5563' }}
                    transition={{ duration: 0.2 }}
                  >
                    {tab.icon}
                  </motion.div>
                  <motion.span
                    className={`relative z-10 text-xs font-semibold mt-1 ${
                      isActive ? 'text-white' : 'text-gray-600'
                    }`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.2 }}
                  >
                    {tab.title}
                  </motion.span>
                </>
              )}
            </NavLink>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TabBar;