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
    doc.text('Recharge Receipt', 20, 20);
    doc.setFontSize(12);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 40);
    doc.text(`Amount: ${formData.amount} ETB`, 20, 50);
    doc.text(`Payment Method: Telebirr`, 20, 60);
    doc.text(`Balance After Recharge: ${user.balance}`, 20, 70);
    doc.save(`recharge_receipt_${Date.now()}.pdf`);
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
      className=" bg-gray-100 px-4 py-8 sm:px-6 lg:px-8 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-8 text-center">
        Recharge via Telebirr
      </h1>

      <div className="max-w-4xl mx-auto w-full">
        <motion.div
          className="bg-white rounded-2xl shadow-lg p-6"
          variants={itemVariants}
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Balance and Quick Amounts */}
            <div className="w-full md:w-1/3 flex flex-col gap-4">
              <motion.div
                className="bg-lime-50 p-4 rounded-xl flex items-center"
                variants={itemVariants}
              >
                <FaWallet className="text-2xl text-lime-600 mr-3" />
                <div>
                  <p className="text-sm text-gray-600">Current Balance</p>
                  <p className="text-xl font-semibold text-gray-800">{user.balance}</p>
                </div>
              </motion.div>
              <div className="grid grid-cols-2 gap-3">
                {quickAmounts.map((amount) => (
                  <motion.button
                    key={amount}
                    onClick={() => handleQuickAmount(amount)}
                    className={`p-3 rounded-lg bg-gray-100 text-gray-800 font-medium text-sm hover:bg-lime-100 transition-all duration-300
                      ${formData.amount === amount.toString() ? 'bg-lime-200 text-lime-800 ring-2 ring-lime-300' : ''}`}
                    variants={itemVariants}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {amount} ETB
                  </motion.button>
                ))}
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
                <div className="p-4 bg-gray-50 rounded-xl">
                  {isSubmitted ? (
                    <motion.div
                      className="text-center"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        Recharge Successful!
                      </h2>
                      <p className="text-gray-600 text-sm mb-4">
                        Your account has been recharged with {formData.amount} ETB via Telebirr.
                      </p>
                      <motion.button
                        onClick={handleDownloadReceipt}
                        className="inline-flex items-center bg-lime-300 text-white px-4 py-2 rounded-lg font-medium hover:bg-lime-400 transition-all duration-300"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <FaDownload className="mr-2" />
                        Download Receipt
                      </motion.button>
                    </motion.div>
                  ) : (
                    <>
                      <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        Recharge with Telebirr
                      </h2>
                      <p className="text-gray-600 text-sm mb-4">
                        Enter an amount or select from the options to recharge your account.
                      </p>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Recharge Amount (ETB)
                          </label>
                          <input
                            type="number"
                            name="amount"
                            value={formData.amount}
                            onChange={handleInputChange}
                            placeholder="Enter amount (e.g., 100.00)"
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-lime-300 transition-all duration-200"
                            required
                          />
                        </div>
                        <motion.button
                          type="submit"
                          className="w-full bg-slate-950 text-white rounded-lg py-3 text-sm font-medium flex items-center justify-center space-x-2 hover:bg-lime-400 transition-all duration-300 disabled:cursor-not-allowed"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={!formData.amount}
                        >
                          <FaPaperPlane />
                          <span className='font-semibold text-white'>Recharge Now</span>
                        </motion.button>
                      </form>
                    </>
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

export default Recharge;