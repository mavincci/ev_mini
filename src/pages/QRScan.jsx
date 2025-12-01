import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BrowserQRCodeReader } from '@zxing/library';
import { FaQrcode, FaCamera, FaCheckCircle, FaExclamationTriangle, FaRedo, FaBolt } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

const QRScan = () => {
  const videoRef = useRef(null);
  const codeReader = useRef(null);
  const streamRef = useRef(null);
  const mountedRef = useRef(true);

  const [error, setError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [needsManualStart, setNeedsManualStart] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const isWeChatMiniProgram = typeof wx !== 'undefined' && wx.getSystemInfo;

  const cleanupVideoAndScanner = () => {
    console.log('CleanupVideoAndScanner running.');
    setIsScanning(false);
    setCameraReady(false);
    setScannedData(null);
    setNeedsManualStart(false);

    if (codeReader.current) {
      console.log('Resetting ZXing codeReader.');
      codeReader.current.reset();
    }

    if (streamRef.current) {
      console.log('Stopping camera stream tracks.');
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.onloadedmetadata = null;
      videoRef.current.oncanplay = null;
    }
  };

  const startScanner = async () => {
    console.log(
      'startScanner called. isScanning:',
      isScanning,
      'scannedData:',
      !!scannedData,
      'isWeChatMiniProgram:',
      isWeChatMiniProgram
    );
    if (isScanning || scannedData || !mountedRef.current) {
      console.log('Skipping startScanner: already scanning, scanned, or unmounted.');
      return;
    }

    if (streamRef.current) {
      console.log('Stream already active, stopping existing stream.');
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsScanning(true);
    setError(null);
    setCameraReady(false);
    setNeedsManualStart(false);

    try {
      let stream;
      if (isWeChatMiniProgram) {
        console.log('Using WeChat Mini Program camera API.');
        const cameraContext = wx.createCameraContext();
        stream = { id: 'wechat-camera', active: true };
        console.log('WeChat camera context initialized:', cameraContext);
      } else {
        console.log('Requesting camera access via getUserMedia...');
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
      }

      if (!mountedRef.current) {
        console.log('Component unmounted before stream setup. Stopping.');
        if (!isWeChatMiniProgram && stream) {
          stream.getTracks().forEach((track) => track.stop());
        }
        return;
      }

      streamRef.current = stream;
      console.log('Camera stream obtained:', stream);

      if (!videoRef.current) {
        console.error('videoRef.current is null before stream setup.');
        setError('Video element unavailable. Please try again.');
        setIsScanning(false);
        if (!isWeChatMiniProgram && stream) {
          stream.getTracks().forEach((track) => track.stop());
        }
        streamRef.current = null;
        return;
      }

      if (!isWeChatMiniProgram) {
        videoRef.current.srcObject = stream;
        console.log('Video srcObject set.');

        // Try to start playback (may be blocked by browser)
        try {
          const playPromise = videoRef.current.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise
              .then(() => {
                console.log('Video playback started.');
                setNeedsManualStart(false);
              })
              .catch((e) => {
                console.warn('Video play() was interrupted or blocked:', e);
                // Browser requires user gesture
                setNeedsManualStart(true);
              });
          }
        } catch (e) {
          console.warn('video.play() threw:', e);
          setNeedsManualStart(true);
        }
      } else {
        console.log('WeChat camera: Assuming videoRef compatibility.');
      }

      // Fallback: mark camera ready when metadata is loaded & dimensions are valid
      videoRef.current.onloadedmetadata = () => {
        let attempts = 0;

        const checkDimensions = () => {
          if (!videoRef.current) return;

          if (videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
            console.log(
              'Camera ready (onloadedmetadata):',
              videoRef.current.videoWidth,
              videoRef.current.videoHeight
            );
            setCameraReady(true);
          } else if (attempts < 10) {
            attempts++;
            setTimeout(checkDimensions, 150);
          } else {
            console.error('Camera failed to initialize (onloadedmetadata).');
            setError('Camera is not ready. Please try again.');
            setIsScanning(false);
            cleanupVideoAndScanner();
          }
        };

        checkDimensions();
      };

      // Also handle readiness via oncanplay (some browsers are quirky with onloadedmetadata)
      videoRef.current.oncanplay = () => {
        if (!mountedRef.current || !videoRef.current) {
          console.warn('oncanplay failed: unmounted or null.');
          return;
        }
        const { videoWidth, videoHeight } = videoRef.current;
        console.log('oncanplay fired, video ready:', videoWidth, videoHeight);

        if (videoWidth > 0 && videoHeight > 0) {
          setCameraReady(true);
        }
      };

      // Start decoding once video can play and has valid dimensions
      videoRef.current.addEventListener(
        'canplay',
        async () => {
          if (!mountedRef.current || !videoRef.current || !codeReader.current) {
            console.warn('Cannot decode: unmounted or refs invalid.');
            return;
          }

          const { videoWidth, videoHeight } = videoRef.current;
          if (videoWidth === 0 || videoHeight === 0) {
            console.error('Video dimensions 0 on canplay, delaying decoder start.');
            return;
          }

          console.log('Starting QR code decoding now...');

          try {
            await codeReader.current.decodeFromVideoDevice(
              null,
              videoRef.current,
              async (result, err) => {
                if (!mountedRef.current) {
                  console.log('Decode callback fired but component unmounted.');
                  return;
                }

                if (result) {
                  console.log('QR Code Scanned:', result.text);
                  setScannedData(result.text);
                  setIsScanning(false);
                  setCameraReady(false);
                  if (codeReader.current) {
                    codeReader.current.reset();
                  }
                }

                if (err) {
                  // Ignore "no code in this frame" type errors
                  if (
                    err.name !== 'NotFoundException' &&
                    err.name !== 'NotFoundException2' &&
                    err.name !== 'FormatException2' &&
                    err.name !== 'ChecksumException2' &&
                    err.message !== 't' &&
                    err.message !== undefined
                  ) {
                    console.error('Scanning error:', err);
                    setError(`Scanning error: ${err.message || 'undefined'}`);
                    setIsScanning(false);
                    setCameraReady(false);
                  }
                }
              }
            );
          } catch (decodeErr) {
            console.error('Failed to start QR decoder:', decodeErr);
            setError(`Failed to start QR decoder: ${decodeErr.message || 'undefined'}`);
            setIsScanning(false);
            setCameraReady(false);
          }
        },
        { once: true }
      );
    } catch (err) {
      console.error('Camera access error:', err);
      setError(
        err.name === 'NotAllowedError'
          ? 'Camera access denied. Please allow permissions.'
          : err.name === 'NotFoundError'
          ? 'No camera found on this device.'
          : `Failed to access camera: ${err.message || 'undefined'}`
      );
      setIsScanning(false);
    }
  };

  const handleManualStart = async () => {
    if (!videoRef.current) return;
    try {
      const playPromise = videoRef.current.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      console.log('Manual video playback started.');
      setNeedsManualStart(false);
    } catch (e) {
      console.error('Manual play() failed:', e);
      setError('Unable to start camera. Please check browser permissions and try again.');
    }
  };

  useEffect(() => {
    if (!codeReader.current) {
      codeReader.current = new BrowserQRCodeReader(undefined, {
        delayBetweenScanAttempts: 150,
      });
      console.log('BrowserQRCodeReader initialized with delayBetweenScanAttempts: 150ms');
    }

    startScanner();

    return () => {
      console.log('useEffect cleanup running.');
      mountedRef.current = false;
      cleanupVideoAndScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const processQRCode = async () => {
      if (scannedData && mountedRef.current && !processing) {
        setProcessing(true);
        try {
          console.log('Processing QR code:', scannedData);

          const response = await api.post('/miniapp-start-charging', {
            qr_data: scannedData,
          });

          if (response.data.success) {
            console.log('Charging started successfully:', response.data);
            setTimeout(() => {
              if (mountedRef.current) {
                navigate(`/charging-session/${response.data.session.session_id}`);
              }
            }, 1500);
          } else {
            throw new Error(response.data.error || 'Failed to start charging');
          }
        } catch (err) {
          console.error('QR processing error:', err);
          let errorMessage = 'Failed to start charging session. ';

          if (
            err.response?.data?.error ===
            'Insufficient wallet balance. Please top up your wallet.'
          ) {
            errorMessage += 'Insufficient wallet balance. Please top up your wallet.';
          } else if (err.response?.data?.error) {
            errorMessage += err.response.data.error;
          } else {
            errorMessage += err.message || 'Unknown error occurred.';
          }

          setError(errorMessage);
          setScannedData(null);
          setProcessing(false);
          startScanner();
        }
      }
    };

    processQRCode();
  }, [scannedData, navigate, processing]);

  return (
    <motion.div
      className="flex flex-col items-center justify-center h-full w-full bg-gray-50 p-4 text-gray-800 font-sans"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <motion.div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 md:p-8 flex flex-col items-center relative overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5, ease: 'easeOut' }}
      >
        <h2 className="text-3xl md:text-4xl font-extrabold text-emerald-800 mb-6 flex items-center">
          <FaQrcode className="mr-3 text-emerald-600" /> Scan to Charge
        </h2>

        {error ? (
          <motion.div
            className="text-center text-red-600 bg-red-50 p-6 rounded-xl border border-red-200 w-full flex flex-col items-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <FaExclamationTriangle className="text-5xl mb-4 text-red-500" />
            <p className="text-lg font-semibold mb-4">{error}</p>
            <button
              onClick={() => {
                setError(null);
                setIsScanning(false);
                setCameraReady(false);
                setScannedData(null);
                setProcessing(false);
                startScanner();
              }}
              className="mt-4 px-8 py-3 bg-gradient-to-br from-lime-300 to-lime-400 text-white rounded-full text-lg font-bold shadow-md hover:from-lime-400 hover:to-lime-500 transition-transform duration-200 active:scale-95 flex items-center"
            >
              <FaRedo className="mr-2" /> Try Again
            </button>
          </motion.div>
        ) : scannedData ? (
          <motion.div
            className="text-center text-emerald-700 bg-emerald-50 p-6 rounded-xl border border-emerald-200 w-full flex flex-col items-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <FaCheckCircle className="text-5xl mb-4 text-emerald-500" />
            <p className="text-xl font-semibold mb-2">QR Code Scanned!</p>
            <p className="text-md text-gray-600 break-all px-4">
              Starting charging session...
            </p>
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mt-4"></div>
          </motion.div>
        ) : (
          <>
            <div className="relative w-full aspect-square max-w-sm overflow-hidden rounded-2xl border-4 border-emerald-400 flex items-center justify-center bg-black">
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-contain"
                autoPlay
                playsInline
                muted
              />

              {!cameraReady && (
                <div className="absolute inset-0 bg-gray-900 bg-opacity-80 flex flex-col items-center justify-center text-white text-center p-4">
                  <FaCamera className="text-5xl mb-3 animate-pulse" />
                  <p className="text-lg font-semibold mb-1">
                    Initializing camera...
                  </p>
                  <p className="text-sm text-gray-300">
                    Please ensure camera permissions are granted.
                  </p>
                  {needsManualStart && (
                    <p className="mt-2 text-xs text-amber-300">
                      Your browser blocked autoplay. Tap &quot;Enable Camera&quot; below.
                    </p>
                  )}
                </div>
              )}

              {cameraReady && (
                <motion.div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  <div className="w-4/5 h-4/5 border-2 border-dashed border-emerald-300 rounded-lg animate-pulse opacity-50" />
                  <motion.div
                    className="absolute top-0 left-0 w-full h-1 bg-emerald-300 opacity-70"
                    animate={{ y: ['0%', '100%', '0%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </motion.div>
              )}
            </div>

            {needsManualStart && (
              <button
                onClick={handleManualStart}
                className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-full text-sm font-semibold shadow-md hover:bg-emerald-700 transition-transform duration-200 active:scale-95"
              >
                Enable Camera
              </button>
            )}

            <p className="mt-8 text-center text-lg text-gray-700 max-w-xs leading-relaxed">
              <span className="font-semibold text-emerald-600">Align</span> the QR
              code fully within the frame to begin your charge.
            </p>

            <div className="mt-6 bg-blue-50 rounded-xl p-4 max-w-sm">
              <div className="flex items-center space-x-3">
                <FaBolt className="text-blue-500 text-xl" />
                <div>
                  <p className="text-sm font-semibold text-blue-800">Quick Tip</p>
                  <p className="text-xs text-blue-600">
                    Scan the QR code on the charging station to start charging
                  </p>
                </div>
              </div>
            </div>

            <motion.button
              onClick={() => {
                cleanupVideoAndScanner();
                navigate('/home');
              }}
              className="mt-8 px-8 py-3 bg-gray-100 text-gray-700 rounded-full text-lg font-semibold shadow-md hover:bg-gray-200 transition-transform duration-200 active:scale-95"
              whileTap={{ scale: 0.95 }}
            >
              Cancel Scan
            </motion.button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};

export default QRScan;
