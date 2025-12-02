import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBolt, FaStop, FaChartBar, FaMoneyBillWave, FaClock, FaCarBattery, FaBatteryHalf, FaHourglassHalf } from 'react-icons/fa';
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

  useEffect(() => {
    const fetchSessionStatus = async () => {
      try {
        const response = await miniappGetSessionStatus({ session_id: sessionId });
        
        if (response.data.success) {
          setSession(response.data.session);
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

    setStopping(true);
    try {
      const response = await miniappStopCharging({
        session_id: sessionId
      });

      if (response.data.success) {
        // Update session with final data
        setSession(response.data.session);
        // Redirect to home after a delay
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
      <div className="flex flex-col items-center justify-center h-screen text-gray-800 bg-gray-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8"
        >
          <FaBolt className="text-6xl text-yellow-500 mb-4 mx-auto" />
          <p className="text-xl font-semibold mb-4">No charging session found.</p>
          <p className="text-lg mb-8">Please scan a QR code to begin charging.</p>
          <button
            onClick={() => navigate('/qr-scan')}
            className="px-8 py-4 bg-gradient-to-br from-lime-400 to-lime-500 text-white rounded-full text-xl font-bold shadow-lg transform hover:scale-105 transition-transform duration-300"
          >
            Scan QR to Start
          </button>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-800 bg-gray-50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-semibold">Loading charging session...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-800 bg-gray-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8 max-w-md"
        >
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBolt className="text-2xl text-red-500" />
          </div>
          <p className="text-xl font-semibold mb-4">Error</p>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-lime-500 text-white rounded-full font-semibold hover:bg-lime-600 transition-colors"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-800 bg-gray-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8"
        >
          <p className="text-xl font-semibold mb-4">Session not found</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-lime-500 text-white rounded-full font-semibold hover:bg-lime-600 transition-colors"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  const formatDuration = (minutes) => {
    if (!minutes) return '0m';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleTimeString();
  };

  const getChargingSpeedLabel = (speed) => {
    switch(speed) {
      case 'fast': return 'Fast Charging';
      case 'normal': return 'Normal Speed';
      case 'slow': return 'Slow Charging';
      default: return 'Charging';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-lime-500 to-lime-600 p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold mb-2">Charging Session</h1>
              <p className="opacity-90">{session.station?.name || 'Charging Station'}</p>
              <p className="opacity-80 text-sm">{session.station?.location || 'Unknown Location'}</p>
            </div>
            <div className="text-right">
              <div className="bg-white bg-opacity-20 rounded-full px-3 py-1 text-sm font-semibold">
                {session.status?.toUpperCase() || 'ACTIVE'}
              </div>
              <p className="text-xs opacity-80 mt-1">Session ID: {session.session_id}</p>
            </div>
          </div>
        </div>

        {/* Real-time Stats */}
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-lime-50 rounded-xl p-4 text-center">
              <FaCarBattery className="text-2xl text-lime-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">
                {session.energy_delivered_kwh?.toFixed(2) || '0.00'} kWh
              </p>
              <p className="text-sm text-gray-600">Energy Delivered</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <FaMoneyBillWave className="text-2xl text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">
                {session.current_cost?.toFixed(2) || '0.00'} ETB
              </p>
              <p className="text-sm text-gray-600">Current Cost</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4 text-center">
              <FaClock className="text-2xl text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">
                {formatDuration(session.duration_minutes)}
              </p>
              <p className="text-sm text-gray-600">Duration</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-4 text-center">
              <FaChartBar className="text-2xl text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">
                {session.live_metrics?.current_power_kw?.toFixed(1) || session.station?.current_power_kw?.toFixed(1) || '0.0'} kW
              </p>
              <p className="text-sm text-gray-600">
                {session.live_metrics?.charging_speed ? 
                  `${session.live_metrics.power_percentage?.toFixed(0) || '0'}% • ${getChargingSpeedLabel(session.live_metrics.charging_speed)}` 
                  : 'Current Power'
                }
              </p>
            </div>
            
            {/* Additional metrics from live_metrics */}
            {session.live_metrics?.estimated_time_remaining_minutes && (
              <div className="bg-teal-50 rounded-xl p-4 text-center">
                <FaHourglassHalf className="text-2xl text-teal-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">
                  {formatDuration(session.live_metrics.estimated_time_remaining_minutes)}
                </p>
                <p className="text-sm text-gray-600">Time Remaining</p>
              </div>
            )}
            
            {session.live_metrics?.battery_percentage && (
              <div className="bg-indigo-50 rounded-xl p-4 text-center">
                <FaBatteryHalf className="text-2xl text-indigo-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">
                  {session.live_metrics.battery_percentage.toFixed(0)}%
                </p>
                <p className="text-sm text-gray-600">Battery Estimate</p>
              </div>
            )}
          </div>

          {/* Session Details */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Session Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Start Time:</span>
                <span className="font-medium">{formatTime(session.start_time)}</span>
              </div>
              {session.end_time && (
                <div className="flex justify-between">
                  <span className="text-gray-600">End Time:</span>
                  <span className="font-medium">{formatTime(session.end_time)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Station Power:</span>
                <span className="font-medium">{session.station?.max_power_kw || '0'} kW</span>
              </div>
              {session.live_metrics?.cost_breakdown && (
                <>
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="text-gray-600">Electricity Cost:</span>
                    <span className="font-medium">{session.live_metrics.cost_breakdown.electricity_cost?.toFixed(2)} ETB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Service Cost:</span>
                    <span className="font-medium">{session.live_metrics.cost_breakdown.service_cost?.toFixed(2)} ETB</span>
                  </div>
                  {session.live_metrics.cost_breakdown.parking_cost && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Parking Cost:</span>
                      <span className="font-medium">{session.live_metrics.cost_breakdown.parking_cost?.toFixed(2)} ETB</span>
                    </div>
                  )}
                </>
              )}
              {session.final_cost && (
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-600">Final Cost:</span>
                  <span className="font-medium text-lime-600">{session.final_cost.toFixed(2)} ETB</span>
                </div>
              )}
            </div>
          </div>

          {/* Stop Charging Button */}
          {session.status === 'active' && (
            <motion.button
              onClick={handleStopCharging}
              disabled={stopping}
              className="w-full bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center space-x-2 transition-colors"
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
                  <span>Stop Charging</span>
                </>
              )}
            </motion.button>
          )}

          {session.status === 'completed' && (
            <div className="text-center p-4 bg-green-50 rounded-xl border border-green-200">
              <FaBolt className="text-2xl text-green-500 mx-auto mb-2" />
              <p className="font-semibold text-green-700">Charging Completed</p>
              <p className="text-sm text-green-600 mt-1">
                Final cost: {session.final_cost?.toFixed(2) || '0.00'} ETB
              </p>
              <button
                onClick={handleClose}
                className="mt-4 px-6 py-2 bg-lime-500 text-white rounded-full font-semibold hover:bg-lime-600 transition-colors"
              >
                Back to Home
              </button>
            </div>
          )}
        </div>

        {/* Auto-refresh notice */}
        <div className="bg-gray-100 px-6 py-3 text-center">
          <p className="text-xs text-gray-500">
            Stats update automatically every 5 seconds
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ChargingDetail;