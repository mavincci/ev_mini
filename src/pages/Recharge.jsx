import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaWallet, FaPaperPlane, FaDownload, FaSpinner, FaShieldAlt, FaClock, FaBolt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import api from '../services/api';

const Recharge = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ amount: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [user, setUser] = useState({ 
    wallet: { balance: 0, currency: 'ETB' },
    organization: { id: '' }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Color palette from guidelines
  const colors = {
    lemonGreen: '#BDC63F',
    darkBlue: '#0072BC',
    lightGray: '#F4F4F4',
    white: '#FFFFFF',
    black: '#232F20'
  };

  // Predefined recharge amounts
  const quickAmounts = [50, 100, 200, 500, 1000, 2000, 3000, 5000];

  // Fetch user data including wallet balance and organization ID
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/auth/signin');
          return;
        }

        // Get user profile to get organization ID and current balance
        const response = await api.get('/miniapp-get-profile');
        if (response.data.success) {
          const userData = response.data;
          setUser({
            wallet: userData.wallet || { balance: 0, currency: 'ETB' },
            organization: userData.organization || { id: '' },
            profile: userData.profile
          });
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        setError('Failed to load user data. Please try again.');
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { value } = e.target;
    // Only allow numbers and one decimal point
    if (/^\d*\.?\d*$/.test(value) || value === '') {
      setFormData({ amount: value });
      setError('');
    }
  };

  const handleQuickAmount = (amount) => {
    setFormData({ amount: amount.toString() });
    setError('');
  };

  const handleDownloadReceipt = (transactionData) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('EV Charging - Wallet Top-up Receipt', 20, 20);
    doc.setFontSize(12);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 40);
    doc.text(`Transaction ID: ${transactionData.transactionId || 'N/A'}`, 20, 50);
    doc.text(`Order ID: ${transactionData.orderId || 'N/A'}`, 20, 60);
    doc.text(`Amount: ${formData.amount} ETB`, 20, 70);
    doc.text(`Payment Method: Telebirr`, 20, 80);
    doc.text(`Previous Balance: ${user.wallet.balance.toFixed(2)} ${user.wallet.currency}`, 20, 90);
    doc.text(`New Balance: ${(user.wallet.balance + parseFloat(formData.amount)).toFixed(2)} ${user.wallet.currency}`, 20, 100);
    doc.text('Thank you for using our EV Charging service', 20, 115);
    doc.save(`ev_charging_receipt_${Date.now()}.pdf`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const amount = parseFloat(formData.amount);
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (!user.organization.id) {
      setError('Organization information missing. Please try again.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Call the top-up API endpoint
      const response = await api.post('/process-topup', {
        amount: amount,
        organizationId: user.organization.id
      });

      if (response.data.success) {
        // Store transaction details for receipt
        const transactionData = {
          orderId: response.data.orderId,
          transactionId: response.data.transactionId,
          paymentUrl: response.data.paymentUrl
        };

        // Redirect to Telebirr payment page
        window.location.href = response.data.paymentUrl;
        
        // Note: After payment completion, Telebirr will redirect back to our app
        // We should handle the payment callback in a separate component or route
        // For now, we'll show a success message and let the user download receipt
        setIsSubmitted(true);
        
        // In a real implementation, you might want to:
        // 1. Wait for payment confirmation webhook
        // 2. Update wallet balance after successful payment
        // 3. Redirect to a payment status page
        
      } else {
        throw new Error(response.data.error || 'Top-up failed');
      }
    } catch (error) {
      console.error('Top-up error:', error);
      setError(error.response?.data?.error || error.message || 'Top-up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatBalance = () => {
    return `${user.wallet.balance.toFixed(2)} ${user.wallet.currency}`;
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

  return (
    <motion.div
      className="bg-white px-4 py-8 sm:px-6 lg:px-8 flex flex-col min-h-screen"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ backgroundColor: colors.lightGray }}
    >
      {/* Header Section */}
      <div className="max-w-6xl mx-auto w-full">
        <div className="mb-8 text-center">
          <motion.h1
            className="text-3xl sm:text-4xl font-bold mb-3"
            style={{ color: colors.darkBlue }}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Wallet Top-up
          </motion.h1>
          <motion.p
            className="text-gray-600 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Securely add funds to your EV charging wallet
          </motion.p>
        </div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              className="mb-6 p-4 rounded-xl text-sm shadow-sm border-l-4"
              style={{ 
                backgroundColor: '#FEF2F2',
                borderLeftColor: '#DC2626',
                color: '#DC2626'
              }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 mr-3">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <span>{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Balance & Quick Amounts */}
          <div className="lg:col-span-1 space-y-6">
            {/* Balance Card */}
            <motion.div
              className="rounded-2xl shadow-lg overflow-hidden border"
              style={{ backgroundColor: colors.white, borderColor: '#E5E7EB' }}
              variants={itemVariants}
            >
              <div 
                className="h-2 w-full"
                style={{ backgroundColor: colors.darkBlue }}
              />
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center mr-4"
                    style={{ backgroundColor: `${colors.lemonGreen}20` }}
                  >
                    <FaWallet 
                      className="text-xl"
                      style={{ color: colors.lemonGreen }}
                    />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Current Balance</p>
                    <p 
                      className="text-2xl font-bold"
                      style={{ color: colors.darkBlue }}
                    >
                      {formatBalance()}
                    </p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-semibold mb-3" style={{ color: colors.darkBlue }}>
                    Quick Top-up Amounts
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {quickAmounts.map((amount) => (
                      <motion.button
                        key={amount}
                        onClick={() => handleQuickAmount(amount)}
                        className="p-3 rounded-lg border font-medium text-sm transition-all duration-300 relative overflow-hidden"
                        style={{
                          backgroundColor: formData.amount === amount.toString() 
                            ? colors.lemonGreen 
                            : colors.white,
                          borderColor: formData.amount === amount.toString()
                            ? colors.lemonGreen
                            : '#D1D5DB',
                          color: formData.amount === amount.toString()
                            ? colors.white
                            : colors.darkBlue
                        }}
                        variants={itemVariants}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="relative z-10">{amount} ETB</span>
                        {formData.amount === amount.toString() && (
                          <motion.div
                            className="absolute inset-0"
                            style={{ backgroundColor: colors.lemonGreen }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2 }}
                          />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Info Cards */}
            <motion.div
              className="space-y-4"
              variants={itemVariants}
            >
              <div 
                className="rounded-xl p-4 shadow-sm border flex items-center"
                style={{ backgroundColor: colors.white, borderColor: '#E5E7EB' }}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center mr-4"
                  style={{ backgroundColor: `${colors.darkBlue}10` }}
                >
                  <FaShieldAlt style={{ color: colors.darkBlue }} />
                </div>
                <div>
                  <h4 className="font-medium text-sm" style={{ color: colors.darkBlue }}>
                    Secure Payment
                  </h4>
                  <p className="text-xs text-gray-500">Protected by Telebirr</p>
                </div>
              </div>

              <div 
                className="rounded-xl p-4 shadow-sm border flex items-center"
                style={{ backgroundColor: colors.white, borderColor: '#E5E7EB' }}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center mr-4"
                  style={{ backgroundColor: `${colors.lemonGreen}10` }}
                >
                  <FaClock style={{ color: colors.lemonGreen }} />
                </div>
                <div>
                  <h4 className="font-medium text-sm" style={{ color: colors.darkBlue }}>
                    24/7 Service
                  </h4>
                  <p className="text-xs text-gray-500">Available anytime</p>
                </div>
              </div>

              <div 
                className="rounded-xl p-4 shadow-sm border flex items-center"
                style={{ backgroundColor: colors.white, borderColor: '#E5E7EB' }}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center mr-4"
                  style={{ backgroundColor: `${colors.darkBlue}10` }}
                >
                  <FaBolt style={{ color: colors.darkBlue }} />
                </div>
                <div>
                  <h4 className="font-medium text-sm" style={{ color: colors.darkBlue }}>
                    Instant Top-up
                  </h4>
                  <p className="text-xs text-gray-500">Funds added immediately</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Form */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={isSubmitted ? 'confirmation' : 'form'}
                className="h-full"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <motion.div
                  className="rounded-2xl shadow-lg overflow-hidden border h-full"
                  style={{ backgroundColor: colors.white, borderColor: '#E5E7EB' }}
                >
                  <div 
                    className="h-2 w-full"
                    style={{ backgroundColor: colors.darkBlue }}
                  />
                  
                  <div className="p-6 md:p-8">
                    {isSubmitted ? (
                      <motion.div
                        className="text-center py-8"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div 
                          className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                          style={{ backgroundColor: `${colors.lemonGreen}20` }}
                        >
                          <div 
                            className="w-14 h-14 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: colors.lemonGreen }}
                          >
                            <FaPaperPlane className="text-white text-xl" />
                          </div>
                        </div>
                        
                        <h2 
                          className="text-2xl font-bold mb-3"
                          style={{ color: colors.darkBlue }}
                        >
                          Top-up Initiated!
                        </h2>
                        <p className="text-gray-600 mb-6 max-w-md mx-auto">
                          You are being redirected to Telebirr to complete your payment of{' '}
                          <span className="font-semibold" style={{ color: colors.darkBlue }}>
                            {formData.amount} ETB
                          </span>.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
                          <motion.button
                            onClick={() => navigate('/profile')}
                            className="px-6 py-3 rounded-lg border font-medium transition-all duration-300"
                            style={{ 
                              borderColor: colors.darkBlue,
                              color: colors.darkBlue
                            }}
                            whileHover={{ 
                              scale: 1.02,
                              backgroundColor: colors.darkBlue,
                              color: colors.white
                            }}
                            whileTap={{ scale: 0.98 }}
                          >
                            Back to Profile
                          </motion.button>
                          <motion.button
                            onClick={() => handleDownloadReceipt({})}
                            className="px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center justify-center"
                            style={{ backgroundColor: colors.darkBlue, color: colors.white }}
                            whileHover={{ scale: 1.02, backgroundColor: '#005A9C' }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <FaDownload className="mr-2" />
                            Download Receipt
                          </motion.button>
                        </div>
                      </motion.div>
                    ) : (
                      <>
                        <h2 
                          className="text-2xl font-bold mb-2"
                          style={{ color: colors.darkBlue }}
                        >
                          Top-up with Telebirr
                        </h2>
                        <p className="text-gray-600 mb-8">
                          Enter an amount to top up your wallet for EV charging services.
                        </p>
                        
                        <form onSubmit={handleSubmit} className="space-y-8">
                          <div>
                            <label 
                              className="block text-sm font-semibold mb-3"
                              style={{ color: colors.darkBlue }}
                            >
                              Top-up Amount (ETB)
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                name="amount"
                                value={formData.amount}
                                onChange={handleInputChange}
                                placeholder="0.00"
                                className="w-full bg-gray-50 border-2 rounded-xl p-4 text-lg font-semibold focus:outline-none transition-all duration-200"
                                style={{ 
                                  borderColor: formData.amount ? colors.lemonGreen : '#E5E7EB',
                                  color: colors.darkBlue
                                }}
                                required
                              />
                              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                                <span className="text-gray-500 font-medium">ETB</span>
                              </div>
                            </div>
                            
                            {formData.amount && (
                              <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: `${colors.lemonGreen}10` }}>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Amount to charge:</span>
                                  <span className="text-lg font-bold" style={{ color: colors.darkBlue }}>
                                    {parseFloat(formData.amount || 0).toFixed(2)} ETB
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                          
                          {/* Payment Method */}
                          <div className="pt-6 border-t border-gray-100">
                            <h4 
                              className="text-sm font-semibold mb-4"
                              style={{ color: colors.darkBlue }}
                            >
                              Payment Method
                            </h4>
                            <div 
                              className="p-4 rounded-xl border-2 flex items-center"
                              style={{ 
                                backgroundColor: colors.white,
                                borderColor: colors.darkBlue
                              }}
                            >
                              <div 
                                className="w-12 h-12 rounded-lg flex items-center justify-center mr-4"
                                style={{ backgroundColor: colors.darkBlue }}
                              >
                                <FaWallet className="text-white text-xl" />
                              </div>
                              <div>
                                <p className="font-medium" style={{ color: colors.darkBlue }}>
                                  Telebirr
                                </p>
                                <p className="text-sm text-gray-500">Secure mobile payment platform</p>
                              </div>
                            </div>
                          </div>

                          <motion.button
                            type="submit"
                            className="w-full rounded-xl py-4 text-lg font-semibold flex items-center justify-center space-x-3 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ 
                              backgroundColor: colors.darkBlue,
                              color: colors.white
                            }}
                            whileHover={{ scale: 1.02, boxShadow: '0 10px 25px rgba(0, 114, 188, 0.3)' }}
                            whileTap={{ scale: 0.98 }}
                            disabled={!formData.amount || loading}
                          >
                            {loading ? (
                              <>
                                <FaSpinner className="animate-spin" />
                                <span>Processing...</span>
                              </>
                            ) : (
                              <>
                                <FaPaperPlane />
                                <span>Proceed to Payment</span>
                              </>
                            )}
                          </motion.button>
                        </form>
                      </>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Note - Potential Line */}
        <motion.div 
          className="mt-8 pt-6 border-t"
          style={{ borderColor: colors.lemonGreen }}
          variants={itemVariants}
        >
          <p className="text-center text-sm text-gray-500 pb-12">
            Your payment is securely processed by Telebirr. All transactions are encrypted and protected.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Recharge;