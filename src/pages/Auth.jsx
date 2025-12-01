import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaSpinner } from 'react-icons/fa';
import { miniappSignUp, miniappSignIn } from '../services/api'; // Updated imports

const Auth = ({ setIsAuthenticated }) => {
  const { mode } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '', // Changed from phoneNumber
    full_name: '', // Changed from firstName/middleName/lastName
    phone_number: '', // Added phone_number
    password: '',
    confirmPassword: '',
    organization_id: 'default-organization-id' // Added organization_id
  });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const emailInputRef = useRef(null); // Changed from phoneInputRef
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
    if (emailInputRef.current) emailInputRef.current.focus();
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
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (mode === 'signup') {
      // Full name validation
      if (!formData.full_name) newErrors.full_name = 'Full name is required';
      
      // Phone number validation
      if (!formData.phone_number) {
        newErrors.phone_number = 'Phone number is required';
      } else if (!/^\+?[\d\s-()]+$/.test(formData.phone_number)) {
        newErrors.phone_number = 'Please enter a valid phone number';
      }

      // Confirm password validation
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
      if (validationErrors.email) emailInputRef.current.focus();
      else if (validationErrors.password) passwordInputRef.current.focus();
      console.log('Validation failed:', validationErrors);
      return;
    }

    try {
      if (mode === 'signup') {
        console.log('Sending signup request:', {
          email: formData.email,
          password: formData.password,
          full_name: formData.full_name,
          phone_number: formData.phone_number,
          organization_id: formData.organization_id
        });
        
        const { data } = await miniappSignUp({
          email: formData.email,
          password: formData.password,
          full_name: formData.full_name,
          phone_number: formData.phone_number,
          organization_id: formData.organization_id
        });
        
        console.log('Signup response:', data);
        if (data.success) {
          // Store session data
          localStorage.setItem('token', data.session.access_token);
          localStorage.setItem('refreshToken', data.session.refresh_token);
          localStorage.setItem('user', JSON.stringify(data.user));
          localStorage.setItem('wallet', JSON.stringify(data.wallet));
          
          console.log('User registered and logged in successfully');
          setIsAuthenticated(true);
          navigate('/');
        } else {
          setGlobalError(`Signup failed: ${data.message || 'Please try again.'}`);
        }
      } else if (mode === 'signin') {
        console.log('Sending signin request:', {
          email: formData.email,
          password: formData.password,
        });
        
        const { data } = await miniappSignIn({
          email: formData.email,
          password: formData.password,
        });
        
        console.log('Signin response:', data);
        if (data.success) {
          try {
            // Store session data according to new API format
            localStorage.setItem('token', data.session.access_token);
            localStorage.setItem('refreshToken', data.session.refresh_token);
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('wallet', JSON.stringify(data.wallet));
            
            console.log('Tokens stored successfully');
            setIsAuthenticated(true);
            navigate('/');
          } catch (storageError) {
            console.error('LocalStorage error:', storageError);
            setGlobalError('Failed to store authentication data. Are you in private browsing mode?');
          }
        } else {
          setErrors({ email: 'Invalid email or password' });
          emailInputRef.current.focus();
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
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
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
          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <motion.input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 ${
                errors.email ? 'border-red-400' : 'border-gray-200'
              }`}
              placeholder="driver@example.com"
              ref={emailInputRef}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
              autoComplete="email"
              whileFocus={{ scale: 1.02 }}
              whileHover={{ borderColor: '#14b8a6' }}
            />
            <AnimatePresence>
              {errors.email && (
                <motion.p
                  id="email-error"
                  className="text-red-500 text-xs mt-1"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {errors.email}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {mode === 'signup' && (
            <>
              {/* Full Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <motion.input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  className={`w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 ${
                    errors.full_name ? 'border-red-400' : 'border-gray-200'
                  }`}
                  placeholder="John Doe"
                  aria-invalid={!!errors.full_name}
                  aria-describedby={errors.full_name ? 'full_name-error' : undefined}
                  autoComplete="name"
                  whileFocus={{ scale: 1.02 }}
                  whileHover={{ borderColor: '#14b8a6' }}
                />
                <AnimatePresence>
                  {errors.full_name && (
                    <motion.p
                      id="full_name-error"
                      className="text-red-500 text-xs mt-1"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {errors.full_name}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Phone Number Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <motion.input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleInputChange}
                  className={`w-full p-3 border rounded-xl text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-400 transition-all duration-200 ${
                    errors.phone_number ? 'border-red-400' : 'border-gray-200'
                  }`}
                  placeholder="+251911234567"
                  aria-invalid={!!errors.phone_number}
                  aria-describedby={errors.phone_number ? 'phone_number-error' : undefined}
                  autoComplete="tel"
                  whileFocus={{ scale: 1.02 }}
                  whileHover={{ borderColor: '#14b8a6' }}
                />
                <AnimatePresence>
                  {errors.phone_number && (
                    <motion.p
                      id="phone_number-error"
                      className="text-red-500 text-xs mt-1"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {errors.phone_number}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}

          {/* Password Field */}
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