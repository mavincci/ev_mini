import React, { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaBolt, FaQrcode, FaHistory, FaUser } from 'react-icons/fa';
import { gsap } from 'gsap';

const tabs = [
  { path: '/', icon: <FaHome />, title: 'Home' },
  { path: '/charging-detail', icon: <FaBolt />, title: 'Charging' },
  { path: '/qr-scan', icon: <FaQrcode />, title: 'Scan QR' },
  { path: '/record', icon: <FaHistory />, title: 'History' },
  { path: '/profile', icon: <FaUser />, title: 'Profile' },
];

const BottomNav = () => {
  const bottomNavRef = useRef(null);
  const initialLoadHandled = useRef(false);

  // Initial animation for the bottom nav on mount
  useEffect(() => {
    if (!initialLoadHandled.current) {
      gsap.fromTo(
        bottomNavRef.current,
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.2 }
      );
      initialLoadHandled.current = true;
    }
  }, []);

  return (
    <motion.div
      ref={bottomNavRef}
      className="fixed bottom-4 left-4 right-4 z-50 flex justify-between items-center p-3 bg-white/10 backdrop-blur-2xl border border-slate-950/20 rounded-full shadow-xl md:hidden"
    >
      {tabs.map((tab) => (
        <NavLink
          key={tab.path}
          to={tab.path}
          className={({ isActive }) =>
            `relative flex items-center justify-center p-3 rounded-full transition-all duration-300 ease-out group ${
              isActive ? 'text-white' : 'text-slate-950'
            }`
          }
          aria-label={`Maps to ${tab.title}`}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 rounded-full bg-slate-950 shadow-[0_0_8px_2px_rgba(45,212,191,0.3),0_0_8px_2px_rgba(134,239,172,0.3)]"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                />
              )}
              <motion.div
                className={`relative z-10 text-xl transition-colors duration-300 ease-out ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-950 group-hover:text-green-200'
                }`}
                whileTap={{ scale: 0.95 }}
                animate={{ scale: isActive ? 1.1 : 1 }}
                transition={{ duration: 0.2 }}
              >
                {tab.icon}
              </motion.div>
            </>
          )}
        </NavLink>
      ))}
    </motion.div>
  );
};

export default BottomNav;