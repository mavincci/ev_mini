import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  FaChargingStation,
  FaClock,
  FaMoneyBillWave,
  FaIdCard,
  FaAngleRight,
  FaDownload,
  FaTimes,
  FaLeaf,
  FaBolt,
  FaRecycle,
  FaCar,
  FaSpinner
} from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import { miniappGetChargingHistory } from '../services/api'; // Import the API function
import { useNavigate } from 'react-router-dom';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 10
    }
  }
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 }
};

const Record = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filter, setFilter] = useState('all');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalStats, setTotalStats] = useState({
    sessions: 0,
    totalCost: 0,
    totalCO2: 0,
    totalPower: 0
  });
  const navigate = useNavigate();
  // Fetch charging history on component mount
  useEffect(() => {
    fetchChargingHistory();
  }, []);

  const fetchChargingHistory = async () => {
    try {
      setLoading(true);
      const response = await miniappGetChargingHistory({
        limit: 50,
        offset: 0
      });
      
      if (response.data.success) {
        // Transform API data to match component format
        const transformedRecords = response.data.sessions.map(session => ({
          id: session.id,
          session_id: session.id,
          station: session.station,
          station_id: session.station_id,
          startTime: formatDateTime(session.start_time),
          start_time_iso: session.start_time,
          end_time: session.end_time,
          duration: formatDuration(session.duration),
          duration_minutes: session.duration,
          cost: `${session.cost.toFixed(2)} ETB`,
          cost_value: session.cost,
          status: session.status,
          powerConsumed: session.power_consumed,
          energy_kwh: session.energy_kwh,
          paymentMethod: session.payment_method,
          vehicleType: 'Electric Vehicle', // Default since API doesn't provide vehicle type
          co2Saved: session.co2_saved,
          co2_saved_value: parseFloat(session.co2_saved) || 0,
          efficiency: session.efficiency,
          efficiency_value: parseFloat(session.efficiency) || 0
        }));
        
        setRecords(transformedRecords);
        
        // Calculate total stats from API response
        setTotalStats({
          sessions: response.data.total_sessions || transformedRecords.length,
          totalCost: response.data.total_cost || 
            transformedRecords.reduce((sum, record) => sum + record.cost_value, 0).toFixed(2),
          totalCO2: transformedRecords.reduce((sum, record) => sum + record.co2_saved_value, 0).toFixed(1),
          totalPower: response.data.total_energy || 
            transformedRecords.reduce((sum, record) => sum + record.energy_kwh, 0).toFixed(0)
        });
      }
    } catch (err) {
      console.error('Error fetching charging history:', err);
      setError(err.response?.data?.error || 'Failed to load charging history');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '0m';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleDownload = (record) => {
    const doc = new jsPDF();

    // Header using Lemon Green
    doc.setFillColor(141, 198, 63); // #8DC63F
    doc.rect(0, 0, 210, 40, 'F');

    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text('Charging Record', 20, 25);

    // Content
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Order ID: ${record.id}`, 20, 60);
    doc.text(`Station: ${record.station}`, 20, 70);
    doc.text(`Start Time: ${record.startTime}`, 20, 80);
    doc.text(`Duration: ${record.duration}`, 20, 90);
    doc.text(`Cost: ${record.cost}`, 20, 100);
    doc.text(`Power Consumed: ${record.powerConsumed}`, 20, 110);
    doc.text(`CO₂ Saved: ${record.co2Saved}`, 20, 120);
    doc.text(`Efficiency: ${record.efficiency}`, 20, 130);
    doc.text(`Payment Method: ${record.paymentMethod}`, 20, 140);
    doc.text(`Vehicle Type: ${record.vehicleType}`, 20, 150);
    if (record.session_id) {
      doc.text(`Session ID: ${record.session_id}`, 20, 160);
    }

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128);
    doc.text('Generated by EcoCharge - Powering Sustainable Mobility', 20, 280);

    doc.save(`charging_record_${record.id}.pdf`);
  };

  const filteredRecords = filter === 'all' 
    ? records 
    : records.filter((record) => record.status.toLowerCase() === filter.toLowerCase());

  const HeaderBar = () => (
    <header
      className="w-full rounded-3xl mb-6 px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between shadow-md"
      style={{ backgroundColor: '#8DC63F' }} // Lemon Green
    >
      <div className="flex flex-col">
        <span className="text-xs sm:text-sm font-medium text-white/80">
          Home &gt; Charging History
        </span>
        <h1 className="text-lg sm:text-2xl font-bold text-white">
          Charging History
        </h1>
      </div>
      <div className="text-right text-xs sm:text-sm text-white/90">
        <p className="font-semibold">EcoCharge</p>
        <p className="opacity-90">Your Sessions &amp; Impact</p>
      </div>
    </header>
  );

  // Loading state
  if (loading) {
    return (
      <motion.div
        className="min-h-screen font-sans flex items-center justify-center"
        style={{ backgroundColor: '#FFFFFF' }}
        initial="hidden"
        animate="visible"
      >
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#8DC63F' }}>
            <FaSpinner className="text-white text-2xl animate-spin" />
          </div>
          <p className="text-lg font-medium" style={{ color: '#555555' }}>
            Loading charging history...
          </p>
        </div>
      </motion.div>
    );
  }

  // Error state
  if (error) {
    return (
      <motion.div
        className="min-h-screen font-sans flex items-center justify-center p-4"
        style={{ backgroundColor: '#FFFFFF' }}
        initial="hidden"
        animate="visible"
      >
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#F44336' }}>
            <FaTimes className="text-white text-2xl" />
          </div>
          <p className="text-lg font-medium mb-2" style={{ color: '#555555' }}>
            Error Loading Data
          </p>
          <p className="text-sm mb-4" style={{ color: '#777777' }}>
            {error}
          </p>
          <button
            onClick={fetchChargingHistory}
            className="px-6 py-2 rounded-xl font-medium"
            style={{ backgroundColor: '#8DC63F', color: '#FFFFFF' }}
          >
            Retry
          </button>
        </div>
      </motion.div>
    );
  }
    const goToSession = (record) => {
    if (!record?.session_id) return;
    // Assumes your route is something like <Route path="/charging/:sessionId" ... />
    navigate(`/charging-detail/${record.session_id}`);
  };
  return (
    <motion.div
      className="min-h-screen font-sans relative pb-20 sm:pb-10"
      style={{ backgroundColor: '#FFFFFF' }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10 max-w-screen-xl">
        <HeaderBar />

        {/* Intro text */}
        <div className="mb-6 sm:mb-8 max-w-2xl">
          <motion.p
            className="text-sm sm:text-base"
            style={{ color: '#555555' }}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            Track your charging sessions, spending, and environmental impact
            with a clear overview of your activity.
          </motion.p>
        </div>

        {/* Stats Overview */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 max-w-4xl"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div
            className="rounded-2xl p-4 text-center shadow-sm"
            style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4' }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2"
              style={{ backgroundColor: '#8DC63F' }}
            >
              <FaBolt className="text-white text-lg" />
            </div>
            <div
              className="text-2xl font-bold"
              style={{ color: '#231F20' }}
            >
              {totalStats.sessions}
            </div>
            <div className="text-sm" style={{ color: '#555555' }}>
              Total Sessions
            </div>
          </div>

          <div
            className="rounded-2xl p-4 text-center shadow-sm"
            style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4' }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2"
              style={{ backgroundColor: '#0072BC' }}
            >
              <FaMoneyBillWave className="text-white text-lg" />
            </div>
            <div
              className="text-2xl font-bold"
              style={{ color: '#231F20' }}
            >
              {totalStats.totalCost} ETB
            </div>
            <div className="text-sm" style={{ color: '#555555' }}>
              Total Spent
            </div>
          </div>

          <div
            className="rounded-2xl p-4 text-center shadow-sm"
            style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4' }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2"
              style={{ backgroundColor: '#8DC63F' }}
            >
              <FaLeaf className="text-white text-lg" />
            </div>
            <div
              className="text-2xl font-bold"
              style={{ color: '#231F20' }}
            >
              {totalStats.totalCO2} kg
            </div>
            <div className="text-sm" style={{ color: '#555555' }}>
              CO₂ Saved
            </div>
          </div>

          <div
            className="rounded-2xl p-4 text-center shadow-sm"
            style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4' }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2"
              style={{ backgroundColor: '#231F20' }}
            >
              <FaRecycle className="text-white text-lg" />
            </div>
            <div
              className="text-2xl font-bold"
              style={{ color: '#231F20' }}
            >
              {totalStats.totalPower} kWh
            </div>
            <div className="text-sm" style={{ color: '#555555' }}>
              Green Energy
            </div>
          </div>
        </motion.div>

        {/* Filter Buttons */}
        <motion.div
          className="flex justify-center mb-8"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          <div
            className="rounded-2xl p-2 shadow-sm flex"
            style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4' }}
          >
            <button
              onClick={() => setFilter('all')}
              className="px-4 py-2 rounded-xl font-medium text-sm sm:text-base transition-all duration-300"
              style={
                filter === 'all'
                  ? {
                      backgroundColor: '#8DC63F',
                      color: '#FFFFFF',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.12)'
                    }
                  : {
                      color: '#555555'
                    }
              }
            >
              All Sessions
            </button>
            <button
              onClick={() => setFilter('completed')}
              className="px-4 py-2 rounded-xl font-medium text-sm sm:text-base transition-all duration-300"
              style={
                filter === 'completed'
                  ? {
                      backgroundColor: '#8DC63F',
                      color: '#FFFFFF',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.12)'
                    }
                  : {
                      color: '#555555'
                    }
              }
            >
              Completed
            </button>
          </div>
        </motion.div>

        {/* Records Grid */}
        <AnimatePresence>
          {filteredRecords.length ? (
            <motion.div
              className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl"
              variants={containerVariants}
            >
              {filteredRecords.map((record) => (
                <motion.div
                  key={record.id}
                  className="relative p-6 rounded-3xl shadow-sm flex flex-col justify-between transition-all duration-300 cursor-pointer group"
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #F4F4F4'
                  }}
                  variants={itemVariants}
                  whileHover={{
                    y: -5,
                    scale: 1.02,
                    boxShadow: '0 12px 28px rgba(0,0,0,0.06)'
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedRecord(record)}
                >
                  {/* Status Badge */}
                  <div className="absolute top-4 right-4">
                    <span
                      className="text-xs font-bold px-3 py-1 rounded-full shadow-sm"
                      style={{
                        backgroundColor: record.status.toLowerCase() === 'completed' ? '#8DC63F' : 
                                       record.status.toLowerCase() === 'active' ? '#0072BC' : 
                                       record.status.toLowerCase() === 'cancelled' ? '#F44336' : '#FF9800',
                        color: '#FFFFFF'
                      }}
                    >
                      {record.status}
                    </span>
                  </div>

                  {/* Header */}
                  <div className="flex items-start mb-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mr-4 flex-shrink-0"
                      style={{ backgroundColor: '#0072BC' }}
                    >
                      <FaChargingStation className="text-white text-xl" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3
                        className="text-xl font-bold leading-tight mb-1 transition-colors duration-300"
                        style={{ color: '#231F20' }}
                      >
                        {record.station}
                      </h3>
                      <p
                        className="text-sm flex items-center"
                        style={{ color: '#555555' }}
                      >
                        <FaCar className="mr-1" />
                        {record.vehicleType}
                      </p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-3 text-sm mb-4">
                    <div className="flex items-center justify-between">
                      <span
                        className="flex items-center"
                        style={{ color: '#555555' }}
                      >
                        <FaIdCard
                          className="mr-2"
                          style={{ color: '#8DC63F' }}
                        />
                        Order ID:
                      </span>
                      <span
                        className="font-semibold"
                        style={{ color: '#231F20' }}
                      >
                        {record.id}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span
                        className="flex items-center"
                        style={{ color: '#555555' }}
                      >
                        <FaClock
                          className="mr-2"
                          style={{ color: '#8DC63F' }}
                        />
                        Duration:
                      </span>
                      <span
                        className="font-semibold"
                        style={{ color: '#231F20' }}
                      >
                        {record.duration}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span
                        className="flex items-center"
                        style={{ color: '#555555' }}
                      >
                        <FaLeaf
                          className="mr-2"
                          style={{ color: '#8DC63F' }}
                        />
                        CO₂ Saved:
                      </span>
                      <span
                        className="font-semibold"
                        style={{ color: '#231F20' }}
                      >
                        {record.co2Saved}
                      </span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div
                    className="pt-4 flex items-center justify-between"
                    style={{ borderTop: '1px solid #F4F4F4' }}
                  >
                    <div>
                      <p
                        className="text-2xl font-bold"
                        style={{ color: '#231F20' }}
                      >
                        {record.cost}
                      </p>
                      <p
                        className="text-sm"
                        style={{ color: '#777777' }}
                      >
                        {record.powerConsumed}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <motion.button
                        className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
                        style={{
                          backgroundColor: '#F4F4F4',
                          color: '#0072BC'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(record);
                        }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <FaDownload className="text-lg" />
                      </motion.button>
                      <motion.button
                        className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
                        style={{
                          backgroundColor: '#8DC63F',
                          color: '#FFFFFF'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecord(record);
                        }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <FaAngleRight className="text-lg" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              className="text-center p-12 rounded-3xl shadow-sm max-w-md mx-auto mt-10"
              style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4' }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: '#F4F4F4' }}
              >
                <FaChargingStation
                  className="text-2xl"
                  style={{ color: '#8DC63F' }}
                />
              </div>
              <p
                className="text-xl font-medium mb-4"
                style={{ color: '#555555' }}
              >
                No charging records found
              </p>
              <p style={{ color: '#777777' }}>
                Start your first charging session to see history here!
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Detail Modal */}
       <AnimatePresence>
  {selectedRecord && (
    <motion.div
      className="fixed inset-0 flex items-center justify-center max-h-[95vh] z-[9999]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.35)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={() => setSelectedRecord(null)}
    >
      <motion.div
        className="bg-white rounded-3xl shadow-2xl border border-[#F4F4F4] max-w-md w-full max-h-[90vh] flex flex-col"
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="p-8 pb-4 flex flex-col items-center text-center">
          <button
            className="absolute top-6 right-6 text-[#999999] hover:text-[#555555] transition-colors"
            onClick={() => setSelectedRecord(null)}
          >
            <FaTimes className="text-xl" />
          </button>

          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#0072BC' }}
          >
            <FaChargingStation className="text-white text-2xl" />
          </div>

          <h2 className="text-2xl font-bold" style={{ color: '#231F20' }}>
            Charging Details
          </h2>
          <p className="font-medium mt-1" style={{ color: '#8DC63F' }}>
            {selectedRecord.station}
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-8 pb-6">
          <div className="space-y-4 text-sm">
            {[
              { icon: FaIdCard, label: 'Order ID', value: selectedRecord.id },
              { icon: FaCar, label: 'Vehicle', value: selectedRecord.vehicleType },
              { icon: FaClock, label: 'Start Time', value: selectedRecord.startTime },
              { icon: FaClock, label: 'Duration', value: selectedRecord.duration },
              { icon: FaMoneyBillWave, label: 'Cost', value: selectedRecord.cost },
              { icon: FaBolt, label: 'Power Consumed', value: selectedRecord.powerConsumed },
              { icon: FaLeaf, label: 'CO₂ Saved', value: selectedRecord.co2Saved },
              { icon: FaRecycle, label: 'Efficiency', value: selectedRecord.efficiency },
              { icon: FaMoneyBillWave, label: 'Payment Method', value: selectedRecord.paymentMethod },
              ...(selectedRecord.session_id
                ? [{ icon: FaIdCard, label: 'Session ID', value: selectedRecord.session_id }]
                : []),
            ].map((item, index, array) => (
              <div
                key={index}
                className="flex items-center justify-between py-2"
                style={{
                  borderBottom:
                    index === array.length - 1 ? 'none' : '1px solid #F4F4F4',
                }}
              >
                <span className="flex items-center" style={{ color: '#555555' }}>
                  <item.icon className="mr-3" style={{ color: '#8DC63F' }} />
                  {item.label}:
                </span>
                <span className="font-semibold text-right" style={{ color: '#231F20' }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

                {/* Fixed Footer */}
        <div className="px-8 pb-8 pt-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* NEW: Show "Go to Live Session" only for active sessions with a session_id */}
            {selectedRecord?.session_id &&
              selectedRecord?.status?.toLowerCase() === 'active' && (
                <motion.button
                  className="w-full inline-flex justify-center items-center px-6 py-3 rounded-xl font-semibold text-white shadow-lg transition-all duration-300"
                  style={{
                    backgroundColor: '#8DC63F',
                    boxShadow: '0 6px 16px rgba(0,0,0,0.18)'
                  }}
                  onClick={() => {
                    setSelectedRecord(null);
                    goToSession(selectedRecord);
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaBolt className="mr-2" />
                  Go to Live Session
                </motion.button>
              )}

            <motion.button
              className="w-full inline-flex justify-center items-center px-6 py-3 rounded-xl font-semibold text-white shadow-lg transition-all duration-300"
              style={{
                backgroundColor: '#0072BC',
                boxShadow: '0 6px 16px rgba(0,0,0,0.18)'
              }}
              onClick={() => handleDownload(selectedRecord)}
              whileTap={{ scale: 0.95 }}
            >
              <FaDownload className="mr-2" />
              Download PDF
            </motion.button>
          </div>
        </div>

      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
      </div>

      {/* Brand line at bottom */}
      <div
        className="w-full h-[3px] mt-4"
        style={{ backgroundColor: '#8DC63F' }}
      />
    </motion.div>
  );
};

export default Record;