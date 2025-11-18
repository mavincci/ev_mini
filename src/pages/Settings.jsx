import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUserCircle, FaCreditCard, FaBell, FaCog, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const settingsItems = [
  {
    id: 'account',
    icon: <FaUserCircle className="text-2xl" />,
    title: 'Account Details',
    description: 'Manage your profile and account information.',
    onClick: (navigate) => navigate('/settings/account'),
  },
  {
    id: 'payment',
    icon: <FaCreditCard className="text-2xl" />,
    title: 'Payment Methods',
    description: 'Add or update your payment options.',
    onClick: (navigate) => navigate('/settings/payment'),
  },
  {
    id: 'notifications',
    icon: <FaBell className="text-2xl" />,
    title: 'Notifications',
    description: 'Customize your notification preferences.',
    onClick: (navigate) => navigate('/settings/notifications'),
    badge: '2',
  },
  {
    id: 'preferences',
    icon: <FaCog className="text-2xl" />,
    title: 'App Preferences',
    description: 'Adjust app settings and preferences.',
    onClick: (navigate) => navigate('/settings/preferences'),
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 10, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const SettingsOption = ({ option, isActive, onClick }) => (
  <motion.button
    key={option.id}
    onClick={onClick}
    className={`relative w-full bg-white rounded-xl p-4 flex items-center justify-between cursor-pointer transition-all duration-300
      ${isActive ? 'ring-2 ring-lime-300 shadow-md' : 'hover:bg-gray-50'}`}
    variants={itemVariants}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    <div className="flex items-center w-full space-x-4">
      <div className={`flex-shrink-0 p-2 rounded-lg ${isActive ? 'bg-lime-100' : 'bg-gray-100'}`}>
        <span className={isActive ? 'text-lime-600' : 'text-gray-600'}>
          {option.icon}
        </span>
      </div>
      <div className="flex-1 text-left">
        <p className={`text-lg font-semibold ${isActive ? 'text-lime-600' : 'text-gray-800'}`}>
          {option.title}
        </p>
        <p className="text-sm text-gray-600 line-clamp-2">{option.description}</p>
      </div>
      {option.badge && (
        <span className="bg-lime-100 text-lime-800 text-xs font-medium rounded-full px-2 py-1">
          {option.badge}
        </span>
      )}
      <FaChevronRight className={`text-gray-500 ${isActive ? 'text-lime-600' : ''}`} />
    </div>
  </motion.button>
);

const Settings = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('account');

  return (
    <motion.div
      className="min-h-screen bg-gray-100 px-4 py-8 sm:px-6 lg:px-8 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-8 text-center">
        Settings
      </h1>

      <div className="max-w-4xl mx-auto w-full">
        <motion.div
          className="bg-white rounded-2xl shadow-lg p-6"
          variants={itemVariants}
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Settings Options List */}
            <nav className="w-full md:w-1/3 flex flex-col gap-3">
              {settingsItems.map((item) => (
                <SettingsOption
                  key={item.id}
                  option={item}
                  isActive={activeSection === item.id}
                  onClick={() => {
                    setActiveSection(item.id);
                    item.onClick(navigate);
                  }}
                />
              ))}
            </nav>

            {/* Settings Content Area */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                className="w-full md:w-2/3 flex flex-col"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div className="p-4 bg-gray-50 rounded-xl">
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    {settingsItems.find((item) => item.id === activeSection)?.title}
                  </h2>
                  <p className="text-gray-600 text-sm mb-4">
                    {settingsItems.find((item) => item.id === activeSection)?.description}
                  </p>
                  {activeSection === 'account' && (
                    <motion.div
                      className="bg-white p-4 rounded-xl shadow-sm"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                    >
                      <p className="font-semibold text-gray-800">Account Information</p>
                      <p className="text-gray-600 text-sm mt-1">Update your profile details, email, and password.</p>
                    </motion.div>
                  )}
                  {activeSection === 'payment' && (
                    <motion.div
                      className="bg-white p-4 rounded-xl shadow-sm"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                    >
                      <p className="font-semibold text-gray-800">Payment Methods</p>
                      <p className="text-gray-600 text-sm mt-1">Manage your saved cards and payment options.</p>
                    </motion.div>
                  )}
                  {activeSection === 'notifications' && (
                    <motion.div
                      className="bg-white p-4 rounded-xl shadow-sm"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                    >
                      <p className="font-semibold text-gray-800">Notifications</p>
                      <p className="text-gray-600 text-sm mt-1">Configure your notification settings for alerts and updates.</p>
                    </motion.div>
                  )}
                  {activeSection === 'preferences' && (
                    <motion.div
                      className="bg-white p-4 rounded-xl shadow-sm"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                    >
                      <p className="font-semibold text-gray-800">App Preferences</p>
                      <p className="text-gray-600 text-sm mt-1">Customize app behavior and appearance.</p>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Settings;