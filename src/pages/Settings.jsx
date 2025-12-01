import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUserCircle, 
  FaCreditCard, 
  FaBell, 
  FaCog, 
  FaChevronRight,
  FaEnvelope,
  FaMobileAlt,
  FaLock,
  FaMoneyBillWave,
  FaToggleOn,
  FaToggleOff,
  FaSave,
  FaSpinner,
  FaCheck,
  FaExclamationTriangle
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { 
  miniappGetProfile, 
  miniappUpdateDriverProfile, 
  miniappGetWalletBalance,
  miniappGetNotificationPreferences,
  miniappUpdateNotificationPreferences,
  miniappGetMessages 
} from '../services/api';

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
  hidden: { y: 10, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const SettingsOption = ({ option, isActive, onClick, badge }) => (
  <motion.button
    key={option.id}
    onClick={onClick}
    className={`relative w-full bg-white rounded-xl p-4 flex items-center justify-between cursor-pointer transition-all duration-300
      ${isActive ? 'ring-2 ring-[#8DC63F] shadow-md' : 'hover:bg-gray-50'}`}
    variants={itemVariants}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    <div className="flex items-center w-full space-x-4">
      <div className={`flex-shrink-0 p-2 rounded-lg ${isActive ? 'bg-[#8DC63F]' : 'bg-gray-100'}`}>
        <span className={isActive ? 'text-white' : 'text-gray-600'}>
          {option.icon}
        </span>
      </div>
      <div className="flex-1 text-left">
        <p className={`text-lg font-semibold ${isActive ? 'text-[#8DC63F]' : 'text-gray-800'}`}>
          {option.title}
        </p>
        <p className="text-sm text-gray-600 line-clamp-2">{option.description}</p>
      </div>
      {badge && (
        <span className="bg-[#8DC63F] text-white text-xs font-medium rounded-full px-2 py-1">
          {badge}
        </span>
      )}
      <FaChevronRight className={`text-gray-500 ${isActive ? 'text-[#8DC63F]' : ''}`} />
    </div>
  </motion.button>
);

const AccountSection = ({ profile, setProfile, loading, onSave }) => {
  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    avatar_url: ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [activeTab, setActiveTab] = useState('profile');
  const [saveStatus, setSaveStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        phone_number: profile.phone_number || '',
        avatar_url: profile.avatar_url || ''
      });
    }
  }, [profile]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaveStatus({ type: 'loading', message: 'Saving profile...' });
      await onSave(formData);
      setSaveStatus({ type: 'success', message: 'Profile updated successfully!' });
    } catch (error) {
      setSaveStatus({ type: 'error', message: 'Failed to update profile' });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    // Note: Password update endpoint not in provided API docs
    // Would need to be implemented separately
    setSaveStatus({ type: 'info', message: 'Password update feature coming soon' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <FaSpinner className="animate-spin text-[#8DC63F] text-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex space-x-2 mb-6">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'profile' ? 'bg-[#8DC63F] text-white' : 'bg-gray-100 text-gray-700'}`}
        >
          Profile
        </button>
        <button
          onClick={() => setActiveTab('password')}
          className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'password' ? 'bg-[#8DC63F] text-white' : 'bg-gray-100 text-gray-700'}`}
        >
          Password
        </button>
      </div>

      {saveStatus.message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-lg ${saveStatus.type === 'success' ? 'bg-green-50 text-green-800' : 
                     saveStatus.type === 'error' ? 'bg-red-50 text-red-800' : 
                     saveStatus.type === 'loading' ? 'bg-blue-50 text-blue-800' : 'bg-yellow-50 text-yellow-800'}`}
        >
          <div className="flex items-center">
            {saveStatus.type === 'loading' && <FaSpinner className="animate-spin mr-2" />}
            {saveStatus.type === 'success' && <FaCheck className="mr-2" />}
            {saveStatus.type === 'error' && <FaExclamationTriangle className="mr-2" />}
            <span>{saveStatus.message}</span>
          </div>
        </motion.div>
      )}

      {activeTab === 'profile' ? (
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaUserCircle className="inline mr-2" />
              Full Name
            </label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleProfileChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaEnvelope className="inline mr-2" />
              Email (Read-only)
            </label>
            <input
              type="email"
              value={profile?.email || ''}
              className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaMobileAlt className="inline mr-2" />
              Phone Number
            </label>
            <input
              type="tel"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleProfileChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
              placeholder="+251911234567"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Avatar URL
            </label>
            <input
              type="url"
              name="avatar_url"
              value={formData.avatar_url}
              onChange={handleProfileChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
              placeholder="https://example.com/avatar.jpg"
            />
            {formData.avatar_url && (
              <div className="mt-2">
                <img 
                  src={formData.avatar_url} 
                  alt="Avatar" 
                  className="w-16 h-16 rounded-full object-cover"
                  onError={(e) => e.target.style.display = 'none'}
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-[#8DC63F] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#7ab52f] transition-colors flex items-center justify-center"
          >
            <FaSave className="mr-2" />
            Save Profile Changes
          </button>
        </form>
      ) : (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaLock className="inline mr-2" />
              Current Password
            </label>
            <input
              type="password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
              placeholder="Enter current password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaLock className="inline mr-2" />
              New Password
            </label>
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
              placeholder="Enter new password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaLock className="inline mr-2" />
              Confirm New Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
              placeholder="Confirm new password"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#0072BC] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#0061a0] transition-colors flex items-center justify-center"
          >
            <FaSave className="mr-2" />
            Update Password
          </button>
        </form>
      )}
    </div>
  );
};

const PaymentSection = ({ wallet }) => {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#0072BC] to-[#8DC63F] p-6 rounded-xl text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">Wallet Balance</h3>
          <FaMoneyBillWave className="text-2xl" />
        </div>
        <p className="text-3xl font-bold mb-2">{wallet?.balance?.toFixed(2) || '0.00'} ETB</p>
        <p className="text-sm opacity-90">Available for charging sessions</p>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Top-up Options</h3>
        <div className="grid grid-cols-2 gap-3">
          {[50, 100, 200, 500].map(amount => (
            <button
              key={amount}
              onClick={() => console.log('Top-up initiated:', amount)}
              className="p-4 border-2 border-[#8DC63F] rounded-xl text-center hover:bg-[#8DC63F] hover:text-white transition-colors"
            >
              <p className="font-bold">{amount} ETB</p>
              <p className="text-xs text-gray-600">Top-up</p>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
        <h4 className="font-semibold text-yellow-800 mb-2">Payment Information</h4>
        <p className="text-sm text-yellow-700">
          For wallet top-ups, please use the "Top-up" button in the main navigation or 
          contact support for bulk payment options.
        </p>
      </div>
    </div>
  );
};

const NotificationsSection = ({ preferences, onUpdatePreferences, loading }) => {
  const [formData, setFormData] = useState({});
  const [saveStatus, setSaveStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (preferences) {
      setFormData(preferences);
    }
  }, [preferences]);

  const handleToggle = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaveStatus({ type: 'loading', message: 'Saving preferences...' });
      await onUpdatePreferences(formData);
      setSaveStatus({ type: 'success', message: 'Preferences updated successfully!' });
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSaveStatus({ type: '', message: '' });
      }, 3000);
    } catch (error) {
      setSaveStatus({ type: 'error', message: 'Failed to update preferences' });
    }
  };

  const notificationTypes = [
    { key: 'charging_complete', label: 'Charging Complete', description: 'When your charging session finishes' },
    { key: 'payment_updates', label: 'Payment Updates', description: 'Payment confirmations and receipts' },
    { key: 'station_updates', label: 'Station Updates', description: 'New stations and maintenance alerts' },
    { key: 'promotions', label: 'Promotions & Offers', description: 'Special deals and discounts' },
    { key: 'support_messages', label: 'Support Messages', description: 'Updates on your support tickets' },
    { key: 'email_notifications', label: 'Email Notifications', description: 'Receive notifications via email' },
    { key: 'push_notifications', label: 'Push Notifications', description: 'App push notifications' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <FaSpinner className="animate-spin text-[#8DC63F] text-2xl" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {saveStatus.message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-lg ${saveStatus.type === 'success' ? 'bg-green-50 text-green-800' : 
                     saveStatus.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-blue-50 text-blue-800'}`}
        >
          <div className="flex items-center">
            {saveStatus.type === 'loading' && <FaSpinner className="animate-spin mr-2" />}
            {saveStatus.type === 'success' && <FaCheck className="mr-2" />}
            <span>{saveStatus.message}</span>
          </div>
        </motion.div>
      )}

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Notification Types</h3>
        {notificationTypes.map((type) => (
          <div key={type.key} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200">
            <div>
              <p className="font-medium text-gray-800">{type.label}</p>
              <p className="text-sm text-gray-600">{type.description}</p>
            </div>
            <button
              type="button"
              onClick={() => handleToggle(type.key)}
              className="relative focus:outline-none"
            >
              <div className={`w-14 h-7 flex items-center rounded-full p-1 transition-colors ${
                formData[type.key] ? 'bg-[#8DC63F]' : 'bg-gray-300'
              }`}>
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                  formData[type.key] ? 'translate-x-7' : 'translate-x-0'
                }`} />
              </div>
              <span className="sr-only">Toggle {type.label}</span>
            </button>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
        <h4 className="font-semibold text-blue-800 mb-2">Notification Settings</h4>
        <p className="text-sm text-blue-700">
          Email notifications will be sent to your registered email address. 
          Push notifications require the app to be installed and notifications enabled on your device.
        </p>
      </div>

      <button
        type="submit"
        className="w-full bg-[#8DC63F] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#7ab52f] transition-colors flex items-center justify-center"
      >
        <FaSave className="mr-2" />
        Save Notification Preferences
      </button>
    </form>
  );
};

const PreferencesSection = () => {
  const [preferences, setPreferences] = useState({
    language: 'en',
    theme: 'light',
    units: 'metric',
    auto_start: true,
    sound_enabled: true,
    vibration_enabled: true
  });

  const handlePreferenceChange = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
          <select
            value={preferences.language}
            onChange={(e) => handlePreferenceChange('language', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
          >
            <option value="en">English</option>
            <option value="am">Amharic</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Theme</label>
          <div className="flex space-x-2">
            {['light', 'dark', 'auto'].map(theme => (
              <button
                key={theme}
                onClick={() => handlePreferenceChange('theme', theme)}
                className={`flex-1 p-3 rounded-lg border ${
                  preferences.theme === theme 
                    ? 'border-[#8DC63F] bg-[#8DC63F] text-white' 
                    : 'border-gray-300 hover:border-[#8DC63F]'
                }`}
              >
                {theme.charAt(0).toUpperCase() + theme.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Units</label>
          <div className="flex space-x-2">
            {['metric', 'imperial'].map(unit => (
              <button
                key={unit}
                onClick={() => handlePreferenceChange('units', unit)}
                className={`flex-1 p-3 rounded-lg border ${
                  preferences.units === unit 
                    ? 'border-[#8DC63F] bg-[#8DC63F] text-white' 
                    : 'border-gray-300 hover:border-[#8DC63F]'
                }`}
              >
                {unit.charAt(0).toUpperCase() + unit.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {[
            { key: 'auto_start', label: 'Auto-start charging', description: 'Automatically start charging when connected' },
            { key: 'sound_enabled', label: 'Sound enabled', description: 'Play sounds for notifications' },
            { key: 'vibration_enabled', label: 'Vibration enabled', description: 'Vibrate for notifications' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">{item.label}</p>
                <p className="text-sm text-gray-600">{item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => handlePreferenceChange(item.key, !preferences[item.key])}
                className="relative focus:outline-none"
              >
                {preferences[item.key] ? (
                  <FaToggleOn className="text-3xl text-[#8DC63F]" />
                ) : (
                  <FaToggleOff className="text-3xl text-gray-400" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-xl">
        <h4 className="font-semibold text-gray-800 mb-2">About App Preferences</h4>
        <p className="text-sm text-gray-600">
          These preferences are stored locally on your device. Clearing app data will reset these settings.
        </p>
      </div>

      <button
        onClick={() => {
          localStorage.setItem('app_preferences', JSON.stringify(preferences));
          alert('Preferences saved locally!');
        }}
        className="w-full bg-[#0072BC] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#0061a0] transition-colors flex items-center justify-center"
      >
        <FaSave className="mr-2" />
        Save Preferences
      </button>
    </div>
  );
};

const Settings = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('account');
  const [profile, setProfile] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [notificationPreferences, setNotificationPreferences] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState({
    profile: false,
    wallet: false,
    notifications: false
  });

  const settingsItems = [
    {
      id: 'account',
      icon: <FaUserCircle className="text-2xl" />,
      title: 'Account Details',
      description: 'Manage your profile and account information.',
    },
    {
      id: 'payment',
      icon: <FaCreditCard className="text-2xl" />,
      title: 'Payment & Wallet',
      description: 'View balance and top-up options.',
    },
    {
      id: 'notifications',
      icon: <FaBell className="text-2xl" />,
      title: 'Notifications',
      description: 'Customize your notification preferences.',
    },
    {
      id: 'preferences',
      icon: <FaCog className="text-2xl" />,
      title: 'App Preferences',
      description: 'Adjust app settings and preferences.',
    },
  ];

  useEffect(() => {
    loadSectionData(activeSection);
  }, [activeSection]);

  const loadSectionData = async (section) => {
    try {
      switch (section) {
        case 'account':
          setLoading(prev => ({ ...prev, profile: true }));
          const profileRes = await miniappGetProfile();
          if (profileRes.data.success) {
            setProfile(profileRes.data.profile);
          }
          setLoading(prev => ({ ...prev, profile: false }));
          break;

        case 'payment':
          setLoading(prev => ({ ...prev, wallet: true }));
          const walletRes = await miniappGetWalletBalance();
          if (walletRes.data.success) {
            setWallet(walletRes.data);
          }
          setLoading(prev => ({ ...prev, wallet: false }));
          break;

        case 'notifications':
          setLoading(prev => ({ ...prev, notifications: true }));
          const prefRes = await miniappGetNotificationPreferences();
          if (prefRes.data.success) {
            setNotificationPreferences(prefRes.data.preferences);
          }
          
          // Get unread messages count for badge
          const messagesRes = await miniappGetMessages();
          if (messagesRes.data.success) {
            const unread = messagesRes.data.messages.filter(m => !m.is_read).length;
            setUnreadCount(unread);
          }
          setLoading(prev => ({ ...prev, notifications: false }));
          break;
      }
    } catch (error) {
      console.error(`Error loading ${section} data:`, error);
      setLoading(prev => ({ ...prev, [section]: false }));
    }
  };

  const handleUpdateProfile = async (profileData) => {
    const response = await miniappUpdateDriverProfile(profileData);
    if (response.data.success) {
      setProfile(response.data.profile);
    }
    return response;
  };

  const handleUpdateNotificationPreferences = async (preferencesData) => {
    const response = await miniappUpdateNotificationPreferences(preferencesData);
    if (response.data.success) {
      setNotificationPreferences(response.data.preferences);
    }
    return response;
  };

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 px-4 py-8 sm:px-6 lg:px-8 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-8 text-center">
        Settings
      </h1>

      <div className="max-w-4xl mx-auto w-full">
        <motion.div
          className="bg-white rounded-2xl shadow-lg p-6"
          variants={itemVariants}
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Settings Options List */}
            <nav className="w-full md:w-1/3 flex flex-col gap-3">
              {settingsItems.map((item) => (
                <SettingsOption
                  key={item.id}
                  option={item}
                  isActive={activeSection === item.id}
                  onClick={() => setActiveSection(item.id)}
                  badge={item.id === 'notifications' && unreadCount > 0 ? unreadCount.toString() : null}
                />
              ))}
            </nav>

            {/* Settings Content Area */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                className="w-full md:w-2/3 flex flex-col"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div className="p-6 bg-gray-50 rounded-xl">
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    {settingsItems.find((item) => item.id === activeSection)?.title}
                  </h2>
                  <p className="text-gray-600 text-sm mb-6">
                    {settingsItems.find((item) => item.id === activeSection)?.description}
                  </p>
                  
                  {activeSection === 'account' && (
                    <AccountSection
                      profile={profile}
                      setProfile={setProfile}
                      loading={loading.profile}
                      onSave={handleUpdateProfile}
                    />
                  )}
                  
                  {activeSection === 'payment' && (
                    <PaymentSection wallet={wallet} />
                  )}
                  
                  {activeSection === 'notifications' && (
                    <NotificationsSection
                      preferences={notificationPreferences}
                      onUpdatePreferences={handleUpdateNotificationPreferences}
                      loading={loading.notifications}
                    />
                  )}
                  
                  {activeSection === 'preferences' && (
                    <PreferencesSection />
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Settings;