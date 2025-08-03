import React, { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaBolt, FaQrcode, FaHistory, FaUser, FaBars, FaTimes } from 'react-icons/fa';
import { gsap } from 'gsap';

const tabs = [
  { path: '/', icon: <FaHome />, title: 'Home' },
  { path: '/charging-detail', icon: <FaBolt />, title: 'Charging' },
  { path: '/qr-scan', icon: <FaQrcode />, title: 'Scan QR' },
  { path: '/record', icon: <FaHistory />, title: 'History' },
  { path: '/profile', icon: <FaUser />, title: 'Profile' },
];

const Sidebar = ({ onToggle }) => {
  const [isOpen, setIsOpen] = useState(false);
  const sidebarRef = useRef(null);

  // GSAP animation for sidebar width
  useEffect(() => {
    if (isOpen) {
      gsap.to(sidebarRef.current, { width: '256px', duration: 0.4, ease: 'power3.out' });
    } else {
      gsap.to(sidebarRef.current, { width: '80px', duration: 0.4, ease: 'power3.out' });
    }
    // Inform parent about the new state
    if (onToggle) {
      onToggle(isOpen);
    }
  }, [isOpen, onToggle]);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div
      ref={sidebarRef}
      className="fixed top-4 left-4 h-[calc(100vh-2rem)] z-50 bg-white/10 backdrop-blur-2xl border border-slate-950/20 rounded-2xl shadow-xl flex flex-col items-center py-6 hidden md:flex"
      style={{ width: isOpen ? '256px' : '80px' }}
    >
      <button
        onClick={toggleSidebar}
        className="p-3 mb-10 rounded-full text-slate-950 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-teal-300 transition-all duration-200 ease-in-out"
        aria-label="Toggle Sidebar"
      >
        {isOpen ? (
          <FaTimes className="text-2xl text-slate-950" />
        ) : (
          <FaBars className="text-2xl text-slate-950" />
        )}
      </button>

      <nav className="flex flex-col gap-3 w-full px-3">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              `relative flex items-center ${isOpen ? 'justify-start' : 'justify-center'} gap-4 py-3 px-4 rounded-xl transition-all duration-300 ease-out group ${
                isActive ? 'text-white' : 'text-slate-950'
              }`
            }
            aria-label={`Navigate to ${tab.title}`}
            title={tab.title}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="activeSidebarIndicator"
                    className="absolute inset-0 rounded-xl bg-slate-950 shadow-[0_0_8px_2px_rgba(45,212,191,0.3),0_0_8px_2px_rgba(134,239,172,0.3)]"
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  />
                )}
                <motion.div
                  className={`relative z-10 text-xl transition-colors duration-300 ease-out ${
                    isActive ? 'text-white' : 'text-slate-950 group-hover:text-green-200'
                  }`}
                  whileTap={{ scale: 0.9 }}
                  animate={{ scale: isActive ? 1.1 : 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {tab.icon}
                </motion.div>
                {isOpen && (
                  <motion.span
                    className={`relative z-10 text-lg font-semibold whitespace-nowrap ${
                      isActive ? 'text-white' : 'text-slate-950 group-hover:text-green-200'
                    }`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15, duration: 0.2 }}
                  >
                    {tab.title}
                  </motion.span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;