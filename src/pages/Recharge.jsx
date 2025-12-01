import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaWallet, FaPaperPlane, FaDownload, FaSpinner } from 'react-icons/fa';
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
      className="bg-[#F4F4F4] px-4 py-8 sm:px-6 lg:px-8 flex flex-col min-h-screen"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-3xl sm:text-4xl font-bold text-[#0072BC] mb-8 text-center">
        Wallet Top-up
      </h1>

      <div className="max-w-4xl mx-auto w-full">
        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
          variants={itemVariants}
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Balance and Quick Amounts */}
            <div className="w-full md:w-1/3 flex flex-col gap-4">
              <motion.div
                className="bg-[#F4F4F4] p-4 rounded-xl flex items-center border border-gray-300"
                variants={itemVariants}
              >
                <FaWallet className="text-2xl text-[#0072BC] mr-3" />
                <div>
                  <p className="text-sm text-gray-600">Current Balance</p>
                  <p className="text-xl font-semibold text-[#0072BC]">{formatBalance()}</p>
                </div>
              </motion.div>
              
              <div>
                <h3 className="text-sm font-medium text-[#0072BC] mb-3">Quick Top-up Amounts</h3>
                <div className="grid grid-cols-2 gap-3">
                  {quickAmounts.map((amount) => (
                    <motion.button
                      key={amount}
                      onClick={() => handleQuickAmount(amount)}
                      className={`p-3 rounded-lg border border-gray-300 text-gray-800 font-medium text-sm transition-all duration-300
                        ${formData.amount === amount.toString() 
                          ? 'bg-[#8DC63F] text-white border-[#8DC63F] ring-2 ring-[#8DC63F] ring-opacity-50' 
                          : 'bg-white hover:bg-[#8DC63F] hover:text-white hover:border-[#8DC63F]'}`}
                      variants={itemVariants}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {amount} ETB
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Top-up Form or Confirmation */}
            <AnimatePresence mode="wait">
              <motion.div
                key={isSubmitted ? 'confirmation' : 'form'}
                className="w-full md:w-2/3 flex flex-col"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div className="p-6 bg-[#F4F4F4] rounded-xl border border-gray-300">
                  {isSubmitted ? (
                    <motion.div
                      className="text-center"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="w-16 h-16 bg-[#8DC63F] rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaPaperPlane className="text-white text-xl" />
                      </div>
                      <h2 className="text-xl font-semibold text-[#0072BC] mb-2">
                        Top-up Initiated!
                      </h2>
                      <p className="text-gray-600 text-sm mb-6">
                        You are being redirected to Telebirr to complete your payment of{' '}
                        <span className="font-semibold text-[#0072BC]">{formData.amount} ETB</span>.
                      </p>
                      <div className="flex gap-3 justify-center">
                        <motion.button
                          onClick={() => navigate('/profile')}
                          className="px-4 py-2 rounded-lg border border-[#0072BC] text-[#0072BC] font-medium hover:bg-[#0072BC] hover:text-white transition-all duration-300"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          Back to Profile
                        </motion.button>
                        <motion.button
                          onClick={() => handleDownloadReceipt({})}
                          className="inline-flex items-center bg-[#0072BC] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#005A9C] transition-all duration-300"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <FaDownload className="mr-2" />
                          Download Receipt
                        </motion.button>
                      </div>
                    </motion.div>
                  ) : (
                    <>
                      <h2 className="text-xl font-semibold text-[#0072BC] mb-2">
                        Top-up with Telebirr
                      </h2>
                      <p className="text-gray-600 text-sm mb-6">
                        Enter an amount to top up your wallet for EV charging services.
                      </p>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-[#0072BC] mb-2">
                            Top-up Amount (ETB)
                          </label>
                          <input
                            type="text"
                            name="amount"
                            value={formData.amount}
                            onChange={handleInputChange}
                            placeholder="Enter amount (e.g., 100.00)"
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#8DC63F] focus:border-[#8DC63F] transition-all duration-200"
                            required
                          />
                          {formData.amount && (
                            <p className="text-xs text-gray-500 mt-1">
                              You will be charged: {parseFloat(formData.amount || 0).toFixed(2)} ETB
                            </p>
                          )}
                        </div>
                        
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                          <h4 className="text-sm font-medium text-[#0072BC] mb-2">Payment Method</h4>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#8DC63F] rounded-lg flex items-center justify-center">
                              <FaWallet className="text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-800">Telebirr</p>
                              <p className="text-xs text-gray-600">Secure mobile payment</p>
                            </div>
                          </div>
                        </div>

                        <motion.button
                          type="submit"
                          className="w-full bg-[#0072BC] text-white rounded-lg py-3 text-sm font-semibold flex items-center justify-center space-x-2 hover:bg-[#005A9C] transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                          whileHover={{ scale: 1.02 }}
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
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Additional Information */}
        <motion.div 
          className="mt-6 bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
          variants={itemVariants}
        >
          <h3 className="text-lg font-semibold text-[#0072BC] mb-3">Top-up Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-center p-3 bg-[#F4F4F4] rounded-lg">
              <p className="font-medium text-[#0072BC]">Instant Top-up</p>
              <p className="text-gray-600">Funds added immediately after payment</p>
            </div>
            <div className="text-center p-3 bg-[#F4F4F4] rounded-lg">
              <p className="font-medium text-[#0072BC]">24/7 Service</p>
              <p className="text-gray-600">Available anytime</p>
            </div>
            <div className="text-center p-3 bg-[#F4F4F4] rounded-lg">
              <p className="font-medium text-[#0072BC]">Secure Payment</p>
              <p className="text-gray-600">Protected by Telebirr</p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Recharge;