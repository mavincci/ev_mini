import React, { useState, useEffect } from 'react';
import { 
  FaComment, 
  FaPaperPlane, 
  FaHistory,
  FaCheck,
  FaClock,
  FaStar,
  FaBug,
  FaLightbulb,
  FaEnvelope,
  FaCalendarAlt,
  FaArrowLeft
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { miniappSubmitFeedback, miniappGetFeedback } from '../services/api';

const Feedback = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    feedback_type: 'general',
    message: '',
    contact: '',
  });
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('submit');
  const [activeSection, setActiveSection] = useState('general');

  // Feedback types configuration - static array
  const feedbackTypes = [
    { 
      id: 'general', 
      title: 'General Feedback', 
      description: 'Share your thoughts on the app.',
      icon: <FaStar />
    },
    { 
      id: 'bug', 
      title: 'Report a Bug', 
      description: 'Let us know about any issues.',
      icon: <FaBug />
    },
    { 
      id: 'feature', 
      title: 'Feature Request', 
      description: 'Suggest new features for the app.',
      icon: <FaLightbulb />
    },
  ];

  // Fetch feedback history
  useEffect(() => {
    const fetchFeedbackHistory = async () => {
      if (activeTab === 'history') {
        try {
          setLoadingHistory(true);
          const response = await miniappGetFeedback();
          if (response.data.success) {
            setFeedbackHistory(response.data.feedback || []);
          }
        } catch (err) {
          console.error('Error fetching feedback history:', err);
          setError('Failed to load feedback history. Please try again.');
        } finally {
          setLoadingHistory(false);
        }
      }
    };

    fetchFeedbackHistory();
  }, [activeTab]);

  // Static helper functions
  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { color: '#FFA000', icon: <FaClock />, label: 'Pending' },
      'in-progress': { color: '#0072BC', icon: <FaClock />, label: 'In Progress' },
      'resolved': { color: '#8DC63F', icon: <FaCheck />, label: 'Resolved' },
      'closed': { color: '#231F20', icon: <FaCheck />, label: 'Closed' }
    };
    const config = statusConfig[status] || statusConfig.pending;
    
    return (
      <span 
        className="text-xs font-bold rounded-full px-2 py-1 flex items-center gap-1"
        style={{ backgroundColor: `${config.color}20`, color: config.color }}
      >
        {config.icon}
        <span>{config.label}</span>
      </span>
    );
  };

  const getFeedbackIcon = (type) => {
    const typeConfig = {
      'general': { icon: <FaStar />, color: '#8DC63F' },
      'bug': { icon: <FaBug />, color: '#FF5252' },
      'feature': { icon: <FaLightbulb />, color: '#0072BC' }
    };
    const config = typeConfig[type] || typeConfig.general;
    
    return (
      <div 
        className="w-8 h-8 rounded-full flex items-center justify-center"
        style={{ backgroundColor: `${config.color}20` }}
      >
        <span style={{ color: config.color }}>
          {config.icon}
        </span>
      </div>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  const handleTypeChange = (typeId) => {
    setActiveSection(typeId);
    setFormData(prev => ({ ...prev, feedback_type: typeId }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.message.trim()) {
      setError('Please enter your feedback message');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const feedbackData = {
        feedback_type: formData.feedback_type,
        message: formData.message.trim(),
        ...(formData.contact.trim() && { contact: formData.contact.trim() })
      };

      const response = await miniappSubmitFeedback(feedbackData);
      
      if (response.data.success) {
        setIsSubmitted(true);
        setFeedbackHistory(prev => [response.data.feedback, ...prev]);
        
        setTimeout(() => {
          setFormData({ feedback_type: 'general', message: '', contact: '' });
          setIsSubmitted(false);
          setActiveSection('general');
        }, 3000);
      } else {
        throw new Error(response.data.error || 'Failed to submit feedback');
      }
    } catch (err) {
      console.error('Error submitting feedback:', err);
      setError(err.response?.data?.error || err.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen font-sans bg-white">
      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 lg:px-8 max-w-screen-xl">
        {/* Header */}
        <header
          className="w-full rounded-3xl mb-4 sm:mb-6 lg:mb-8 px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between shadow-md"
          style={{ backgroundColor: '#8DC63F' }}
        >
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-medium text-white opacity-80">
              Home &gt; User Information &gt; Feedback
            </span>
            <h1 className="text-lg sm:text-2xl font-bold text-white">
              Feedback & Support
            </h1>
          </div>
          <div className="text-right text-xs sm:text-sm text-white">
            <p className="font-semibold">Share your thoughts</p>
            <p className="opacity-80">Help us improve your experience</p>
          </div>
        </header>

        {/* Main Content */}
        <div className="bg-white rounded-3xl shadow-sm p-4 sm:p-6 lg:p-8 border border-[#F4F4F4]">
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('submit')}
              className={`px-4 py-3 font-semibold text-sm sm:text-base transition-colors duration-150 ${
                activeTab === 'submit' 
                  ? 'text-[#0072BC] border-b-2 border-[#0072BC]' 
                  : 'text-gray-600 hover:text-[#0072BC]'
              }`}
            >
              Submit Feedback
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-3 font-semibold text-sm sm:text-base transition-colors duration-150 ${
                activeTab === 'history' 
                  ? 'text-[#0072BC] border-b-2 border-[#0072BC]' 
                  : 'text-gray-600 hover:text-[#0072BC]'
              }`}
            >
              <span className="flex items-center gap-2">
                <FaHistory />
                My Feedback
                {feedbackHistory.length > 0 && (
                  <span className="text-xs bg-[#8DC63F] text-white rounded-full px-2 py-1">
                    {feedbackHistory.length}
                  </span>
                )}
              </span>
            </button>
          </div>

          {/* Content based on active tab */}
          {activeTab === 'submit' ? (
            // SUBMIT FEEDBACK TAB
            <div className="flex flex-col lg:flex-row lg:gap-6">
              {/* Left: Feedback Type Selection */}
              <div className="w-full lg:w-1/3 mb-4 lg:mb-0">
                <div className="flex flex-col gap-2 sm:gap-3">
                  {feedbackTypes.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleTypeChange(type.id)}
                      disabled={isLoading || isSubmitted}
                      className={`relative w-full bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center justify-between cursor-pointer border transition-colors duration-150 ${
                        isLoading || isSubmitted ? 'opacity-60 cursor-not-allowed' : ''
                      } ${
                        activeSection === type.id 
                          ? 'border-[#8DC63F] bg-[#8DC63F] bg-opacity-5' 
                          : 'border-[#F4F4F4] hover:border-[#8DC63F]'
                      }`}
                    >
                      <div className="flex items-center w-full">
                        <span className={`text-xl sm:text-2xl mr-3 sm:mr-4 ${
                          activeSection === type.id ? 'text-[#8DC63F]' : 'text-gray-600'
                        }`}>
                          {type.icon}
                        </span>
                        <div className="flex-1 text-left">
                          <p className={`text-base sm:text-lg font-semibold truncate ${
                            activeSection === type.id ? 'text-[#231F20]' : 'text-gray-800'
                          }`}>
                            {type.title}
                          </p>
                          <p className={`text-xs sm:text-sm truncate ${
                            activeSection === type.id ? 'text-[#0072BC]' : 'text-gray-600'
                          }`}>
                            {type.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Form or Success Message */}
              <div className="w-full lg:w-2/3">
                {isSubmitted ? (
                  <div className="bg-white rounded-2xl p-6 sm:p-8 text-center border border-[#F4F4F4] shadow-sm">
                    <div className="w-16 h-16 bg-[#8DC63F] rounded-full flex items-center justify-center mx-auto mb-4">
                      <FaCheck className="text-white text-2xl" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold mb-2 text-[#231F20]">
                      Thank You!
                    </h2>
                    <p className="text-gray-600 mb-6">
                      Your feedback has been submitted successfully.
                    </p>
                    <button
                      onClick={() => setActiveTab('history')}
                      className="inline-flex items-center gap-2 text-[#0072BC] font-semibold hover:underline"
                    >
                      View your feedback submissions
                    </button>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl p-4 sm:p-6 border border-[#F4F4F4] shadow-sm">
                    <h2 className="text-xl sm:text-2xl font-bold mb-2 text-[#231F20]">
                      {feedbackTypes.find((type) => type.id === formData.feedback_type)?.title}
                    </h2>
                    <p className="text-gray-600 mb-6">
                      {feedbackTypes.find((type) => type.id === formData.feedback_type)?.description}
                    </p>
                    
                    {error && (
                      <div className="mb-4 p-4 rounded-lg text-sm bg-red-50 border border-red-200 text-red-600">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleSubmit}>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2 text-[#231F20]">
                            Feedback Message *
                          </label>
                          <textarea
                            name="message"
                            value={formData.message}
                            onChange={handleInputChange}
                            placeholder="Describe your feedback in detail..."
                            className="w-full h-32 bg-white border border-gray-300 rounded-lg p-3 text-gray-800 text-sm focus:outline-none focus:border-[#0072BC] focus:ring-1 focus:ring-[#0072BC] transition-colors duration-150 resize-none"
                            style={{ backgroundColor: '#F4F4F4' }}
                            required
                            disabled={isLoading}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2 text-[#231F20]">
                            Contact Info (Optional)
                          </label>
                          <input
                            type="text"
                            name="contact"
                            value={formData.contact}
                            onChange={handleInputChange}
                            placeholder="Email or phone number"
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 text-sm focus:outline-none focus:border-[#0072BC] focus:ring-1 focus:ring-[#0072BC] transition-colors duration-150"
                            style={{ backgroundColor: '#F4F4F4' }}
                            disabled={isLoading}
                          />
                        </div>
                        
                        <button
                          type="submit"
                          disabled={isLoading || !formData.message.trim()}
                          className={`w-full rounded-lg py-3 text-base font-semibold flex items-center justify-center space-x-2 transition-colors duration-150 ${
                            isLoading || !formData.message.trim()
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              : 'bg-[#0072BC] text-white hover:bg-[#005a96]'
                          }`}
                        >
                          {isLoading ? (
                            <>
                              <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span>Submitting...</span>
                            </>
                          ) : (
                            <>
                              <FaPaperPlane />
                              <span>Submit Feedback</span>
                            </>
                          )}
                        </button>
                        
                        <p className="text-xs text-gray-500 text-center">
                          * Required field
                        </p>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          ) : (
            // HISTORY TAB
            <div>
              {loadingHistory ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 border-4 border-[#8DC63F] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading feedback history...</p>
                </div>
              ) : feedbackHistory.length > 0 ? (
                <>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg sm:text-xl font-bold text-[#231F20]">
                      Your Feedback History
                    </h2>
                    <span className="text-sm text-gray-500">
                      {feedbackHistory.length} submission{feedbackHistory.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  
                  <div className="space-y-4">
                    {feedbackHistory.map((feedback) => (
                      <div
                        key={feedback.id}
                        className="bg-white rounded-xl p-4 border border-[#F4F4F4] hover:shadow-sm transition-shadow duration-150"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            {getFeedbackIcon(feedback.feedback_type)}
                            <div>
                              <h3 className="font-semibold text-[#231F20]">
                                {feedbackTypes.find(t => t.id === feedback.feedback_type)?.title}
                              </h3>
                              <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                <FaCalendarAlt />
                                <span>{formatDate(feedback.created_at)}</span>
                              </div>
                            </div>
                          </div>
                          {getStatusBadge(feedback.status)}
                        </div>
                        
                        <div className="mb-3">
                          <p className="text-sm text-gray-700 whitespace-pre-line">
                            {feedback.message}
                          </p>
                        </div>
                        
                        {feedback.contact && (
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <FaEnvelope />
                            <span>{feedback.contact}</span>
                          </div>
                        )}
                        
                        {feedback.admin_response && (
                          <div className="mt-4 p-3 rounded-lg border-l-4 bg-blue-50 border-l-blue-500">
                            <p className="text-xs font-semibold text-blue-600 mb-1">Admin Response:</p>
                            <p className="text-sm text-gray-700">{feedback.admin_response}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 bg-white rounded-2xl border border-[#F4F4F4]">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaComment className="text-gray-400 text-2xl" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-[#231F20]">
                    No feedback yet
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    You haven't submitted any feedback yet. Share your thoughts to help us improve!
                  </p>
                  <button
                    onClick={() => setActiveTab('submit')}
                    className="inline-flex items-center gap-2 text-[#0072BC] font-semibold hover:underline"
                  >
                    <FaArrowLeft />
                    Submit Feedback
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Guideline: potential line at bottom of main menu page */}
      <div className="w-full h-[3px] bg-[#8DC63F]" />
    </div>
  );
};

export default Feedback;