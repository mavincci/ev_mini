import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaSpinner } from 'react-icons/fa';
import { signup, signin } from '../services/api';

const Auth = ({ setIsAuthenticated }) => {
  const { mode } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    phoneNumber: '',
    firstName: '',
    middleName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const phoneInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  useEffect(() => {
    const userAgent = navigator.userAgent;
    const isMobile = /Mobi|Android/i.test(userAgent);
    console.log('Device Info:', {
      userAgent,
      isMobile,
      platform: navigator.platform,
      localStorageAvailable: !!window.localStorage,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      online: navigator.onLine,
    });
    if (phoneInputRef.current) phoneInputRef.current.focus();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const cleanedValue = value.trim();
    setFormData({ ...formData, [name]: cleanedValue });
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setGlobalError('');
    console.log(`Input changed: ${name} = ${cleanedValue}`);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.phoneNumber) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Phone number must be 10 digits';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (mode === 'signup') {
      if (!formData.firstName) newErrors.firstName = 'First name is required';
      if (!formData.lastName) newErrors.lastName = 'Last name is required';
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    console.log('Validation errors:', newErrors);
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');
    setErrors({});
    setIsLoading(true);

    console.log('Form submitted:', { mode, formData });

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsLoading(false);
      if (validationErrors.phoneNumber) phoneInputRef.current.focus();
      else if (validationErrors.password) passwordInputRef.current.focus();
      console.log('Validation failed:', validationErrors);
      return;
    }

    try {
      if (mode === 'signup') {
        console.log('Sending signup request:', {
          phoneNumber: formData.phoneNumber,
          firstName: formData.firstName,
          middleName: formData.middleName,
          lastName: formData.lastName,
          password: formData.password,
        });
        const { data } = await signup({
          phoneNumber: formData.phoneNumber,
          firstName: formData.firstName,
          middleName: formData.middleName,
          lastName: formData.lastName,
          password: formData.password,
        });
        console.log('Signup response:', data);
        if (data.statusCode === 201) {
          navigate('/auth/signin');
        } else if (data.statusCode === 409) {
          setErrors({ phoneNumber: 'Phone number already exists' });
          phoneInputRef.current.focus();
        } else {
          setGlobalError(`Signup failed: ${data.message || 'Please try again.'}`);
        }
      } else if (mode === 'signin') {
        console.log('Sending signin request:', {
          phoneNumber: formData.phoneNumber,
          password: formData.password,
        });
        const { data } = await signin({
          phoneNumber: formData.phoneNumber,
          password: formData.password,
        });
        console.log('Signin response:', data);
        if (data.statusCode === 200) {
          try {
            localStorage.setItem('token', data.body.token);
            localStorage.setItem('refreshToken', data.body.refreshToken);
            localStorage.setItem('user', JSON.stringify(data.body.user));
            console.log('Tokens stored successfully');
            setIsAuthenticated(true);
            navigate('/profile');
          } catch (storageError) {
            console.error('LocalStorage error:', storageError);
            setGlobalError('Failed to store authentication data. Are you in private browsing mode?');
          }
        } else if (data.statusCode === 401) {
          setErrors({ phoneNumber: 'Invalid phone number or password' });
          phoneInputRef.current.focus();
        } else {
          setGlobalError(`Signin failed: ${data.message || 'Please try again.'}`);
        }
      }
    } catch (error) {
      console.error('API error:', {
        message: error.message,
        code: error.code,
        response: error.response,
        request: error.request,
      });
      let errorMessage = 'An unexpected error occurred.';
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timed out. Please try again.';
      } else if (error.response?.status === 0) {
        errorMessage = 'Server unreachable. Please try again later.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      setGlobalError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const dismissGlobalError = () => {
    setGlobalError('');
    console.log('Global error dismissed');
  };

  const toggleShowPassword = () => {
    setShowPassword((prev) => !prev);
    console.log('Password visibility toggled:', !showPassword);
  };

  const toggleShowConfirmPassword = () => {
    setShowConfirmPassword((prev) => !prev);
    console.log('Confirm password visibility toggled:', !showConfirmPassword);
  };

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 flex items-center justify-center p-4 sm:p-6 md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <motion.div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md sm:max-w-lg p-6 sm:p-8"
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-6 text-center tracking-tight">
          {mode === 'signup' ? 'Create Account' : 'Welcome Back'}
        </h2>
        <AnimatePresence>
          {globalError && (
            <motion.div
              className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl flex justify-between items-center"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              role="alert"
              aria-live="assertive"
            >
              <span className="text-sm">{globalError}</span>
              <motion.button
                onClick={dismissGlobalError}
                className="text-red-700 hover:text-red-900 font-bold"
                aria-label="Dismiss error"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                ×
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mb-6 text-center">
          <motion.button
            onClick={() => navigate(mode === 'signup' ? '/auth/signin' : '/auth/signup')}
            className="text-lime-600 hover:text-lime-700 font-medium text-sm sm:text-base transition-colors duration-200"
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {mode === 'signup' ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
          </motion.button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <motion.input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              className={`w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 ${
                errors.phoneNumber ? 'border-red-400' : 'border-gray-200'
              }`}
              placeholder="0941420279"
              ref={phoneInputRef}
              aria-invalid={!!errors.phoneNumber}
              aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined}
              autoComplete="tel"
              whileFocus={{ scale: 1.02 }}
              whileHover={{ borderColor: '#14b8a6' }}
            />
            <AnimatePresence>
              {errors.phoneNumber && (
                <motion.p
                  id="phoneNumber-error"
                  className="text-red-500 text-xs mt-1"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {errors.phoneNumber}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <motion.input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className={`w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 ${
                    errors.firstName ? 'border-red-400' : 'border-gray-200'
                  }`}
                  placeholder="Michael"
                  aria-invalid={!!errors.firstName}
                  aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                  autoComplete="given-name"
                  whileFocus={{ scale: 1.02 }}
                  whileHover={{ borderColor: '#14b8a6' }}
                />
                <AnimatePresence>
                  {errors.firstName && (
                    <motion.p
                      id="firstName-error"
                      className="text-red-500 text-xs mt-1"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {errors.firstName}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Middle Name</label>
                <motion.input
                  type="text"
                  name="middleName"
                  value={formData.middleName}
                  onChange={handleInputChange}
                  className="w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 border-gray-200"
                  placeholder="Abebe"
                  autoComplete="additional-name"
                  whileFocus={{ scale: 1.02 }}
                  whileHover={{ borderColor: '#14b8a6' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <motion.input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className={`w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 ${
                    errors.lastName ? 'border-red-400' : 'border-gray-200'
                  }`}
                  placeholder="Tesfaye"
                  aria-invalid={!!errors.lastName}
                  aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                  autoComplete="family-name"
                  whileFocus={{ scale: 1.02 }}
                  whileHover={{ borderColor: '#14b8a6' }}
                />
                <AnimatePresence>
                  {errors.lastName && (
                    <motion.p
                      id="lastName-error"
                      className="text-red-500 text-xs mt-1"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {errors.lastName}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <motion.input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className={`w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 ${
                  errors.password ? 'border-red-400' : 'border-gray-200'
                }`}
                placeholder="********"
                ref={passwordInputRef}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                whileFocus={{ scale: 1.02 }}
                whileHover={{ borderColor: '#14b8a6' }}
              />
              <motion.button
                type="button"
                onClick={toggleShowPassword}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </motion.button>
            </div>
            <AnimatePresence>
              {errors.password && (
                <motion.p
                  id="password-error"
                  className="text-red-500 text-xs mt-1"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {errors.password}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          {mode === 'signup' && (
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <div className="relative">
                <motion.input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 ${
                    errors.confirmPassword ? 'border-red-400' : 'border-gray-200'
                  }`}
                  placeholder="********"
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                  autoComplete="new-password"
                  whileFocus={{ scale: 1.02 }}
                  whileHover={{ borderColor: '#14b8a6' }}
                />
                <motion.button
                  type="button"
                  onClick={toggleShowConfirmPassword}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {showConfirmPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                </motion.button>
              </div>
              <AnimatePresence>
                {errors.confirmPassword && (
                  <motion.p
                    id="confirmPassword-error"
                    className="text-red-500 text-xs mt-1"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {errors.confirmPassword}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          )}
          <motion.button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-6 bg-gradient-to-r from-lime-400 to-cyan-500 text-white rounded-xl font-semibold text-lg shadow-md hover:from-lime-500 hover:to-cyan-600 transition-all duration-300 flex items-center justify-center ${
              isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'
            }`}
            whileHover={{ scale: isLoading ? 1 : 1.05 }}
            whileTap={{ scale: isLoading ? 1 : 0.95 }}
            transition={{ duration: 0.2 }}
          >
            {isLoading ? (
              <>
                <FaSpinner className="animate-spin mr-2" size={20} />
                Processing...
              </>
            ) : mode === 'signup' ? (
              'Sign Up'
            ) : (
              'Sign In'
            )}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default Auth;
