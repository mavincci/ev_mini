import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaWallet, FaPaperPlane, FaDownload } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';

const Recharge = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ amount: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [user, setUser] = useState({ balance: '0.00 ETB' });

  // Predefined recharge amounts
  const quickAmounts = [50, 100, 200, 500, 1000, 2000, 3000, 5000];

  // Fetch user balance from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser({ balance: userData.balance || '0.00 ETB' });
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  const handleInputChange = (e) => {
    const { value } = e.target;
    setFormData({ amount: value });
  };

  const handleQuickAmount = (amount) => {
    setFormData({ amount: amount.toString() });
  };

  const handleDownloadReceipt = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Ethio Telecom - Recharge Receipt', 20, 20);
    doc.setFontSize(12);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 40);
    doc.text(`Amount: ${formData.amount} ETB`, 20, 50);
    doc.text(`Payment Method: Telebirr`, 20, 60);
    doc.text(`Balance After Recharge: ${user.balance}`, 20, 70);
    doc.text('Thank you for choosing Ethio Telecom', 20, 85);
    doc.save(`ethio_telecom_receipt_${Date.now()}.pdf`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate Telebirr payment processing
    console.log('Recharge submitted:', { amount: formData.amount, paymentMethod: 'Telebirr' });
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ amount: '' });
      navigate('/profile');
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
        Mobile Recharge
      </h1>

      <div className="max-w-4xl mx-auto w-full">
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
                  <p className="text-xl font-semibold text-[#0072BC]">{user.balance}</p>
                </div>
              </motion.div>
              
              <div>
                <h3 className="text-sm font-medium text-[#0072BC] mb-3">Quick Recharge Amounts</h3>
                <div className="grid grid-cols-2 gap-3">
                  {quickAmounts.map((amount) => (
                    <motion.button
                      key={amount}
                      onClick={() => handleQuickAmount(amount)}
                      className={`p-3 rounded-lg border border-gray-300 text-gray-800 font-medium text-sm transition-all duration-300
                        ${formData.amount === amount.toString() 
                          ? 'bg-[#BDC63F] text-white border-[#BDC63F] ring-2 ring-[#BDC63F] ring-opacity-50' 
                          : 'bg-white hover:bg-[#BDC63F] hover:text-white hover:border-[#BDC63F]'}`}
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

            {/* Recharge Form or Confirmation */}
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
                      <div className="w-16 h-16 bg-[#BDC63F] rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaPaperPlane className="text-white text-xl" />
                      </div>
                      <h2 className="text-xl font-semibold text-[#0072BC] mb-2">
                        Recharge Successful!
                      </h2>
                      <p className="text-gray-600 text-sm mb-6">
                        Your account has been recharged with <span className="font-semibold text-[#0072BC]">{formData.amount} ETB</span> via Telebirr.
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
                          onClick={handleDownloadReceipt}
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
                        Recharge with Telebirr
                      </h2>
                      <p className="text-gray-600 text-sm mb-6">
                        Enter an amount or select from the options to recharge your mobile account.
                      </p>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-[#0072BC] mb-2">
                            Recharge Amount (ETB)
                          </label>
                          <input
                            type="number"
                            name="amount"
                            value={formData.amount}
                            onChange={handleInputChange}
                            placeholder="Enter amount (e.g., 100.00)"
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#BDC63F] focus:border-[#BDC63F] transition-all duration-200"
                            required
                            min="1"
                          />
                        </div>
                        
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                          <h4 className="text-sm font-medium text-[#0072BC] mb-2">Payment Method</h4>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#BDC63F] rounded-lg flex items-center justify-center">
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
                          disabled={!formData.amount}
                        >
                          <FaPaperPlane />
                          <span>Recharge Now</span>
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
          <h3 className="text-lg font-semibold text-[#0072BC] mb-3">Recharge Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-center p-3 bg-[#F4F4F4] rounded-lg">
              <p className="font-medium text-[#0072BC]">Instant Activation</p>
              <p className="text-gray-600">Recharge applied immediately</p>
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