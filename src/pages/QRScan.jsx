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

  // --- helpers --------------------------------------------------------

  // Extract CONNECTOR_XXXX from any QR text (URL, JSON, bare text, etc.)
  const extractConnectorCode = (text) => {
    if (!text) return null;
    const match = String(text).match(/CONNECTOR_[A-Za-z0-9\-_]+/);
    return match ? match[0] : null;
  };

  const cleanup = () => {
    console.log('[QR] cleanup()');
    try {
      if (codeReader.current) {
        codeReader.current.reset(); // stops ZXing & camera stream
      }
    } catch (e) {
      console.warn('[QR] error resetting reader:', e);
    }

    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch (e) {
        console.warn('[QR] error clearing video element:', e);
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
      console.log('[QR] startScanner skipped (isScanning or scannedData present)');
      return;
    }

    console.log('[QR] Starting scanner…');
    setError(null);
    setIsScanning(true);
    setCameraReady(false);

    try {
      await codeReader.current.decodeFromConstraints(
        {
          video: {
            facingMode: { ideal: 'environment' },
            // higher res → better for dense connector QRs
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        },
        videoRef.current,
        (result, err) => {
          if (!mountedRef.current) return;

          if (!cameraReady) {
            setCameraReady(true);
          }

          if (result) {
            const rawText = (result.text || '').trim();
            console.log('[QR] Raw decode result:', rawText);

            // Try to find a CONNECTOR_ code anywhere in the payload
            const connectorCode = extractConnectorCode(rawText);

            if (!connectorCode) {
              // We *did* decode something, but it's not a connector QR.
              // Show error & stop scanning (user can retry).
              console.log('[QR] Non-connector QR decoded:', rawText);
              cleanup();
              setError(
                'This QR code is not a connector. Please scan the QR code on the charging connector (contains CONNECTOR_).'
              );
              return;
            }

            // Got a valid connector code → stop scanner and process
            console.log('[QR] Valid connector QR detected:', connectorCode);
            cleanup();
            setScannedData(connectorCode);
            return;
          }

          if (err) {
            const msg = String(err.message || err.name || err);

            // These are normal while scanning; ignore them
            if (
              msg.includes('NotFoundException') ||
              msg.includes('ChecksumException') ||
              msg.includes('FormatException') ||
              msg.includes('Dimensions could be not found')
            ) {
              return;
            }

            console.log('[QR] Unexpected scan error:', msg);
          }
        }
      );
    } catch (err) {
      console.error('[QR] Camera / decodeFromConstraints error:', err);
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

  // --- lifecycle ------------------------------------------------------

  useEffect(() => {
    mountedRef.current = true;

    if (!codeReader.current) {
      try {
        // You can play with delayBetweenScanAttempts if you want it even snappier
        codeReader.current = new BrowserQRCodeReader();
        console.log('[QR] BrowserQRCodeReader initialized');
      } catch (e) {
        console.error('[QR] Failed to initialize QR reader:', e);
        setError('Failed to initialize QR scanner.');
      }
    }

    const timer = setTimeout(() => {
      startScanner();
    }, 300);

    return () => {
      console.log('[QR] unmount cleanup');
      mountedRef.current = false;
      clearTimeout(timer);
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- process decoded connector code --------------------------------

  useEffect(() => {
    const processQRCode = async () => {
      if (!scannedData || processing || !mountedRef.current) return;

      console.log('[QR] Processing connector QR:', scannedData);
      setProcessing(true);
      setError(null);

      // 20s timeout in case backend hangs
      const timeoutId = setTimeout(() => {
        if (!mountedRef.current) return;
        console.warn('[QR] miniappStartConnectorCharging timed out');
        setProcessing(false);
        setScannedData(null);
        setError('Request timed out. Please check your connection and try again.');
      }, 20000);

      try {
        const response = await miniappStartConnectorCharging({
          // according to docs: "CONNECTOR_uuid"
          qr_data: scannedData
        });

        clearTimeout(timeoutId);
        if (!mountedRef.current) return;

        console.log('[QR] miniappStartConnectorCharging response:', response?.data);
        const data = response?.data;

        if (!data) {
          throw new Error('No response from server.');
        }

        if (!data.success) {
          throw new Error(data.error || 'Failed to start charging.');
        }

        if (!data.session || !data.session.session_id) {
          throw new Error('Missing session information in response.');
        }

        const session = data.session;

        const sessionData = {
          sessionId: session.session_id,
          connectorId: session.connector_id,
          stationId: session.station_id,
          connectorNumber: session.connector_number,
          connectorType: session.connector_type,
          stationName: session.station_name,
          stationLocation: session.station_location
        };

        console.log('[QR] Navigating to charging-detail with session:', sessionData);

        navigate(`/charging-detail/${session.session_id}`, {
          state: { sessionData }
        });
      } catch (err) {
        clearTimeout(timeoutId);
        if (!mountedRef.current) return;

        console.error('[QR] Error while starting charging session:', err);

        let errorMessage = 'Failed to start charging. ';
        const serverError =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.message;

        if (serverError) {
          if (serverError.includes('Invalid or inactive QR code')) {
            errorMessage =
              'Invalid or inactive QR code. Please scan a valid connector QR code.';
          } else if (serverError.includes('Insufficient wallet balance')) {
            errorMessage =
              'Insufficient wallet balance. Please top up your wallet and try again.';
          } else {
            errorMessage += serverError;
          }
        }

        setError(errorMessage);
        setScannedData(null);
        setProcessing(false);
      }
    };

    processQRCode();
  }, [scannedData, processing, navigate]);

  // --- UI handlers ----------------------------------------------------

  const handleRetry = () => {
    console.log('[QR] handleRetry');
    cleanup();
    setError(null);
    setScannedData(null);
    setProcessing(false);

    setTimeout(() => {
      if (mountedRef.current) {
        startScanner();
      }
    }, 300);
  };

  const handleCancel = () => {
    console.log('[QR] handleCancel');
    cleanup();
    navigate('/');
  };

  // --- render ---------------------------------------------------------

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
              Connector QR Scanned!
            </p>
            <p className="text-gray-600 mb-4">
              Starting charging session. Please wait…
            </p>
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
                    Initializing camera…
                  </p>
                  <p className="text-xs text-gray-300">
                    If this takes too long, tap &quot;Restart Scanner&quot;.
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
                Point your camera at the QR code on the{' '}
                <span className="font-semibold">connector</span>.
                <br />
                <span className="text-sm text-gray-500">
                  The code contains text like &quot;CONNECTOR_…&quot;
                </span>
              </p>

              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <div className="flex items-center">
                  <FaBolt className="text-blue-500 mr-2" />
                  <p className="text-sm text-blue-700">
                    For best results, keep the QR inside the frame and avoid
                    glare. You don’t need to touch the screen – it will scan
                    automatically.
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
                  disabled={processing}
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
