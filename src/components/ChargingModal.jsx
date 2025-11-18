import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBolt, FaWallet, FaCheckCircle, FaExclamationTriangle, FaStopCircle } from 'react-icons/fa';

const ChargingModal = ({ siteId, gunId, chargePointId, onClose }) => {
  const [chargingState, setChargingState] = useState('pre-charging');
  const [station, setStation] = useState(null);
  const [connector, setConnector] = useState(null);
  const [wallet, setWallet] = useState({ balance: 1000 });
  const [session, setSession] = useState({ kWh: 0, cost: 0, startTime: null, status: 'idle', transactionId: null });
  const [error, setError] = useState(null);
  const wsRef = useRef(null);
  const initialMeterRef = useRef(0);

  const mockStation = {
    id: siteId,
    name: 'Downtown Charging Hub',
    address: '123 Main St, Addis Ababa',
    pricing: 'AC: 15 ETB/kWh, DC: 15 ETB/kWh',
    guns: [{ id: gunId, type: 'DC', power: 50, status: 'available', connector: 'CCS2' }],
  };

  const generateUniqueId = () => crypto.randomUUID();

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Fetching station data for siteId:', siteId);
        setStation(mockStation);
        const gun = mockStation.guns.find((g) => g.id === gunId);
        if (gun) {
          setConnector(gun);
        } else {
          setError('Connector not found.');
          setChargingState('error');
        }
        const savedWallet = JSON.parse(localStorage.getItem('mockWallet') || '{"balance": 1000}');
        const initialBalance = typeof savedWallet.balance === 'number' && savedWallet.balance >= 0 ? savedWallet.balance : 1000;
        console.log('Initial wallet balance:', initialBalance);
        setWallet({ balance: initialBalance });
        localStorage.setItem('mockWallet', JSON.stringify({ balance: initialBalance }));
      } catch (err) {
        console.error('Error loading data:', err);
        setError('Error loading data: ' + err.message);
        setChargingState('error');
      }
    };

    console.log('Connecting to OCPP server with chargePointId:', chargePointId);
    wsRef.current = new WebSocket(`ws://localhost:9220/client/${chargePointId}`);

    wsRef.current.onopen = () => {
      console.log('WebSocket connected');
      const bootId = generateUniqueId();
      wsRef.current.send(JSON.stringify([2, bootId, 'BootNotification', {
        chargePointVendor: 'Monta',
        chargePointModel: 'E-Emulator',
        chargePointSerialNumber: chargePointId,
      }]));
    };

    wsRef.current.onmessage = (event) => {
      try {
        const [messageTypeId, uniqueId, ...rest] = JSON.parse(event.data);
        console.log(`Received OCPP message: ${event.data}`);
        if (messageTypeId === 3) {
          const payload = rest[0];
          if (payload.status === 'Accepted' && uniqueId.includes('boot')) {
            const authId = generateUniqueId();
            wsRef.current.send(JSON.stringify([2, authId, 'Authorize', { idTag: 'TEST123' }]));
          } else if (payload.idTagInfo?.status === 'Accepted' && uniqueId.includes('auth')) {
            // Wait for RemoteStartTransaction or StatusNotification: Preparing
          } else if (payload.transactionId) {
            setSession((prev) => ({ ...prev, transactionId: payload.transactionId, status: 'active' }));
            // Set charging state here as fallback, but MeterValues will override
            setChargingState('charging');
            initialMeterRef.current = 0;
          } else if (uniqueId.includes('stop') && payload.idTagInfo?.status === 'Accepted') {
            setChargingState('post-charging');
            const statusId = generateUniqueId();
            wsRef.current.send(JSON.stringify([2, statusId, 'StatusNotification', {
              connectorId: 1,
              errorCode: 'NoError',
              status: 'Finishing',
              timestamp: new Date().toISOString(),
            }]));
          } else if (payload.status === 'Rejected') {
            setError(`OCPP request rejected: ${uniqueId}`);
            setChargingState('error');
          }
        } else if (messageTypeId === 2) {
          const [action, payload] = rest;
          if (action === 'ChangeConfiguration') {
            wsRef.current.send(JSON.stringify([3, uniqueId, { status: 'Accepted' }]));
          } else if (action === 'TriggerMessage' && payload.requestedMessage === 'MeterValues') {
            wsRef.current.send(JSON.stringify([3, uniqueId, { status: 'Accepted' }]));
          } else if (action === 'RemoteStartTransaction') {
            const startId = generateUniqueId();
            wsRef.current.send(JSON.stringify([2, startId, 'StartTransaction', {
              connectorId: payload.connectorId,
              idTag: payload.idTag,
              meterStart: 0,
              timestamp: new Date().toISOString(),
            }]));
            setSession((prev) => ({ ...prev, startTime: Date.now(), status: 'active' }));
            setChargingState('charging');
            initialMeterRef.current = 0;
          } else if (action === 'MeterValues') {
            const meterValue = payload.meterValue[0];
            const energySample = meterValue.sampledValue.find(
              (v) => v.measurand === 'Energy.Active.Import.Register' && v.unit === 'Wh'
            );
            if (energySample) {
              const currentMeterWh = Number(energySample.value);
              const kWh = Number(((currentMeterWh - initialMeterRef.current) / 1000).toFixed(2));
              const pricePerKWh = 15; // ETB/kWh
              const cost = Number((kWh * pricePerKWh).toFixed(2));
              const newBalance = Number((wallet.balance - cost).toFixed(2));
              if (newBalance < 0) {
                console.log('Insufficient balance, stopping charging');
                setError('Insufficient wallet balance.');
                setChargingState('error');
                stopCharging();
                return;
              }
              console.log('Received MeterValues:', { kWh, cost, newBalance });
              setSession((prev) => ({ ...prev, kWh, cost, status: 'active' }));
              setWallet((w) => {
                const updatedWallet = { balance: newBalance };
                localStorage.setItem('mockWallet', JSON.stringify(updatedWallet));
                return updatedWallet;
              });
              // Transition to charging state if not already
              if (chargingState !== 'charging') {
                console.log('Transitioning to charging state due to MeterValues');
                setChargingState('charging');
              }
              wsRef.current.send(JSON.stringify([3, uniqueId, {}]));
            }
          }
        }
      } catch (err) {
        console.error('Error processing OCPP message:', err);
        setError('Error processing OCPP message: ' + err.message);
        setChargingState('error');
      }
    };

    wsRef.current.onerror = (err) => {
      console.error('WebSocket error:', err);
      setError('Failed to connect to charging station.');
      setChargingState('error');
    };

    wsRef.current.onclose = () => {
      console.log('WebSocket closed');
      setError('Connection to charging station lost.');
      setChargingState('error');
    };

    fetchData();

    return () => {
      console.log('Cleaning up WebSocket');
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [siteId, gunId, chargePointId]);

  const startCharging = async () => {
    if (connector.status !== 'available') {
      setError('Connector is not available.');
      setChargingState('error');
      return;
    }
    console.log('Starting charging session:', { siteId, gunId, chargePointId });
    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        const statusId = generateUniqueId();
        wsRef.current.send(JSON.stringify([2, statusId, 'StatusNotification', {
          connectorId: 1,
          errorCode: 'NoError',
          status: 'Preparing',
          timestamp: new Date().toISOString(),
        }]));
      }
    } catch (err) {
      console.error('Error starting session:', err);
      setError('Error starting session: ' + err.message);
      setChargingState('error');
    }
  };

  const stopCharging = async () => {
    console.log('stopCharging called');
    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && session.transactionId) {
        const stopId = generateUniqueId();
        wsRef.current.send(JSON.stringify([2, stopId, 'StopTransaction', {
          idTag: 'TEST123',
          meterStop: session.kWh * 1000,
          timestamp: new Date().toISOString(),
          transactionId: session.transactionId,
          reason: 'Local',
        }]));
      }
      setSession((prev) => ({ ...prev, status: 'completed' }));
    } catch (err) {
      console.error('Error stopping session:', err);
      setError('Error stopping session: ' + err.message);
      setChargingState('error');
    }
  };

  const resetWallet = () => {
    console.log('Resetting wallet to 1000 ETB');
    const resetBalance = 1000;
    setWallet({ balance: resetBalance });
    localStorage.setItem('mockWallet', JSON.stringify({ balance: resetBalance }));
  };

  if (!station || !connector) {
    return null;
  }

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <motion.div
        className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-500 scrollbar-track-gray-900 border border-emerald-500/30"
        style={{
          boxShadow: chargingState === 'charging' ? '0 0 30px rgba(16, 185, 129, 0.7)' : '0 0 15px rgba(0, 0, 0, 0.5)',
        }}
        initial={{ scale: 0.9, y: 100 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 100 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      >
        {chargingState === 'charging' && (
          <motion.div
            className="absolute inset-0 rounded-2xl border-2 border-emerald-400/50 opacity-60"
            animate={{ opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        <div className="relative z-10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-lime-300 flex items-center">
              <FaBolt className="mr-3 text-emerald-400" />
              {chargingState === 'pre-charging' && 'Ready to Charge'}
              {chargingState === 'charging' && 'Charging Active'}
              {chargingState === 'post-charging' && 'Charging Complete'}
              {chargingState === 'error' && 'Error Occurred'}
            </h2>
            <motion.button
              onClick={() => {
                resetWallet();
                onClose();
              }}
              className="p-2 rounded-full bg-gray-700/50 text-gray-300 hover:bg-gray-600/70 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Close modal"
            >
              <FaExclamationTriangle className="text-lg sm:text-xl" />
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            {chargingState === 'error' && (
              <motion.div
                key="error"
                className="text-center bg-red-900/50 p-6 rounded-xl border border-red-500/50"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.4 }}
              >
                <FaExclamationTriangle className="text-5xl mb-4 text-red-400 mx-auto" />
                <p className="text-lg sm:text-xl md:text-2xl font-semibold text-red-300 mb-4">{error}</p>
                <motion.button
                  onClick={() => {
                    resetWallet();
                    onClose();
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-full text-lg font-bold shadow-md hover:from-red-600 hover:to-red-800 transition-transform duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaCheckCircle className="mr-2 inline" /> Back to Home
                </motion.button>
              </motion.div>
            )}

            {chargingState === 'pre-charging' && (
              <motion.div
                key="pre-charging"
                className="space-y-5 text-gray-200 text-sm sm:text-base md:text-lg"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.4 }}
              >
                <p className="flex items-center">
                  <FaBolt className="mr-2 text-emerald-400" /> Station: <span className="font-semibold ml-1">{station.name}</span>
                </p>
                <p className="flex items-center">
                  <FaBolt className="mr-2 text-emerald-400" /> Connector: <span className="font-semibold ml-1">{connector.connector} ({connector.power} kW, {connector.type})</span>
                </p>
                <p className="flex items-center">
                  <FaBolt className="mr-2 text-emerald-400" /> Pricing: <span className="font-semibold ml-1">{station.pricing}</span>
                </p>
                <p className="flex items-center">
                  <FaWallet className="mr-2 text-emerald-400" /> Balance: <span className="font-semibold ml-1">{Number(wallet.balance).toFixed(2)} ETB</span>
                </p>
                <motion.button
                  onClick={startCharging}
                  className="w-full py-3 bg-gradient-to-r from-emerald-400 to-lime-500 text-white rounded-full text-lg font-bold shadow-lg hover:from-emerald-500 hover:to-lime-600 transition-transform duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={connector.status !== 'available'}
                >
                  <FaBolt className="mr-2 inline" /> Start Charging
                </motion.button>
              </motion.div>
            )}

            {chargingState === 'charging' && (
              <motion.div
                key="charging"
                className="space-y-5 text-gray-200 text-sm sm:text-base md:text-lg"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.4 }}
              >
                <div className="relative flex justify-center">
                  <motion.div
                    className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-emerald-500/20 flex items-center justify-center"
                    animate={{ scale: [1, 1.1, 1], rotate: [0, 10, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <FaBolt className="text-5xl sm:text-6xl text-emerald-400" />
                  </motion.div>
                  <motion.div
                    className="absolute w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-emerald-400/10"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
                <p className="text-center text-lg sm:text-xl md:text-2xl font-bold text-emerald-300">
                  Charging at {station.name}
                </p>
                <p className="flex items-center justify-center">
                  <FaBolt className="mr-2 text-emerald-400" /> Energy: <span className="font-semibold ml-1">{Number(session.kWh).toFixed(2)} kWh</span>
                </p>
                <p className="flex items-center justify-center">
                  <FaBolt className="mr-2 text-emerald-400" /> Cost: <span className="font-semibold ml-1">{Number(session.cost).toFixed(2)} ETB</span>
                </p>
                <p className="flex items-center justify-center">
                  <FaWallet className="mr-2 text-emerald-400" /> Balance: <span className="font-semibold ml-1">{Number(wallet.balance).toFixed(2)} ETB</span>
                </p>
                <motion.button
                  onClick={stopCharging}
                  className="w-full py-3 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-full text-lg font-bold shadow-lg hover:from-red-600 hover:to-red-800 transition-transform duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaStopCircle className="mr-2 inline" /> Stop Charging
                </motion.button>
              </motion.div>
            )}

            {chargingState === 'post-charging' && (
              <motion.div
                key="post-charging"
                className="space-y-5 text-gray-200 text-sm sm:text-base md:text-lg"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.4 }}
              >
                <FaCheckCircle className="text-5xl sm:text-6xl text-emerald-400 mx-auto mb-4" />
                <p className="text-center text-lg sm:text-xl md:text-2xl font-bold text-emerald-300">
                  Charging Complete!
                </p>
                <p className="flex items-center justify-center">
                  <FaBolt className="mr-2 text-emerald-400" /> Energy: <span className="font-semibold ml-1">{Number(session.kWh).toFixed(2)} kWh</span>
                </p>
                <p className="flex items-center justify-center">
                  <FaBolt className="mr-2 text-emerald-400" /> Cost: <span className="font-semibold ml-1">{Number(session.cost).toFixed(2)} ETB</span>
                </p>
                <p className="flex items-center justify-center">
                  <FaWallet className="mr-2 text-emerald-400" /> Balance: <span className="font-semibold ml-1">{Number(wallet.balance).toFixed(2)} ETB</span>
                </p>
                <motion.button
                  onClick={() => {
                    resetWallet();
                    onClose();
                  }}
                  className="w-full py-3 bg-gradient-to-r from-emerald-400 to-lime-500 text-white rounded-full text-lg font-bold shadow-lg hover:from-emerald-500 hover:to-lime-600 transition-transform duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaCheckCircle className="mr-2 inline" /> Back to Home
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ChargingModal;