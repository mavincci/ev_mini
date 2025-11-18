import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaQuestionCircle, FaPhone, FaComment, FaBook, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

// Centralized data for support options
const supportOptions = [
  {
    id: 'faqs',
    icon: <FaQuestionCircle className="text-2xl" />,
    title: 'FAQs',
    description: 'Find answers to common questions about charging, billing, and more.',
    onClick: (navigate) => navigate('/support/faqs'),
  },
  {
    id: 'contact',
    icon: <FaPhone className="text-2xl" />,
    title: 'Contact Support',
    description: 'Reach our support team via phone or email.',
    onClick: (navigate) => navigate('/support/contact'),
  },
  {
    id: 'live-chat',
    icon: <FaComment className="text-2xl" />,
    title: 'Live Chat',
    description: 'Chat with a support agent in real-time.',
    onClick: (navigate) => navigate('/support/live-chat'),
    badge: 'Available',
  },
  {
    id: 'guides',
    icon: <FaBook className="text-2xl" />,
    title: 'User Guides',
    description: 'Access detailed guides on using the app and chargers.',
    onClick: (navigate) => navigate('/support/guides'),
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

const SupportOption = ({ option, isActive, onClick }) => (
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

const Support = () => {
  const navigate = useNavigate();
  const [activeOption, setActiveOption] = useState('faqs');

  return (
    <motion.div
      className="min-h-screen bg-gray-100 px-4 py-8 sm:px-6 lg:px-8 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-8 text-center">
        Help & Support
      </h1>

      <div className="max-w-4xl mx-auto w-full">
        <motion.div
          className="bg-white rounded-2xl shadow-lg p-6"
          variants={itemVariants}
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Support Options List */}
            <nav className="w-full md:w-1/3 flex flex-col gap-3">
              {supportOptions.map((option) => (
                <SupportOption
                  key={option.id}
                  option={option}
                  isActive={activeOption === option.id}
                  onClick={() => {
                    setActiveOption(option.id);
                    option.onClick(navigate);
                  }}
                />
              ))}
            </nav>

            {/* Support Content Area */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeOption}
                className="w-full md:w-2/3 flex flex-col"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div className="p-4 bg-gray-50 rounded-xl">
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    {supportOptions.find((opt) => opt.id === activeOption)?.title}
                  </h2>
                  <p className="text-gray-600 text-sm mb-4">
                    {supportOptions.find((opt) => opt.id === activeOption)?.description}
                  </p>
                  {activeOption === 'contact' && (
                    <motion.div
                      className="bg-white p-4 rounded-xl shadow-sm"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                    >
                      <p className="font-semibold text-gray-800">Customer Support</p>
                      <p className="text-gray-600 text-sm mt-1">Phone: +1-800-555-1234</p>
                      <p className="text-gray-600 text-sm">Email: support@evchargeapp.com</p>
                      <p className="text-gray-500 text-xs mt-2">Available 24/7 for assistance with charging, billing, or app issues.</p>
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

export default Support;