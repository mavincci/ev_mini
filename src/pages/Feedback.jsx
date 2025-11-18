import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaComment, FaPaperPlane, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const Feedback = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    type: 'general',
    message: '',
    contact: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeSection, setActiveSection] = useState('form');

  const feedbackTypes = [
    { id: 'general', title: 'General Feedback', description: 'Share your thoughts on the app.' },
    { id: 'bug', title: 'Report a Bug', description: 'Let us know about any issues.' },
    { id: 'feature', title: 'Feature Request', description: 'Suggest new features for the app.' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate form submission (replace with actual API call)
    console.log('Feedback submitted:', formData);
    setIsSubmitted(true);
    setActiveSection('confirmation');
    // Reset form after a delay
    setTimeout(() => {
      setFormData({ type: 'general', message: '', contact: '' });
      setIsSubmitted(false);
      setActiveSection('form');
    }, 3000);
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
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.3 },
    },
  };

  return (
    <motion.div
      className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 mb-6 sm:mb-8 text-center">
        Submit Feedback
      </h1>

      <motion.div
        className="w-full max-w-md sm:max-w-lg lg:max-w-5xl mx-auto bg-white/10 backdrop-blur-2xl border border-slate-950/20 rounded-2xl sm:rounded-3xl shadow-lg p-4 sm:p-6 lg:p-8"
        variants={itemVariants}
      >
        <div className="flex flex-col lg:flex-row lg:gap-6">
          {/* Feedback Type Selection (Mobile: above form, Desktop: sidebar) */}
          <div className="w-full lg:w-1/3 lg:border-r lg:border-slate-950/20 lg:pr-6 mb-4 lg:mb-0">
            <nav className="flex flex-col gap-2 sm:gap-3">
              {feedbackTypes.map((type) => (
                <motion.button
                  key={type.id}
                  onClick={() => {
                    setActiveSection(type.id);
                    setFormData((prev) => ({ ...prev, type: type.id }));
                  }}
                  className="relative w-full bg-white/20 rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center justify-between cursor-pointer transition-all duration-300 ease-out group lg:gap-4"
                  variants={itemVariants}
                  whileTap={{ scale: 0.98 }}
                  whileHover={{ scale: 1.01 }}
                >
                  {activeSection === type.id && (
                    <motion.div
                      layoutId="activeFeedbackIndicator"
                      className="absolute inset-0 rounded-xl sm:rounded-2xl bg-slate-950 shadow-[0_0_6px_1px_rgba(45,212,191,0.3),0_0_6px_1px_rgba(134,239,172,0.3)]"
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    />
                  )}
                  <div className="flex items-center z-10 w-full">
                    <span
                      className={`text-xl sm:text-2xl mr-3 sm:mr-4 transition-colors duration-200 ${
                        activeSection === type.id
                          ? 'text-white'
                          : 'text-slate-950 group-hover:text-lime-200'
                      }`}
                    >
                      <FaComment />
                    </span>
                    <div className="flex-1 text-left">
                      <p
                        className={`text-base sm:text-lg font-semibold truncate ${
                          activeSection === type.id
                            ? 'text-white'
                            : 'text-slate-950 group-hover:text-lime-200'
                        }`}
                      >
                        {type.title}
                      </p>
                      <p
                        className={`text-xs sm:text-sm truncate ${
                          activeSection === type.id
                            ? 'text-white/80'
                            : 'text-slate-950/70 group-hover:text-lime-200/80'
                        }`}
                      >
                        {type.description}
                      </p>
                    </div>
                  </div>
                  <FaChevronRight
                    className={`text-base sm:text-lg transition-transform duration-200 lg:hidden ${
                      activeSection === type.id
                        ? 'text-white'
                        : 'text-slate-950 group-hover:text-lime-200 group-hover:translate-x-1'
                    }`}
                  />
                </motion.button>
              ))}
            </nav>
          </div>

          {/* Feedback Form or Confirmation (Mobile: below types, Desktop: right column) */}
          <div className="w-full lg:w-2/3 lg:pl-6">
            <motion.div
              className="w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {isSubmitted ? (
                <div className="text-center">
                  <h2 className="text-xl sm:text-2xl font-semibold text-slate-950 mb-4">
                    Thank You!
                  </h2>
                  <p className="text-slate-950/70 text-base sm:text-lg">
                    Your feedback has been submitted successfully.
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="text-xl sm:text-2xl font-semibold text-slate-950 mb-4">
                    {feedbackTypes.find((type) => type.id === formData.type)?.title}
                  </h2>
                  <p className="text-slate-950/70 text-base sm:text-lg mb-4">
                    {feedbackTypes.find((type) => type.id === formData.type)?.description}
                  </p>
                  <div className="bg-white/20 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm sm:text-base font-medium text-slate-950 mb-1">
                          Feedback Message
                        </label>
                        <textarea
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          placeholder="Describe your feedback..."
                          className="w-full h-24 sm:h-32 bg-white/50 border border-slate-950/20 rounded-lg p-3 text-slate-950 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-lime-300 transition-all duration-200"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm sm:text-base font-medium text-slate-950 mb-1">
                          Contact Info (Optional)
                        </label>
                        <input
                          type="text"
                          name="contact"
                          value={formData.contact}
                          onChange={handleInputChange}
                          placeholder="Email or phone number"
                          className="w-full bg-white/50 border border-slate-950/20 rounded-lg p-3 text-slate-950 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-lime-300 transition-all duration-200"
                        />
                      </div>
                      <motion.button
                        onClick={handleSubmit}
                        className="w-full bg-slate-950 text-white rounded-lg py-3 sm:py-4 text-base sm:text-lg font-semibold flex items-center justify-center space-x-2 transition-all duration-300 hover:bg-lime-300 hover:text-slate-950"
                        whileTap={{ scale: 0.95 }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <FaPaperPlane />
                        <span>Submit Feedback</span>
                      </motion.button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Feedback;