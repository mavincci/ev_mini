import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { FaChargingStation, FaClock, FaMoneyBillWave, FaIdCard, FaAngleRight, FaDownload, FaTimes } from 'react-icons/fa';
import { jsPDF } from 'jspdf';

// Mock charging records
const records = [
  {
    id: 'ORD001',
    station: 'Adonai Mall, Bole',
    startTime: '2025-07-24 08:00 AM',
    duration: '2h 30m',
    cost: '50.00 ETB',
    status: 'Completed',
    powerConsumed: '15 kWh',
    paymentMethod: 'Mobile Payment',
    vehicleType: 'Tesla Model 3',
  },
  {
    id: 'ORD002',
    station: 'Edna Mall Parking, Bole',
    startTime: '2025-07-23 02:00 PM',
    duration: '1h 45m',
    cost: '35.50 ETB',
    status: 'Completed',
    powerConsumed: '12 kWh',
    paymentMethod: 'Credit Card',
    vehicleType: 'Nissan Leaf',
  },
  {
    id: 'ORD003',
    station: 'Meskel Square Underground',
    startTime: '2025-07-22 10:30 AM',
    duration: '3h 10m',
    cost: '70.25 ETB',
    status: 'Completed',
    powerConsumed: '20 kWh',
    paymentMethod: 'Mobile Payment',
    vehicleType: 'Hyundai Ioniq',
  },
  {
    id: 'ORD004',
    station: 'CMC Commercial Center',
    startTime: '2025-07-21 09:15 AM',
    duration: '0h 50m',
    cost: '20.00 ETB',
    status: 'Completed',
    powerConsumed: '8 kWh',
    paymentMethod: 'Cash',
    vehicleType: 'BMW i3',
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
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 10,
    },
  },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 },
};

const Record = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const handleDownload = (record) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Charging Record', 20, 20);
    doc.setFontSize(12);
    doc.text(`Order ID: ${record.id}`, 20, 40);
    doc.text(`Station: ${record.station}`, 20, 50);
    doc.text(`Start Time: ${record.startTime}`, 20, 60);
    doc.text(`Duration: ${record.duration}`, 20, 70);
    doc.text(`Cost: ${record.cost}`, 20, 80);
    doc.text(`Power Consumed: ${record.powerConsumed}`, 20, 90);
    doc.text(`Payment Method: ${record.paymentMethod}`, 20, 100);
    doc.text(`Vehicle Type: ${record.vehicleType}`, 20, 110);
    doc.save(`charging_record_${record.id}.pdf`);
  };

  return (
    <motion.div
      className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 bg-gray-50 min-h-screen"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mb-8 text-center">
        Charging History
      </h1>

      <AnimatePresence>
        {records.length ? (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto"
            variants={containerVariants}
          >
            {records.map((record) => (
              <motion.div
                key={record.id}
                className="relative bg-white p-6 rounded-3xl shadow-lg border border-gray-100 flex flex-col justify-between
                           hover:shadow-2xl hover:scale-105 transform transition-all duration-300 cursor-pointer"
                variants={itemVariants}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                {record.status === 'Completed' && (
                  <span className="absolute top-4 right-4 bg-green-200 text-slate-950 text-xs font-bold px-3 py-1 rounded-full">
                    Completed
                  </span>
                )}
                
                <div className="flex flex-col">
                  <div className="flex items-center mb-4">
                    <FaChargingStation className="text-teal-300 text-3xl mr-3" />
                    <h3 className="text-2xl font-bold text-slate-950 leading-tight">
                      {record.station}
                    </h3>
                  </div>
                  
                  <div className="space-y-3 text-sm text-slate-500">
                    <p className="flex items-center">
                      <FaIdCard className="text-slate-400 mr-2" />
                      <span className="font-semibold text-slate-600">Order ID:</span> {record.id}
                    </p>
                    <p className="flex items-center">
                      <FaClock className="text-slate-400 mr-2" />
                      <span className="font-semibold text-slate-600">Start Time:</span> {record.startTime}
                    </p>
                    <p className="flex items-center">
                      <FaClock className="text-slate-400 mr-2" />
                      <span className="font-semibold text-slate-600">Duration:</span> {record.duration}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-3xl font-extrabold text-slate-950">
                    {record.cost}
                  </p>
                  <div className="flex items-center space-x-4">
                    <motion.button
                      className="inline-flex items-center text-teal-300 hover:text-teal-400 font-bold transition-colors duration-200"
                      onClick={() => setSelectedRecord(record)}
                      whileTap={{ scale: 0.95 }}
                    >
                      View Details
                      <FaAngleRight className="ml-2 text-lg" />
                    </motion.button>
                    <motion.button
                      className="inline-flex items-center text-teal-300 hover:text-teal-400 font-bold transition-colors duration-200"
                      onClick={() => handleDownload(record)}
                      whileTap={{ scale: 0.95 }}
                    >
                      <FaDownload className="text-lg" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            className="text-center bg-white p-8 rounded-2xl shadow-lg max-w-md mx-auto mt-10"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xl text-slate-600 font-medium mb-4">
              No charging records found yet.
            </p>
            <p className="text-slate-500">
              Start a charge to see your history here!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedRecord && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedRecord(null)}
          >
            <motion.div
              className="bg-white rounded-2xl p-8 max-w-md w-full relative"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="absolute top-4 right-4 text-slate-600 hover:text-slate-800"
                onClick={() => setSelectedRecord(null)}
              >
                <FaTimes className="text-xl" />
              </button>
              
              <h2 className="text-2xl font-bold text-slate-950 mb-6">Charging Record Details</h2>
              
              <div className="space-y-4 text-sm text-slate-500">
                <p className="flex items-center">
                  <FaIdCard className="text-slate-400 mr-2" />
                  <span className="font-semibold text-slate-600">Order ID:</span> {selectedRecord.id}
                </p>
                <p className="flex items-center">
                  <FaChargingStation className="text-slate-400 mr-2" />
                  <span className="font-semibold text-slate-600">Station:</span> {selectedRecord.station}
                </p>
                <p className="flex items-center">
                  <FaClock className="text-slate-400 mr-2" />
                  <span className="font-semibold text-slate-600">Start Time:</span> {selectedRecord.startTime}
                </p>
                <p className="flex items-center">
                  <FaClock className="text-slate-400 mr-2" />
                  <span className="font-semibold text-slate-600">Duration:</span> {selectedRecord.duration}
                </p>
                <p className="flex items-center">
                  <FaMoneyBillWave className="text-slate-400 mr-2" />
                  <span className="font-semibold text-slate-600">Cost:</span> {selectedRecord.cost}
                </p>
                <p className="flex items-center">
                  <FaChargingStation className="text-slate-400 mr-2" />
                  <span className="font-semibold text-slate-600">Power Consumed:</span> {selectedRecord.powerConsumed}
                </p>
                <p className="flex items-center">
                  <FaMoneyBillWave className="text-slate-400 mr-2" />
                  <span className="font-semibold text-slate-600">Payment Method:</span> {selectedRecord.paymentMethod}
                </p>
                <p className="flex items-center">
                  <FaChargingStation className="text-slate-400 mr-2" />
                  <span className="font-semibold text-slate-600">Vehicle Type:</span> {selectedRecord.vehicleType}
                </p>
              </div>

              <div className="mt-8 flex justify-end">
                <motion.button
                  className="inline-flex items-center bg-teal-300 text-white px-4 py-2 rounded-lg font-bold hover:bg-teal-400 transition-colors duration-200"
                  onClick={() => handleDownload(selectedRecord)}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaDownload className="mr-2" />
                  Download PDF
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Record;