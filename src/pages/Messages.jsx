import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaComment, 
  FaChevronRight, 
  FaDownload,
  FaBell,
  FaExclamationCircle,
  FaInfoCircle,
  FaCheckCircle,
  FaEnvelope,
  FaSpinner,
  FaEye,
  FaEyeSlash,
  FaTrash,
  FaCheck,
  FaTimes,
  FaFilter
} from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import { 
  miniappGetMessages,
  miniappMarkMessageRead 
} from '../services/api';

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

const MessageOption = ({ message, isActive, onClick, onMarkAsRead }) => {
  const getMessageIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'notification': return <FaBell className="text-[#8DC63F]" />;
      case 'alert': return <FaExclamationCircle className="text-red-500" />;
      case 'info': return <FaInfoCircle className="text-blue-500" />;
      case 'success': return <FaCheckCircle className="text-green-500" />;
      default: return <FaEnvelope className="text-gray-500" />;
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <motion.button
      key={message.id}
      onClick={onClick}
      className={`relative w-full bg-white rounded-xl p-4 flex items-center justify-between cursor-pointer transition-all duration-300
        ${isActive ? 'ring-2 ring-[#8DC63F] shadow-md' : 'hover:bg-gray-50'}`}
      variants={itemVariants}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center w-full space-x-4">
        <div className={`flex-shrink-0 p-2 rounded-lg ${isActive ? 'bg-[#8DC63F]' : 'bg-gray-100'}`}>
          <span className={isActive ? 'text-white' : 'text-gray-600'}>
            {getMessageIcon(message.message_type)}
          </span>
        </div>
        <div className="flex-1 text-left min-w-0">
          <div className="flex items-start justify-between mb-1">
            <p className={`text-sm font-semibold truncate ${isActive ? 'text-[#8DC63F]' : 'text-gray-800'}`}>
              {message.title}
            </p>
            <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
              {formatTime(message.created_at)}
            </span>
          </div>
          <p className="text-xs text-gray-600 line-clamp-2">{message.preview}</p>
          <div className="flex items-center mt-1">
            <span className={`text-xs px-2 py-1 rounded-full mr-2 ${
              message.message_type === 'notification' ? 'bg-[#8DC63F]/10 text-[#8DC63F]' :
              message.message_type === 'alert' ? 'bg-red-100 text-red-800' :
              message.message_type === 'info' ? 'bg-blue-100 text-blue-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {message.message_type || 'Message'}
            </span>
          </div>
        </div>
        {!message.is_read && (
          <div className="flex flex-col items-end space-y-1">
            <span className="bg-[#8DC63F] text-white text-xs font-medium rounded-full w-2 h-2"></span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMarkAsRead(message.id);
              }}
              className="text-xs text-gray-500 hover:text-[#8DC63F] transition-colors"
              title="Mark as read"
            >
              <FaEyeSlash size={12} />
            </button>
          </div>
        )}
        <FaChevronRight className={`text-gray-500 ${isActive ? 'text-[#8DC63F]' : ''}`} />
      </div>
    </motion.button>
  );
};

const Messages = () => {
  const [activeMessage, setActiveMessage] = useState(null);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [bulkAction, setBulkAction] = useState(null); // mark-all, delete-all

  useEffect(() => {
    fetchMessages();
  }, [filter]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = filter === 'unread' ? { unread_only: true } : {};
      const response = await miniappGetMessages(params);
      
      if (response.data.success) {
        setMessages(response.data.messages || []);
        setUnreadCount(response.data.unread_count || 0);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
      setError(err.response?.data?.error || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (messageId = null) => {
    try {
      if (messageId) {
        // Mark single message as read
        await miniappMarkMessageRead({ message_id: messageId });
        
        // Update local state
        setMessages(prev => prev.map(msg => 
          msg.id === messageId ? { ...msg, is_read: true } : msg
        ));
        
        // If active message is the one being marked, update it
        if (activeMessage?.id === messageId) {
          setActiveMessage(prev => ({ ...prev, is_read: true }));
        }
        
        // Update unread count
        setUnreadCount(prev => Math.max(0, prev - 1));
      } else {
        // Mark all messages as read
        await miniappMarkMessageRead({ mark_all: true });
        
        // Update all messages in local state
        setMessages(prev => prev.map(msg => ({ ...msg, is_read: true })));
        
        // Update active message if exists
        if (activeMessage) {
          setActiveMessage(prev => ({ ...prev, is_read: true }));
        }
        
        // Reset unread count
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Error marking message as read:', err);
      alert('Failed to mark message as read. Please try again.');
    }
  };

  const handleDownloadMessage = (message) => {
    if (!message) return;
    
    const doc = new jsPDF();
    
    // Header with brand color
    doc.setFillColor(141, 198, 63); // #8DC63F
    doc.rect(0, 0, 210, 30, 'F');
    
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text('Message Details', 20, 20);
    
    // Content
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Title: ${message.title}`, 20, 50);
    doc.text(`Type: ${message.message_type || 'General'}`, 20, 60);
    doc.text(`Date: ${new Date(message.created_at).toLocaleString()}`, 20, 70);
    doc.text(`Status: ${message.is_read ? 'Read' : 'Unread'}`, 20, 80);
    
    doc.text('Preview:', 20, 95);
    doc.setFontSize(11);
    const previewLines = doc.splitTextToSize(message.preview || '', 170);
    doc.text(previewLines, 20, 105);
    
    doc.text('Details:', 20, 125);
    const detailsLines = doc.splitTextToSize(message.details || '', 170);
    doc.text(detailsLines, 20, 135);
    
    // Footer
    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128);
    doc.text('Generated by EcoCharge - EV Charging Management System', 20, 280);
    
    doc.save(`message_${message.id}.pdf`);
  };

  const filteredMessages = messages.filter(message => {
    if (filter === 'unread') return !message.is_read;
    if (filter === 'read') return message.is_read;
    return true; // 'all'
  });

  const getMessageTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'notification': return 'bg-[#8DC63F]';
      case 'alert': return 'bg-red-500';
      case 'info': return 'bg-blue-500';
      case 'success': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleBulkAction = async () => {
    if (bulkAction === 'mark-all') {
      await handleMarkAsRead(); // Mark all as read
      setBulkAction(null);
    }
    // Add delete-all functionality if needed
  };

  if (loading && messages.length === 0) {
    return (
      <motion.div
        className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-[#8DC63F] flex items-center justify-center mx-auto mb-4">
            <FaSpinner className="text-white text-2xl animate-spin" />
          </div>
          <p className="text-lg font-medium text-gray-700">Loading messages...</p>
        </div>
      </motion.div>
    );
  }

  if (error && messages.length === 0) {
    return (
      <motion.div
        className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <FaTimes className="text-red-500 text-2xl" />
          </div>
          <p className="text-lg font-medium text-gray-700 mb-2">Error Loading Messages</p>
          <p className="text-sm text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchMessages}
            className="bg-[#8DC63F] text-white py-2 px-6 rounded-lg font-medium hover:bg-[#7ab52f] transition-colors"
          >
            Retry
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 px-4 py-8 sm:px-6 lg:px-8 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-6xl mx-auto w-full">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2 text-center">
            Messages & Notifications
          </h1>
          <p className="text-gray-600 text-center">
            Stay updated with charging sessions, payments, and important alerts
          </p>
        </div>

        <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-lg bg-[#8DC63F]/10 flex items-center justify-center mr-3">
                <FaBell className="text-[#8DC63F]" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Messages</p>
                <p className="text-xl font-bold text-gray-800">{messages.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center mr-3">
                <FaEnvelope className="text-red-500" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Unread Messages</p>
                <p className="text-xl font-bold text-gray-800">{unreadCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mr-3">
                <FaCheckCircle className="text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Read Messages</p>
                <p className="text-xl font-bold text-gray-800">{messages.length - unreadCount}</p>
              </div>
            </div>
          </div>
        </div>

        <motion.div
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
          variants={itemVariants}
        >
          <div className="flex flex-col lg:flex-row">
            {/* Message List Sidebar */}
            <div className="w-full lg:w-1/3 border-r border-gray-200">
              <div className="p-4 bg-gray-50 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-gray-800">Messages</h2>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => handleMarkAsRead()}
                      className="text-xs bg-[#8DC63F] text-white px-3 py-1 rounded-lg hover:bg-[#7ab52f] transition-colors flex items-center"
                    >
                      <FaCheck className="mr-1" size={10} />
                      Mark All Read
                    </button>
                  )}
                </div>
                
                {/* Filter Tabs */}
                <div className="flex space-x-1 mb-3">
                  <button
                    onClick={() => setFilter('all')}
                    className={`flex-1 px-3 py-1 rounded-lg text-sm font-medium ${filter === 'all' ? 'bg-[#8DC63F] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setFilter('unread')}
                    className={`flex-1 px-3 py-1 rounded-lg text-sm font-medium ${filter === 'unread' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    Unread
                  </button>
                  <button
                    onClick={() => setFilter('read')}
                    className={`flex-1 px-3 py-1 rounded-lg text-sm font-medium ${filter === 'read' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    Read
                  </button>
                </div>
              </div>

              {/* Messages List */}
              <div className="h-[500px] overflow-y-auto p-2">
                {filteredMessages.length === 0 ? (
                  <div className="text-center p-8">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                      <FaEnvelope className="text-gray-400 text-xl" />
                    </div>
                    <p className="font-medium text-gray-700 mb-2">
                      {filter === 'unread' ? 'No unread messages' : 
                       filter === 'read' ? 'No read messages' : 'No messages yet'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {filter === 'unread' ? 'All messages are read' : 'You will receive notifications here'}
                    </p>
                  </div>
                ) : (
                  <AnimatePresence>
                    {filteredMessages.map((message) => (
                      <MessageOption
                        key={message.id}
                        message={message}
                        isActive={activeMessage?.id === message.id}
                        onClick={() => {
                          setActiveMessage(message);
                          // Auto-mark as read when opening
                          if (!message.is_read) {
                            handleMarkAsRead(message.id);
                          }
                        }}
                        onMarkAsRead={handleMarkAsRead}
                      />
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </div>

            {/* Message Details Panel */}
            <div className="w-full lg:w-2/3">
              <div className="p-6 bg-gray-50 h-full">
                {activeMessage ? (
                  <motion.div
                    key={activeMessage.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-full flex flex-col"
                  >
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <div className="flex items-center mb-2">
                          <div className={`w-3 h-3 rounded-full ${getMessageTypeColor(activeMessage.message_type)} mr-2`}></div>
                          <h2 className="text-xl font-bold text-gray-800">{activeMessage.title}</h2>
                        </div>
                        <p className="text-sm text-gray-600">
                          {formatDateTime(activeMessage.created_at)}
                          {activeMessage.message_type && (
                            <span className="ml-2 px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                              {activeMessage.message_type}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        {!activeMessage.is_read && (
                          <button
                            onClick={() => handleMarkAsRead(activeMessage.id)}
                            className="text-sm bg-[#8DC63F] text-white px-3 py-1 rounded-lg hover:bg-[#7ab52f] transition-colors flex items-center"
                            title="Mark as read"
                          >
                            <FaEye className="mr-1" />
                            Mark Read
                          </button>
                        )}
                        <button
                          onClick={() => handleDownloadMessage(activeMessage)}
                          className="text-sm bg-[#0072BC] text-white px-3 py-1 rounded-lg hover:bg-[#0061a0] transition-colors flex items-center"
                          title="Download as PDF"
                        >
                          <FaDownload className="mr-1" />
                          Download
                        </button>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-gray-200 flex-1 mb-4">
                      <h3 className="font-semibold text-gray-800 mb-3 text-lg">Message Details</h3>
                      <div className="prose max-w-none">
                        <p className="text-gray-700 mb-6 leading-relaxed">{activeMessage.details || activeMessage.preview}</p>
                        
                        {activeMessage.message_type === 'notification' && (
                          <div className="bg-[#8DC63F]/5 p-4 rounded-lg border border-[#8DC63F]/20">
                            <p className="text-sm text-[#8DC63F] font-medium">Notification Information</p>
                            <p className="text-xs text-gray-600 mt-1">
                              This is an automated notification from the charging system.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl">
                      <h4 className="font-medium text-gray-800 mb-2">Message Actions</h4>
                      <div className="flex space-x-3">
                        <button
                          onClick={() => handleMarkAsRead(activeMessage.id)}
                          className="px-4 py-2 rounded-lg font-medium flex items-center"
                          style={{ 
                            backgroundColor: activeMessage.is_read ? '#F3F4F6' : '#8DC63F',
                            color: activeMessage.is_read ? '#6B7280' : '#FFFFFF'
                          }}
                          disabled={activeMessage.is_read}
                        >
                          {activeMessage.is_read ? (
                            <>
                              <FaCheck className="mr-2" />
                              Already Read
                            </>
                          ) : (
                            <>
                              <FaEye className="mr-2" />
                              Mark as Read
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleDownloadMessage(activeMessage)}
                          className="px-4 py-2 rounded-lg font-medium bg-[#0072BC] text-white hover:bg-[#0061a0] transition-colors flex items-center"
                        >
                          <FaDownload className="mr-2" />
                          Download PDF
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8">
                    <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                      <FaComment className="text-gray-400 text-2xl" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Select a Message</h3>
                    <p className="text-gray-600 max-w-md">
                      Choose a message from the list to view its details, mark it as read, or download it as a PDF.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Help Section */}
        <motion.div 
          className="mt-6 bg-white rounded-xl shadow p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-10 h-10 rounded-lg bg-[#8DC63F]/10 flex items-center justify-center mx-auto mb-3">
                <FaBell className="text-[#8DC63F]" />
              </div>
              <h4 className="font-medium text-gray-800 mb-1">Notifications</h4>
              <p className="text-sm text-gray-600">Charging updates, payments, and system alerts</p>
            </div>
            
            <div className="text-center">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mx-auto mb-3">
                <FaEnvelope className="text-blue-500" />
              </div>
              <h4 className="font-medium text-gray-800 mb-1">Messages</h4>
              <p className="text-sm text-gray-600">Support responses and important communications</p>
            </div>
            
            <div className="text-center">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center mx-auto mb-3">
                <FaCheckCircle className="text-green-500" />
              </div>
              <h4 className="font-medium text-gray-800 mb-1">Manage</h4>
              <p className="text-sm text-gray-600">Mark as read, filter, and download messages</p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Messages;