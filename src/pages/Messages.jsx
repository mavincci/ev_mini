import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaComment, FaChevronRight, FaDownload } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';

const Messages = () => {
  const navigate = useNavigate();
  const [activeMessage, setActiveMessage] = useState('msg1');

  // Sample messages data for an EV charging app
  const messages = [
    {
      id: 'msg1',
      title: 'Charging Complete',
      preview: 'Your vehicle at Station #123 is fully charged.',
      time: '10:30 AM',
      unread: true,
      onClick: (navigate) => navigate('/messages/1'),
      details: 'Your vehicle at Station #123 has completed charging. Total energy consumed: 15 kWh. Cost: 50.00 ETB.',
    },
    {
      id: 'msg2',
      title: 'Support: Billing Issue',
      preview: 'Our team has resolved your payment query.',
      time: 'Yesterday',
      unread: false,
      onClick: (navigate) => navigate('/messages/2'),
      details: 'Your payment issue has been resolved. The charge of 35.50 ETB has been processed successfully.',
    },
    {
      id: 'msg3',
      title: 'Station Update',
      preview: 'New charging station added near you!',
      time: '2 days ago',
      unread: true,
      onClick: (navigate) => navigate('/messages/3'),
      details: 'A new charging station has been added at Meskel Square. Visit now to enjoy fast charging!',
    },
  ];

  const handleDownloadMessage = (message) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Message Details', 20, 20);
    doc.setFontSize(12);
    doc.text(`Title: ${message.title}`, 20, 40);
    doc.text(`Time: ${message.time}`, 20, 50);
    doc.text(`Preview: ${message.preview}`, 20, 60);
    doc.text(`Details: ${message.details}`, 20, 70, { maxWidth: 160 });
    doc.save(`message_${message.id}.pdf`);
  };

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

  const MessageOption = ({ message, isActive, onClick }) => (
    <motion.button
      key={message.id}
      onClick={onClick}
      className={`relative w-full bg-white rounded-xl p-4 flex items-center justify-between cursor-pointer transition-all duration-300
        ${isActive ? 'ring-2 ring-lime-300 shadow-md' : 'hover:bg-gray-50'}`}
      variants={itemVariants}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center w-full space-x-4">
        <div className={`flex-shrink-0 p-2 rounded-lg ${isActive ? 'bg-lime-100' : 'bg-gray-100'}`}>
          <FaComment className={isActive ? 'text-lime-600' : 'text-gray-600'} />
        </div>
        <div className="flex-1 text-left">
          <p className={`text-lg font-semibold ${isActive ? 'text-lime-600' : 'text-gray-800'}`}>
            {message.title}
          </p>
          <p className="text-sm text-gray-600 line-clamp-2">{message.preview}</p>
          <p className="text-xs text-gray-500">{message.time}</p>
        </div>
        {message.unread && (
          <span className="bg-lime-100 text-lime-800 text-xs font-medium rounded-full px-2 py-1">
            New
          </span>
        )}
        <FaChevronRight className={`text-gray-500 ${isActive ? 'text-lime-600' : ''}`} />
      </div>
    </motion.button>
  );

  return (
    <motion.div
      className="min-h-screen bg-gray-100 px-4 py-8 sm:px-6 lg:px-8 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-8 text-center">
        Messages
      </h1>

      <div className="max-w-4xl mx-auto w-full">
        <motion.div
          className="bg-white rounded-2xl shadow-lg p-6"
          variants={itemVariants}
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Message List */}
            <nav className="w-full md:w-1/3 flex flex-col gap-3">
              {messages.map((message) => (
                <MessageOption
                  key={message.id}
                  message={message}
                  isActive={activeMessage === message.id}
                  onClick={() => {
                    setActiveMessage(message.id);
                    message.onClick(navigate);
                  }}
                />
              ))}
            </nav>

            {/* Message Content Area */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMessage}
                className="w-full md:w-2/3 flex flex-col"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div className="p-4 bg-gray-50 rounded-xl">
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    {messages.find((msg) => msg.id === activeMessage)?.title || 'Select a message'}
                  </h2>
                  <p className="text-gray-600 text-sm mb-4">
                    {messages.find((msg) => msg.id === activeMessage)?.details ||
                      'Choose a message from the list to view details.'}
                  </p>
                  {activeMessage && (
                    <motion.div
                      className="bg-white p-4 rounded-xl shadow-sm"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                    >
                      <p className="text-gray-800 font-medium">
                        {messages.find((msg) => msg.id === activeMessage)?.title}
                      </p>
                      <p className="text-gray-600 text-sm mt-1">
                        {messages.find((msg) => msg.id === activeMessage)?.details}
                      </p>
                      <p className="text-gray-500 text-xs mt-2">
                        Received: {messages.find((msg) => msg.id === activeMessage)?.time}
                      </p>
                      <motion.button
                        onClick={() => handleDownloadMessage(messages.find((msg) => msg.id === activeMessage))}
                        className="mt-4 inline-flex items-center bg-lime-300 text-white px-4 py-2 rounded-lg font-medium hover:bg-lime-400 transition-all duration-300"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <FaDownload className="mr-2" />
                        Download Message
                      </motion.button>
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

export default Messages;