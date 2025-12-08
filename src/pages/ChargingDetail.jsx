import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaBolt, 
  FaStop, 
  FaChartBar, 
  FaMoneyBillWave, 
  FaClock, 
  FaCarBattery, 
  FaBatteryHalf, 
  FaHourglassHalf,
  FaCar,
  FaThermometerHalf,
  FaPlug,
  FaWallet,
  FaPercentage,
  FaTachometerAlt,
  FaBatteryFull,
  FaMapMarkerAlt,
  FaIdCard
} from 'react-icons/fa';
import { miniappGetSessionStatus, miniappStopCharging } from '../services/api';

const ChargingDetail = () => {
  const { sessionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stopping, setStopping] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    const fetchSessionStatus = async () => {
      try {
        const response = await miniappGetSessionStatus({ session_id: sessionId });
        
        if (response.data.success) {
          setSession(response.data.session);
          setLastUpdated(new Date());
        } else {
          setError('Failed to fetch session details');
        }
      } catch (err) {
        console.error('Error fetching session:', err);
        setError('Error loading charging session: ' + (err.response?.data?.error || err.message));
      } finally {
        setLoading(false);
      }
    };

    if (sessionId) {
      fetchSessionStatus();
      // Set up polling for real-time updates
      const interval = setInterval(fetchSessionStatus, 5000); // Poll every 5 seconds
      return () => clearInterval(interval);
    }
  }, [sessionId]);

  const handleStopCharging = async () => {
    if (!sessionId) return;

    if (!window.confirm('Are you sure you want to stop charging?')) {
      return;
    }

    setStopping(true);
    try {
      const response = await miniappStopCharging({
        session_id: sessionId
      });

      if (response.data.success) {
        // Update session with final data
        setSession(response.data.session);
        // Show success message
        setTimeout(() => {
          navigate('/');
        }, 3000);
      } else {
        setError('Failed to stop charging: ' + (response.data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error stopping charging:', err);
      setError('Error stopping charging: ' + (err.response?.data?.error || err.message));
    } finally {
      setStopping(false);
    }
  };

  const handleClose = () => {
    navigate('/');
  };

  if (!sessionId) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-800 bg-gradient-to-br from-gray-50 to-gray-100">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8 max-w-md"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-[#8DC63F] to-[#0072BC] rounded-full flex items-center justify-center mx-auto mb-6">
            <FaBolt className="text-4xl text-white" />
          </div>
          <h1 className="text-2xl font-bold mb-4">No Active Charging Session</h1>
          <p className="text-gray-600 mb-8">Please scan a QR code or start a charging session to view details.</p>
          <button
            onClick={() => navigate('/qr-scan')}
            className="px-8 py-4 bg-gradient-to-r from-[#8DC63F] to-[#0072BC] text-white rounded-full text-lg font-semibold shadow-lg transform hover:scale-105 transition-all duration-300"
          >
            Start Charging Session
          </button>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-800 bg-gradient-to-br from-gray-50 to-gray-100">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-[#8DC63F] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold mb-2">Loading Session Details</h2>
          <p className="text-gray-600">Fetching real-time charging information...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-800 bg-gradient-to-br from-gray-50 to-gray-100">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8 max-w-md"
        >
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBolt className="text-2xl text-red-500" />
          </div>
          <h2 className="text-xl font-semibold mb-4">Error Loading Session</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-gradient-to-r from-[#8DC63F] to-[#0072BC] text-white rounded-full font-semibold hover:opacity-90 transition-all"
          >
            Back to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-800 bg-gradient-to-br from-gray-50 to-gray-100">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8"
        >
          <h2 className="text-xl font-semibold mb-4">Session Not Found</h2>
          <p className="text-gray-600 mb-6">The requested charging session could not be found.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-gradient-to-r from-[#8DC63F] to-[#0072BC] text-white rounded-full font-semibold hover:opacity-90 transition-all"
          >
            Back to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  // Helper functions
  const formatDuration = (minutes) => {
    if (!minutes) return '0m';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'In progress';
    try {
      return new Date(dateString).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } catch (e) {
      return dateString;
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateString;
    }
  };

  const getChargingSpeedLabel = (speed) => {
    switch(speed) {
      case 'fast': return { label: 'Fast', color: 'bg-green-500' };
      case 'normal': return { label: 'Normal', color: 'bg-blue-500' };
      case 'slow': return { label: 'Slow', color: 'bg-yellow-500' };
      default: return { label: 'Unknown', color: 'bg-gray-500' };
    }
  };

  const getSessionStatusColor = (status) => {
    switch(status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'stopped': return 'bg-red-100 text-red-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Data extraction
  const statusColor = getSessionStatusColor(session.status);
  const chargingSpeed = getChargingSpeedLabel(session.live_metrics?.charging_speed || 'slow');
  const station = session.station || {};
  const vehicle = session.vehicle || {};
  const liveCounting = session.live_counting || {};
  const liveMetrics = session.live_metrics || {};
  const wallet = liveCounting.wallet || {};
  const power = liveCounting.power || {};
  const energy = liveCounting.energy || {};
  const costBreakdown = liveCounting.cost_breakdown || {};
  const pricingAdjustments = session.pricing_adjustments || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Charging Session Details</h1>
            <div className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor}`}>
              {session.status?.toUpperCase()}
            </div>
          </div>
          <p className="text-gray-600">Real-time monitoring of your charging session</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Stats */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center mb-2">
                  <FaCarBattery className="text-[#8DC63F] mr-2" />
                  <span className="text-sm text-gray-600">Energy</span>
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {(session.energy_delivered_kwh || 0).toFixed(2)} kWh
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Rate: {(energy.rate_kwh_per_hour || 0).toFixed(1)} kWh/h
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center mb-2">
                  <FaMoneyBillWave className="text-[#0072BC] mr-2" />
                  <span className="text-sm text-gray-600">Cost</span>
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {(session.current_cost || 0).toFixed(2)} ETB
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Rate: {(liveMetrics.cost_per_minute || 0).toFixed(2)} ETB/min
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center mb-2">
                  <FaClock className="text-purple-500 mr-2" />
                  <span className="text-sm text-gray-600">Duration</span>
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {formatDuration(session.duration_minutes)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {liveCounting.elapsed_formatted || '00:00:00'}
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center mb-2">
                  <FaChartBar className="text-orange-500 mr-2" />
                  <span className="text-sm text-gray-600">Power</span>
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {(power.current_kw || 0).toFixed(1)} kW
                </p>
                <div className="flex items-center mt-1">
                  <div className={`w-2 h-2 rounded-full ${chargingSpeed.color} mr-1`}></div>
                  <span className="text-xs text-gray-600">{chargingSpeed.label}</span>
                </div>
              </div>
            </div>

            {/* Vehicle Information */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <FaCar className="text-[#8DC63F] mr-2" />
                Vehicle Information
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Vehicle</label>
                  <p className="font-medium text-gray-800">
                    {vehicle.make && vehicle.model ? `${vehicle.make} ${vehicle.model}` : 'Not specified'}
                  </p>
                  {vehicle.plate_number && (
                    <p className="text-sm text-gray-600 mt-1">{vehicle.plate_number}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Battery</label>
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-[#8DC63F] h-2.5 rounded-full" 
                        style={{ width: `${vehicle.battery_percent || 0}%` }}
                      ></div>
                    </div>
                    <span className="ml-2 text-sm font-medium text-gray-800">
                      {vehicle.battery_percent || 0}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Target: {vehicle.battery_target_percent || 100}%
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Time to Full</label>
                  <p className="font-medium text-gray-800">
                    {formatDuration(vehicle.estimated_time_to_full_minutes)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Speed: {vehicle.charging_speed_kw || 0} kW
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Temperature</label>
                  <div className="flex items-center">
                    <FaThermometerHalf className="text-red-500 mr-1" />
                    <p className="font-medium text-gray-800">
                      {vehicle.temperature_celsius ? `${vehicle.temperature_celsius}°C` : '--'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Charging Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Station Information */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FaMapMarkerAlt className="text-[#0072BC] mr-2" />
                  Station Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Station Name</label>
                    <p className="font-medium text-gray-800">{station.name || 'N/A'}</p>
                    <p className="text-sm text-gray-600">{station.location || ''}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Station ID</label>
                      <p className="font-medium text-gray-800">{station.station_id || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Max Power</label>
                      <p className="font-medium text-gray-800">{station.max_power_kw || 0} kW</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Wallet Information */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FaWallet className="text-green-500 mr-2" />
                  Wallet Balance
                </h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Current Balance</span>
                      <span className="font-medium text-gray-800">{wallet.current_balance?.toFixed(2) || '0.00'} ETB</span>
                    </div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Spent So Far</span>
                      <span className="font-medium text-gray-800">{wallet.amount_spent_so_far?.toFixed(2) || '0.00'} ETB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Estimated After</span>
                      <span className="font-medium text-gray-800">{wallet.estimated_after_session?.toFixed(2) || '0.00'} ETB</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Session Timeline & Actions */}
          <div className="space-y-6">
            {/* Session Timeline */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Session Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#8DC63F] rounded-full flex items-center justify-center">
                    <FaBolt className="text-white text-sm" />
                  </div>
                  <div className="ml-4">
                    <p className="font-medium text-gray-800">Charging Started</p>
                    <p className="text-sm text-gray-600">{formatDateTime(session.start_time)}</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    session.end_time ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    <FaBatteryFull className={`text-sm ${session.end_time ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <div className="ml-4">
                    <p className={`font-medium ${session.end_time ? 'text-gray-800' : 'text-gray-500'}`}>
                      {session.end_time ? 'Charging Completed' : 'In Progress'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {session.end_time ? formatDateTime(session.end_time) : 'Estimated completion: ' + formatDuration(vehicle.estimated_time_to_full_minutes)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#0072BC] rounded-full flex items-center justify-center">
                    <FaIdCard className="text-white text-sm" />
                  </div>
                  <div className="ml-4">
                    <p className="font-medium text-gray-800">Session ID</p>
                    <p className="text-sm text-gray-600 font-mono">{session.session_id}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Cost Breakdown */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Cost Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Electricity</span>
                  <span className="font-medium">{costBreakdown.electricity?.toFixed(2) || 0} ETB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Service Fee</span>
                  <span className="font-medium">{costBreakdown.service?.toFixed(2) || 0} ETB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Parking Fee</span>
                  <span className="font-medium">{costBreakdown.parking?.toFixed(2) || 0} ETB</span>
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-800">Total</span>
                    <span className="font-bold text-gray-800">{costBreakdown.total?.toFixed(2) || 0} ETB</span>
                  </div>
                </div>
                {pricingAdjustments.multiplier !== 1 && (
                  <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                    <p className="text-xs text-yellow-800">
                      Tariff multiplier: {pricingAdjustments.multiplier}x applied
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Session Actions</h3>
              <div className="space-y-3">
                {session.status === 'active' ? (
                  <motion.button
                    onClick={handleStopCharging}
                    disabled={stopping}
                    className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 disabled:from-red-300 disabled:to-red-400 text-white py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-all disabled:cursor-not-allowed"
                    whileHover={{ scale: stopping ? 1 : 1.02 }}
                    whileTap={{ scale: stopping ? 1 : 0.98 }}
                  >
                    {stopping ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Stopping...</span>
                      </>
                    ) : (
                      <>
                        <FaStop />
                        <span>Stop Charging Session</span>
                      </>
                    )}
                  </motion.button>
                ) : (
                  <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                    <FaBolt className="text-2xl text-green-500 mx-auto mb-2" />
                    <p className="font-semibold text-green-700">Session Completed</p>
                    <p className="text-sm text-green-600 mt-1">
                      Final cost: {session.final_cost?.toFixed(2) || '0.00'} ETB
                    </p>
                    <button
                      onClick={handleClose}
                      className="mt-4 px-6 py-2 bg-gradient-to-r from-[#8DC63F] to-[#0072BC] text-white rounded-lg font-semibold hover:opacity-90 transition-all"
                    >
                      Back to Dashboard
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Last Updated */}
            <div className="text-center text-sm text-gray-500">
              {lastUpdated && (
                <p>Last updated: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              )}
              <p className="mt-1">Updates every 5 seconds</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ChargingDetail;