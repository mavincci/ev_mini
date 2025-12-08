import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BrowserQRCodeReader } from '@zxing/library';
import { 
  FaQrcode, 
  FaCamera, 
  FaCheckCircle, 
  FaExclamationTriangle, 
  FaRedo, 
  FaBolt 
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { miniappStartConnectorCharging } from '../services/api';

const QRScan = () => {
  const videoRef = useRef(null);
  const codeReader = useRef(null);
  const mountedRef = useRef(false);

  const [error, setError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [processing, setProcessing] = useState(false);

  const navigate = useNavigate();

  // Initialize reader and auto-start
  useEffect(() => {
    mountedRef.current = true;

    if (!codeReader.current) {
      try {
        codeReader.current = new BrowserQRCodeReader();
        console.log('BrowserQRCodeReader initialized');
      } catch (e) {
        console.error('Failed to initialize QR reader:', e);
        setError('Failed to initialize QR scanner.');
      }
    }

    // small delay so layout settles
    const timer = setTimeout(() => {
      startScanner();
    }, 300);

    return () => {
      console.log('QRScan cleanup');
      mountedRef.current = false;
      clearTimeout(timer);
      cleanup();
    };
  }, []);

  const cleanup = () => {
    console.log('QRScan cleanup()');
    if (codeReader.current) {
      try {
        codeReader.current.reset(); // this stops the camera stream managed by ZXing
      } catch (e) {
        console.warn('Error resetting QR reader:', e);
      }
    }

    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch (e) {
        console.warn('Error clearing video element:', e);
      }
    }

    setIsScanning(false);
    setCameraReady(false);
  };

  const startScanner = async () => {
    if (!mountedRef.current) return;
    if (!codeReader.current) {
      setError('QR scanner not initialized.');
      return;
    }
    if (isScanning || scannedData) {
      console.log('Scanner already running or QR already scanned');
      return;
    }

    console.log('Starting scanner…');
    setError(null);
    setIsScanning(true);
    setCameraReady(false);

    try {
      await codeReader.current.decodeFromConstraints(
        {
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 640 },
            height: { ideal: 480 }
          }
        },
        videoRef.current,
        (result, err) => {
          if (!mountedRef.current) return;

          // As soon as we see frames, mark camera as ready
          if (!cameraReady) {
            setCameraReady(true);
          }

          if (result) {
            console.log('QR Code detected:', result.text);
            const qrText = result.text.trim();

            if (!qrText.startsWith('CONNECTOR_')) {
              setError(
                'Invalid QR code. Please scan a connector QR code (starts with CONNECTOR_).'
              );
              setIsScanning(false);
              // Let user retry
              return;
            }

            // Stop further decoding
            cleanup();
            setScannedData(qrText);
          }

          // Non-"no code found" errors
          if (err && !String(err.message || err).includes('NotFoundException')) {
            console.log('Scan error:', err.message || err.name || err);
          }
        }
      );
    } catch (err) {
      console.error('Camera/decoder error:', err);
      if (!mountedRef.current) return;

      if (err.name === 'NotAllowedError') {
        setError(
          'Camera access denied. Please allow camera permissions in your browser or mini-app settings.'
        );
      } else if (err.name === 'NotFoundError') {
        setError('No camera found on this device.');
      } else {
        setError(`Camera error: ${err.message || 'Please try again.'}`);
      }
      setIsScanning(false);
    }
  };

  // Handle QR processing (start connector charging)
  useEffect(() => {
    const processQRCode = async () => {
      if (!scannedData || processing || !mountedRef.current) return;

      console.log('Processing QR code:', scannedData);
      setProcessing(true);
      setError(null);

      try {
        const response = await miniappStartConnectorCharging({
          qr_data: scannedData,
        });

        console.log('miniappStartConnectorCharging response:', response.data);

        if (response.data.success) {
          const session = response.data.session;
          const sessionData = {
            sessionId: session.session_id,
            connectorId: session.connector_id,
            stationId: session.station_id,
            connectorNumber: session.connector_number,
            stationName: session.station_name,
            stationLocation: session.station_location,
          };

          // Navigate to charging detail
          navigate(`/charging-detail/${session.session_id}`, {
            state: { sessionData },
          });
        } else {
          throw new Error(response.data.error || 'Failed to start charging');
        }
      } catch (err) {
        console.error('Processing error:', err);

        let errorMessage = 'Failed to start charging. ';
        if (err.response?.data?.error) {
          const serverError = err.response.data.error;
          if (serverError.includes('Invalid or inactive QR code')) {
            errorMessage =
              'Invalid or inactive QR code. Please scan a valid connector QR code.';
          } else if (serverError.includes('Insufficient wallet balance')) {
            errorMessage =
              'Insufficient wallet balance. Please top up your wallet.';
          } else {
            errorMessage += serverError;
          }
        } else {
          errorMessage += err.message || 'Please try again.';
        }

        setError(errorMessage);
        setScannedData(null);
        setProcessing(false);

        // Let the user manually restart the scanner
      }
    };

    processQRCode();
  }, [scannedData, processing, navigate]);

  const handleRetry = () => {
    cleanup();
    setError(null);
    setScannedData(null);
    setProcessing(false);

    // restart scanner
    setTimeout(() => {
      if (mountedRef.current) {
        startScanner();
      }
    }, 300);
  };

  const handleCancel = () => {
    cleanup();
    navigate('/'); // go back to home/dashboard
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <motion.div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 md:p-8"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h2 className="text-3xl md:text-4xl font-extrabold text-emerald-800 mb-6 flex items-center justify-center">
          <FaQrcode className="mr-3 text-emerald-600" /> Scan Connector QR
        </h2>

        {error ? (
          <div className="text-center p-6 bg-red-50 rounded-xl border border-red-200">
            <FaExclamationTriangle className="text-4xl text-red-500 mx-auto mb-4" />
            <p className="text-lg font-semibold text-red-700 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-emerald-600 text-white rounded-full font-semibold hover:bg-emerald-700 transition-colors flex items-center mx-auto"
            >
              <FaRedo className="mr-2" /> Try Again
            </button>
          </div>
        ) : scannedData ? (
          <div className="text-center p-6 bg-emerald-50 rounded-xl border border-emerald-200">
            <FaCheckCircle className="text-4xl text-emerald-500 mx-auto mb-4" />
            <p className="text-xl font-semibold text-emerald-700 mb-2">
              QR Code Scanned!
            </p>
            <p className="text-gray-600 mb-4">Starting charging session...</p>
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : (
          <>
            <div className="relative w-full aspect-square max-w-sm mx-auto overflow-hidden rounded-2xl border-4 border-emerald-400 bg-black">
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                playsInline
                autoPlay
                muted
              />

              {!cameraReady && (
                <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center">
                  <FaCamera className="text-4xl text-white mb-3 animate-pulse" />
                  <p className="text-white font-semibold mb-2">
                    Initializing camera...
                  </p>
                  <p className="text-xs text-gray-300">
                    If this takes too long, tap “Restart Scanner”.
                  </p>
                </div>
              )}

              {cameraReady && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-4/5 h-4/5 border-2 border-dashed border-emerald-300 rounded-lg opacity-50"></div>
                </div>
              )}
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-700 mb-4">
                Point your camera at the connector QR code to scan.
                <br />
                <span className="text-sm text-gray-500">
                  QR codes start with &quot;CONNECTOR_&quot;
                </span>
              </p>

              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <div className="flex items-center">
                  <FaBolt className="text-blue-500 mr-2" />
                  <p className="text-sm text-blue-700">
                    Scan the QR code on the charging connector, not the
                    station.
                  </p>
                </div>
              </div>

              <div className="flex space-x-4 justify-center">
                <button
                  onClick={handleRetry}
                  className="px-5 py-2 bg-gray-200 text-gray-700 rounded-full font-medium hover:bg-gray-300 transition-colors"
                  disabled={processing}
                >
                  Restart Scanner
                </button>
                <button
                  onClick={handleCancel}
                  className="px-5 py-2 bg-gray-800 text-white rounded-full font-medium hover:bg-gray-900 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default QRScan;
