import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaQuestionCircle, 
  FaPhone, 
  FaComment, 
  FaBook, 
  FaChevronRight,
  FaTicketAlt,
  FaHistory,
  FaPlus,
  FaSpinner,
  FaCheck,
  FaExclamationTriangle,
  FaEnvelope,
  FaTag,
  FaClock,
  FaUser,
  FaPaperclip,
  FaTrash,
  FaFilter
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { 
  miniappCreateSupportTicket, 
  miniappGetSupportTickets,
  miniappGetFeedback,
  miniappSubmitFeedback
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

const SupportOption = ({ option, isActive, onClick, badge }) => (
  <motion.button
    key={option.id}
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
          {option.icon}
        </span>
      </div>
      <div className="flex-1 text-left">
        <p className={`text-lg font-semibold ${isActive ? 'text-[#8DC63F]' : 'text-gray-800'}`}>
          {option.title}
        </p>
        <p className="text-sm text-gray-600 line-clamp-2">{option.description}</p>
      </div>
      {badge && (
        <span className="bg-[#8DC63F] text-white text-xs font-medium rounded-full px-2 py-1">
          {badge}
        </span>
      )}
      <FaChevronRight className={`text-gray-500 ${isActive ? 'text-[#8DC63F]' : ''}`} />
    </div>
  </motion.button>
);

const FAQsSection = () => {
  const faqs = [
    {
      question: "How do I start a charging session?",
      answer: "Scan the QR code at the charging station, select your connector, and tap 'Start Charging'."
    },
    {
      question: "How is charging cost calculated?",
      answer: "Cost = (Energy consumed × Electricity rate) + Service fee + Parking fee (if applicable)."
    },
    {
      question: "What should I do if charging doesn't start?",
      answer: "1. Check your wallet balance 2. Ensure proper connector connection 3. Contact support if issue persists."
    },
    {
      question: "How can I top up my wallet?",
      answer: "Go to Wallet section, enter amount, and follow the payment instructions."
    },
    {
      question: "Can I stop charging remotely?",
      answer: "Yes, go to Active Sessions and tap 'Stop Charging' to end the session."
    }
  ];

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-[#0072BC] to-[#8DC63F] p-4 rounded-xl text-white">
        <h3 className="text-lg font-bold mb-2">Frequently Asked Questions</h3>
        <p className="text-sm opacity-90">Find quick answers to common questions</p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl p-4 border border-gray-200"
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#8DC63F] flex items-center justify-center">
                <span className="text-white font-bold">?</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800 mb-1">{faq.question}</h4>
                <p className="text-sm text-gray-600">{faq.answer}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
        <h4 className="font-semibold text-blue-800 mb-2">Need more help?</h4>
        <p className="text-sm text-blue-700">
          Can't find the answer? Try searching our knowledge base or contact our support team for assistance.
        </p>
      </div>
    </div>
  );
};

const ContactSection = ({ onCreateTicket, loading }) => {
  const [formData, setFormData] = useState({
    ticket_type: 'contact',
    subject: '',
    description: '',
    priority: 'medium'
  });
  const [attachments, setAttachments] = useState([]);
  const [submitStatus, setSubmitStatus] = useState({ type: '', message: '' });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + attachments.length > 3) {
      alert('Maximum 3 attachments allowed');
      return;
    }
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.description.trim()) {
      setSubmitStatus({ type: 'error', message: 'Please fill in all required fields' });
      return;
    }

    try {
      setSubmitStatus({ type: 'loading', message: 'Creating support ticket...' });
      await onCreateTicket(formData);
      
      setSubmitStatus({ type: 'success', message: 'Support ticket created successfully!' });
      setFormData({
        ticket_type: 'contact',
        subject: '',
        description: '',
        priority: 'medium'
      });
      setAttachments([]);
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSubmitStatus({ type: '', message: '' });
      }, 5000);
    } catch (error) {
      setSubmitStatus({ type: 'error', message: 'Failed to create support ticket' });
    }
  };

  const ticketTypes = [
    { value: 'faq', label: 'FAQ Question' },
    { value: 'contact', label: 'General Contact' },
    { value: 'live-chat', label: 'Live Chat Request' },
    { value: 'guide', label: 'User Guide' }
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800' },
    { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-800' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {submitStatus.message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl ${submitStatus.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 
                     submitStatus.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-blue-50 text-blue-800 border border-blue-200'}`}
        >
          <div className="flex items-center">
            {submitStatus.type === 'loading' && <FaSpinner className="animate-spin mr-2" />}
            {submitStatus.type === 'success' && <FaCheck className="mr-2" />}
            {submitStatus.type === 'error' && <FaExclamationTriangle className="mr-2" />}
            <span>{submitStatus.message}</span>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaTag className="inline mr-2" />
            Ticket Type *
          </label>
          <select
            name="ticket_type"
            value={formData.ticket_type}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
            required
          >
            {ticketTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaClock className="inline mr-2" />
            Priority *
          </label>
          <div className="flex space-x-2">
            {priorities.map(priority => (
              <button
                key={priority.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, priority: priority.value }))}
                className={`flex-1 p-2 rounded-lg text-sm font-medium transition-all ${formData.priority === priority.value ? priority.color + ' ring-2 ring-offset-1 ring-opacity-50' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                {priority.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <FaEnvelope className="inline mr-2" />
          Subject *
        </label>
        <input
          type="text"
          name="subject"
          value={formData.subject}
          onChange={handleInputChange}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
          placeholder="Brief description of your issue"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description *
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          rows="5"
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent resize-none"
          placeholder="Please provide detailed information about your issue..."
          required
        />
        <p className="text-xs text-gray-500 mt-1">Include error messages, steps to reproduce, and any relevant details.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <FaPaperclip className="inline mr-2" />
          Attachments (Optional)
        </label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
          <input
            type="file"
            id="file-upload"
            multiple
            onChange={handleFileUpload}
            className="hidden"
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="space-y-2">
              <FaPaperclip className="text-2xl text-gray-400 mx-auto" />
              <p className="text-sm text-gray-600">Click to upload files</p>
              <p className="text-xs text-gray-500">Max 3 files, 5MB each (JPG, PNG, PDF, DOC)</p>
            </div>
          </label>
        </div>

        {attachments.length > 0 && (
          <div className="mt-3 space-y-2">
            <p className="text-sm font-medium text-gray-700">Attachments:</p>
            {attachments.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                <span className="text-sm text-gray-600 truncate max-w-xs">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
        <h4 className="font-semibold text-yellow-800 mb-2">Support Information</h4>
        <p className="text-sm text-yellow-700 mb-2">
          • Phone: +251-11-123-4567 (Available 24/7)
        </p>
        <p className="text-sm text-yellow-700 mb-2">
          • Email: support@ecocharge.et
        </p>
        <p className="text-sm text-yellow-700">
          • Response time: Usually within 2-4 hours during business hours
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#8DC63F] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#7ab52f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {loading ? (
          <>
            <FaSpinner className="animate-spin mr-2" />
            Creating Ticket...
          </>
        ) : (
          <>
            <FaPlus className="mr-2" />
            Submit Support Ticket
          </>
        )}
      </button>
    </form>
  );
};

const LiveChatSection = () => {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#8DC63F] to-[#0072BC] p-6 rounded-xl text-white text-center">
        <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4">
          <FaComment className="text-2xl" />
        </div>
        <h3 className="text-xl font-bold mb-2">Live Chat Support</h3>
        <p className="opacity-90">Chat with our support agents in real-time</p>
      </div>

      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-green-600 font-bold">✓</span>
          </div>
          <h4 className="font-semibold text-gray-800 mb-2">Chat is Available</h4>
          <p className="text-sm text-gray-600 mb-4">Our support agents are online and ready to help you.</p>
          <button
            onClick={() => alert('Live chat feature coming soon!')}
            className="bg-[#8DC63F] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#7ab52f] transition-colors"
          >
            Start Live Chat
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 p-4 rounded-xl">
          <p className="text-sm font-medium text-blue-800">Chat Hours</p>
          <p className="text-xs text-blue-700">Mon-Fri: 8AM-8PM</p>
          <p className="text-xs text-blue-700">Sat-Sun: 9AM-5PM</p>
        </div>
        <div className="bg-green-50 p-4 rounded-xl">
          <p className="text-sm font-medium text-green-800">Wait Time</p>
          <p className="text-xs text-green-700">Typically less than 2 minutes</p>
        </div>
      </div>
    </div>
  );
};

const UserGuidesSection = () => {
  const guides = [
    { title: 'Getting Started Guide', description: 'Learn how to set up and use the app', duration: '5 min read' },
    { title: 'Charging Process Guide', description: 'Step-by-step guide to charging your vehicle', duration: '8 min read' },
    { title: 'Troubleshooting Guide', description: 'Common issues and solutions', duration: '10 min read' },
    { title: 'Safety Guidelines', description: 'Important safety information for charging', duration: '7 min read' },
    { title: 'Billing & Payments Guide', description: 'Understanding costs and payment methods', duration: '6 min read' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#0072BC] to-[#8DC63F] p-4 rounded-xl text-white">
        <h3 className="text-lg font-bold mb-2">User Guides & Documentation</h3>
        <p className="text-sm opacity-90">Detailed guides to help you get the most out of EcoCharge</p>
      </div>

      <div className="space-y-3">
        {guides.map((guide, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl p-4 border border-gray-200 hover:border-[#8DC63F] transition-colors cursor-pointer"
            onClick={() => alert(`Opening guide: ${guide.title}`)}
          >
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-[#8DC63F] flex items-center justify-center">
                <FaBook className="text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800 mb-1">{guide.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{guide.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#0072BC] font-medium">{guide.duration}</span>
                  <span className="text-xs text-gray-500">Click to open</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-gray-50 p-4 rounded-xl">
        <h4 className="font-semibold text-gray-800 mb-2">Additional Resources</h4>
        <p className="text-sm text-gray-600 mb-2">• Video Tutorials (Coming Soon)</p>
        <p className="text-sm text-gray-600 mb-2">• Community Forum</p>
        <p className="text-sm text-gray-600">• API Documentation</p>
      </div>
    </div>
  );
};

const TicketHistorySection = ({ tickets, openCount, loading, onFilter }) => {
  const [activeFilter, setActiveFilter] = useState('all');

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    onFilter(filter);
  };

  const getStatusBadgeColor = (status) => {
    switch (status.toLowerCase()) {
      case 'open': return 'bg-red-100 text-red-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityBadgeColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <FaSpinner className="animate-spin text-[#8DC63F] text-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">My Support Tickets</h3>
          <p className="text-sm text-gray-600">{openCount || 0} open tickets</p>
        </div>
        <div className="flex space-x-2 overflow-x-auto">
          <button
            onClick={() => handleFilterChange('all')}
            className={`px-3 py-1 rounded-lg text-sm font-medium whitespace-nowrap ${activeFilter === 'all' ? 'bg-[#8DC63F] text-white' : 'bg-gray-100 text-gray-700'}`}
          >
            All Tickets
          </button>
          <button
            onClick={() => handleFilterChange('open')}
            className={`px-3 py-1 rounded-lg text-sm font-medium whitespace-nowrap ${activeFilter === 'open' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-700'}`}
          >
            Open
          </button>
          <button
            onClick={() => handleFilterChange('in-progress')}
            className={`px-3 py-1 rounded-lg text-sm font-medium whitespace-nowrap ${activeFilter === 'in-progress' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}
          >
            In Progress
          </button>
          <button
            onClick={() => handleFilterChange('resolved')}
            className={`px-3 py-1 rounded-lg text-sm font-medium whitespace-nowrap ${activeFilter === 'resolved' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}
          >
            Resolved
          </button>
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="text-center p-8 bg-white rounded-xl border border-gray-200">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <FaTicketAlt className="text-gray-400 text-xl" />
          </div>
          <p className="font-medium text-gray-700 mb-2">No tickets found</p>
          <p className="text-sm text-gray-600">You haven't created any support tickets yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl p-4 border border-gray-200 hover:border-[#8DC63F] transition-colors cursor-pointer"
              onClick={() => alert(`Viewing ticket: ${ticket.subject}`)}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 mb-1">{ticket.subject}</h4>
                  <p className="text-sm text-gray-600 line-clamp-2">{ticket.description}</p>
                </div>
                <div className="flex flex-col items-end space-y-2 ml-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadgeColor(ticket.status)}`}>
                    {ticket.status}
                  </span>
                  {ticket.priority && (
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityBadgeColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center space-x-4">
                  <span className="flex items-center">
                    <FaClock className="mr-1" />
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </span>
                  {ticket.assigned_to && (
                    <span className="flex items-center">
                      <FaUser className="mr-1" />
                      Agent
                    </span>
                  )}
                </div>
                <span className="text-[#8DC63F]">View Details →</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
        <h4 className="font-semibold text-blue-800 mb-2">Ticket Information</h4>
        <p className="text-sm text-blue-700">
          • Click on any ticket to view details and conversation history
        </p>
        <p className="text-sm text-blue-700">
          • Support agents typically respond within 2-4 hours
        </p>
        <p className="text-sm text-blue-700">
          • You can add additional comments to existing tickets
        </p>
      </div>
    </div>
  );
};

const Support = () => {
  const navigate = useNavigate();
  const [activeOption, setActiveOption] = useState('faqs');
  const [tickets, setTickets] = useState([]);
  const [openCount, setOpenCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [feedbackHistory, setFeedbackHistory] = useState([]);

  const supportOptions = [
    {
      id: 'faqs',
      icon: <FaQuestionCircle className="text-2xl" />,
      title: 'FAQs',
      description: 'Find answers to common questions about charging, billing, and more.',
    },
    {
      id: 'contact',
      icon: <FaPhone className="text-2xl" />,
      title: 'Contact Support',
      description: 'Create a new support ticket or reach our support team.',
      badge: openCount > 0 ? openCount.toString() : null
    },
    {
      id: 'tickets',
      icon: <FaTicketAlt className="text-2xl" />,
      title: 'My Tickets',
      description: 'View and manage your support ticket history.',
    },
    {
      id: 'feedback',
      icon: <FaComment className="text-2xl" />,
      title: 'Feedback',
      description: 'Submit feedback, bug reports, or feature requests.',
    }
  ];

  useEffect(() => {
    if (activeOption === 'tickets') {
      fetchSupportTickets('all');
    }
    if (activeOption === 'feedback') {
      fetchFeedbackHistory();
    }
  }, [activeOption]);

  const fetchSupportTickets = async (status = 'all') => {
    try {
      setLoading(true);
      const params = status !== 'all' ? { status } : {};
      const response = await miniappGetSupportTickets(params);
      if (response.data.success) {
        setTickets(response.data.tickets || []);
        setOpenCount(response.data.open_count || 0);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedbackHistory = async () => {
    try {
      const response = await miniappGetFeedback();
      if (response.data.success) {
        setFeedbackHistory(response.data.feedback || []);
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
    }
  };

  const handleCreateTicket = async (ticketData) => {
    const response = await miniappCreateSupportTicket(ticketData);
    if (response.data.success) {
      // Refresh tickets if on tickets tab
      if (activeOption === 'tickets') {
        fetchSupportTickets('all');
      }
    }
    return response;
  };

  const handleSubmitFeedback = async (feedbackData) => {
    const response = await miniappSubmitFeedback(feedbackData);
    if (response.data.success) {
      fetchFeedbackHistory();
    }
    return response;
  };

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 px-4 py-8 sm:px-6 lg:px-8 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-6xl mx-auto w-full">
        <motion.div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
            Help & Support
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Get help with charging, billing, app issues, or submit feedback to help us improve
          </p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl shadow-lg p-6"
          variants={itemVariants}
        >
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Support Options List */}
            <nav className="w-full lg:w-1/3 flex flex-col gap-3">
              {supportOptions.map((option) => (
                <SupportOption
                  key={option.id}
                  option={option}
                  isActive={activeOption === option.id}
                  onClick={() => setActiveOption(option.id)}
                  badge={option.badge}
                />
              ))}
            </nav>

            {/* Support Content Area */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeOption}
                className="w-full lg:w-2/3 flex flex-col"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div className="p-6 bg-gray-50 rounded-xl">
                  {activeOption === 'faqs' && <FAQsSection />}
                  
                  {activeOption === 'contact' && (
                    <ContactSection 
                      onCreateTicket={handleCreateTicket}
                      loading={loading}
                    />
                  )}
                  
                  {activeOption === 'tickets' && (
                    <TicketHistorySection 
                      tickets={tickets}
                      openCount={openCount}
                      loading={loading}
                      onFilter={fetchSupportTickets}
                    />
                  )}
                  
                  {activeOption === 'feedback' && (
                    <div className="text-center p-8">
                      <div className="w-16 h-16 rounded-full bg-[#8DC63F] flex items-center justify-center mx-auto mb-4">
                        <FaComment className="text-white text-xl" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Feedback System</h3>
                      <p className="text-gray-600 mb-6">
                        Submit your feedback, bug reports, or feature requests to help us improve the app.
                      </p>
                      <button
                        onClick={() => alert('Feedback form coming soon!')}
                        className="bg-[#0072BC] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#0061a0] transition-colors"
                      >
                        Submit Feedback
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Quick Contact Footer */}
        <motion.div 
          className="mt-6 bg-white rounded-xl shadow p-4 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-sm text-gray-600">
            Need immediate assistance? Call our 24/7 support line: 
            <span className="font-semibold text-[#0072BC] ml-2">+251-11-123-4567</span>
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Support;