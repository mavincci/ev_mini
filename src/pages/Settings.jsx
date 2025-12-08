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
  FaCar,
  FaMoneyBillWave,
  FaSave,
  FaSpinner,
  FaCheck,
  FaExclamationTriangle,
  FaPlus,
  FaEdit,
  FaTrash,
  FaKey,
  FaShieldAlt,
  FaQuestionCircle
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { 
  miniappGetProfile, 
  miniappUpdateDriverProfile, 
  miniappGetWalletBalance,
  miniappGetNotificationPreferences,
  miniappUpdateNotificationPreferences,
  miniappGetMessages,
  miniappGetVehicles,
  miniappAddVehicle,
  miniappUpdateVehicle,
  miniappDeleteVehicle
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

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaveStatus({ type: 'loading', message: 'Saving profile...' });
      await onSave(formData);
      setSaveStatus({ type: 'success', message: 'Profile updated successfully!' });
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSaveStatus({ type: '', message: '' });
      }, 3000);
    } catch (error) {
      setSaveStatus({ type: 'error', message: error.message || 'Failed to update profile' });
    }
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
      <div className="bg-gradient-to-r from-[#0072BC] to-[#8DC63F] p-6 rounded-xl text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">Account Information</h3>
            <p className="text-sm opacity-90">Manage your personal details and account settings</p>
          </div>
          <FaUserCircle className="text-3xl" />
        </div>
      </div>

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
            {saveStatus.type === 'error' && <FaExclamationTriangle className="mr-2" />}
            <span>{saveStatus.message}</span>
          </div>
        </motion.div>
      )}

      <form onSubmit={handleProfileSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaEnvelope className="inline mr-2" />
              Email Address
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
              pattern="^\+[1-9]\d{1,14}$"
              required
            />
          </div>

          <div className="md:col-span-2">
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
              <div className="mt-2 flex items-center space-x-4">
                <img 
                  src={formData.avatar_url} 
                  alt="Avatar" 
                  className="w-16 h-16 rounded-full object-cover border-2 border-gray-300"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<div class="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center"><FaUserCircle className="text-gray-400 text-2xl" /></div>';
                  }}
                />
                <span className="text-sm text-gray-500">Preview</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
          <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
            <FaShieldAlt className="mr-2" />
            Account Security
          </h4>
          <p className="text-sm text-blue-700">
            Your account security is important. For password changes or account recovery, 
            please use the official TeleBirr authentication system.
          </p>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => setFormData({
              full_name: profile.full_name || '',
              phone_number: profile.phone_number || '',
              avatar_url: profile.avatar_url || ''
            })}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Reset
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-[#8DC63F] text-white rounded-lg font-medium hover:bg-[#7ab52f] transition-colors flex items-center justify-center"
          >
            <FaSave className="mr-2" />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

const VehicleSection = ({ loading, onAddVehicle, onUpdateVehicle, onDeleteVehicle }) => {
  const [vehicles, setVehicles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [formData, setFormData] = useState({
    plate_number: '',
    make: '',
    model: '',
    year: new Date().getFullYear(),
    color: '',
    battery_capacity_kwh: '',
    connector_type: 'CCS',
    is_primary: false
  });
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      const response = await miniappGetVehicles();
      if (response.data.success) {
        setVehicles(response.data.vehicles);
      }
    } catch (error) {
      console.error('Error loading vehicles:', error);
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setStatus({ type: 'loading', message: editingVehicle ? 'Updating vehicle...' : 'Adding vehicle...' });
      
      if (editingVehicle) {
        await onUpdateVehicle(editingVehicle.id, formData);
        setStatus({ type: 'success', message: 'Vehicle updated successfully!' });
      } else {
        await onAddVehicle(formData);
        setStatus({ type: 'success', message: 'Vehicle added successfully!' });
      }
      
      await loadVehicles();
      resetForm();
      
      setTimeout(() => {
        setStatus({ type: '', message: '' });
      }, 3000);
    } catch (error) {
      setStatus({ type: 'error', message: error.message || 'Operation failed' });
    }
  };

  const resetForm = () => {
    setFormData({
      plate_number: '',
      make: '',
      model: '',
      year: new Date().getFullYear(),
      color: '',
      battery_capacity_kwh: '',
      connector_type: 'CCS',
      is_primary: false
    });
    setEditingVehicle(null);
    setShowForm(false);
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      plate_number: vehicle.plate_number,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      color: vehicle.color,
      battery_capacity_kwh: vehicle.battery_capacity_kwh,
      connector_type: vehicle.connector_type,
      is_primary: vehicle.is_primary
    });
    setShowForm(true);
  };

  const handleDelete = async (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        await onDeleteVehicle(vehicleId);
        await loadVehicles();
        setStatus({ type: 'success', message: 'Vehicle deleted successfully!' });
        setTimeout(() => setStatus({ type: '', message: '' }), 3000);
      } catch (error) {
        setStatus({ type: 'error', message: error.message || 'Delete failed' });
      }
    }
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
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-semibold text-gray-800">Vehicle Management</h3>
          <p className="text-gray-600">Add and manage your registered vehicles</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#8DC63F] text-white px-4 py-2 rounded-lg hover:bg-[#7ab52f] transition-colors flex items-center"
        >
          <FaPlus className="mr-2" />
          Add Vehicle
        </button>
      </div>

      {status.message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-lg ${status.type === 'success' ? 'bg-green-50 text-green-800' : 
                     status.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-blue-50 text-blue-800'}`}
        >
          <div className="flex items-center">
            {status.type === 'loading' && <FaSpinner className="animate-spin mr-2" />}
            {status.type === 'success' && <FaCheck className="mr-2" />}
            {status.type === 'error' && <FaExclamationTriangle className="mr-2" />}
            <span>{status.message}</span>
          </div>
        </motion.div>
      )}

      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white rounded-xl border border-gray-200 p-6"
        >
          <h4 className="font-semibold text-gray-800 mb-4">
            {editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
          </h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plate Number *
                </label>
                <input
                  type="text"
                  name="plate_number"
                  value={formData.plate_number}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
                  placeholder="ET-ABC-1234"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Make *
                </label>
                <input
                  type="text"
                  name="make"
                  value={formData.make}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
                  placeholder="Tesla, BYD, etc."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model *
                </label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
                  placeholder="Model 3, Seal, etc."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
                </label>
                <select
                  name="year"
                  value={formData.year}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
                >
                  {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i).map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Color
                </label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
                  placeholder="White, Black, Red, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Battery Capacity (kWh)
                </label>
                <input
                  type="number"
                  name="battery_capacity_kwh"
                  value={formData.battery_capacity_kwh}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
                  placeholder="75"
                  step="0.1"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Connector Type
                </label>
                <select
                  name="connector_type"
                  value={formData.connector_type}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8DC63F] focus:border-transparent"
                >
                  <option value="CCS">CCS</option>
                  <option value="Type2">Type 2</option>
                  <option value="CHAdeMO">CHAdeMO</option>
                  <option value="GB/T">GB/T</option>
                </select>
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_primary"
                name="is_primary"
                checked={formData.is_primary}
                onChange={handleFormChange}
                className="h-4 w-4 text-[#8DC63F] rounded focus:ring-[#8DC63F] border-gray-300"
              />
              <label htmlFor="is_primary" className="ml-2 text-sm text-gray-700">
                Set as primary vehicle
              </label>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-[#8DC63F] text-white rounded-lg font-medium hover:bg-[#7ab52f] transition-colors flex items-center"
              >
                <FaSave className="mr-2" />
                {editingVehicle ? 'Update Vehicle' : 'Add Vehicle'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {vehicles.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <FaCar className="text-4xl text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-700 mb-2">No vehicles registered</h4>
          <p className="text-gray-500 mb-4">Add your first vehicle to get started</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-[#8DC63F] text-white px-4 py-2 rounded-lg hover:bg-[#7ab52f] transition-colors"
          >
            Add Your First Vehicle
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {vehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:border-[#8DC63F] transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gray-100 rounded-lg">
                    <FaCar className={`text-xl ${vehicle.is_primary ? 'text-[#8DC63F]' : 'text-gray-600'}`} />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-gray-800">
                        {vehicle.make} {vehicle.model}
                      </h4>
                      {vehicle.is_primary && (
                        <span className="bg-[#8DC63F] text-white text-xs px-2 py-1 rounded-full">
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600">
                      <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                        {vehicle.plate_number}
                      </span>
                      <span className="mx-2">•</span>
                      {vehicle.year} • {vehicle.color}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {vehicle.battery_capacity_kwh}kWh • {vehicle.connector_type}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(vehicle)}
                    className="p-2 text-gray-600 hover:text-[#8DC63F] transition-colors"
                    title="Edit"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(vehicle.id)}
                    className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const PaymentSection = ({ wallet }) => {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#0072BC] to-[#8DC63F] p-6 rounded-xl text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold mb-1">Wallet Balance</h3>
            <p className="text-sm opacity-90">Current available balance for charging</p>
          </div>
          <FaMoneyBillWave className="text-3xl" />
        </div>
        <p className="text-4xl font-bold mb-2">{(wallet?.balance || 0).toFixed(2)} ETB</p>
        <p className="text-sm opacity-90">Wallet ID: {wallet?.wallet_id?.substring(0, 8)}...</p>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Quick Top-up</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[50, 100, 200, 500].map(amount => (
            <button
              key={amount}
              onClick={() => console.log('Top-up initiated:', amount)}
              className="p-4 border-2 border-[#8DC63F] rounded-xl text-center hover:bg-[#8DC63F] hover:text-white transition-all duration-300"
            >
              <p className="text-2xl font-bold">{amount}</p>
              <p className="text-xs text-gray-600">ETB</p>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
        <h4 className="font-semibold text-yellow-800 mb-2 flex items-center">
          <FaQuestionCircle className="mr-2" />
          Top-up Instructions
        </h4>
        <p className="text-sm text-yellow-700">
          To top-up your wallet, use the "Top-up" button in the main navigation or 
          visit the payment section. You can also use the <code className="bg-yellow-100 px-2 py-1 rounded">/process-topup</code> endpoint
          for programmatic top-ups.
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
      
      setTimeout(() => {
        setSaveStatus({ type: '', message: '' });
      }, 3000);
    } catch (error) {
      setSaveStatus({ type: 'error', message: error.message || 'Failed to update preferences' });
    }
  };

  const notificationTypes = [
    { key: 'charging_complete', label: 'Charging Complete', description: 'Notifications when charging session finishes' },
    { key: 'payment_updates', label: 'Payment Updates', description: 'Payment confirmations and transaction alerts' },
    { key: 'station_updates', label: 'Station Updates', description: 'New stations, maintenance, and availability alerts' },
    { key: 'promotions', label: 'Promotions & Offers', description: 'Special deals, discounts, and promotional offers' },
    { key: 'support_messages', label: 'Support Messages', description: 'Updates on your support tickets and queries' },
    { key: 'email_notifications', label: 'Email Notifications', description: 'Receive notifications via email' },
    { key: 'push_notifications', label: 'Push Notifications', description: 'App push notifications on your device' },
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
      <div className="bg-gradient-to-r from-[#0072BC] to-[#8DC63F] p-6 rounded-xl text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-1">Notification Preferences</h3>
            <p className="text-sm opacity-90">Customize how and when you receive notifications</p>
          </div>
          <FaBell className="text-3xl" />
        </div>
      </div>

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
          <div key={type.key} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:border-[#8DC63F] transition-colors">
            <div className="flex-1">
              <p className="font-medium text-gray-800">{type.label}</p>
              <p className="text-sm text-gray-600">{type.description}</p>
            </div>
            <button
              type="button"
              onClick={() => handleToggle(type.key)}
              className="relative focus:outline-none"
            >
              <div className={`w-14 h-7 flex items-center rounded-full p-1 transition-colors ${formData[type.key] ? 'bg-[#8DC63F]' : 'bg-gray-300'}`}>
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${formData[type.key] ? 'translate-x-7' : 'translate-x-0'}`} />
              </div>
            </button>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          className="px-6 py-3 bg-[#8DC63F] text-white rounded-lg font-medium hover:bg-[#7ab52f] transition-colors flex items-center"
        >
          <FaSave className="mr-2" />
          Save Notification Preferences
        </button>
      </div>
    </form>
  );
};

const PreferencesSection = () => {
  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem('app_preferences');
    return saved ? JSON.parse(saved) : {
      language: 'en',
      theme: 'light',
      units: 'metric',
      auto_start: true,
      sound_enabled: true,
      vibration_enabled: true
    };
  });

  const handlePreferenceChange = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    localStorage.setItem('app_preferences', JSON.stringify(preferences));
    alert('Preferences saved locally!');
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#0072BC] to-[#8DC63F] p-6 rounded-xl text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-1">App Preferences</h3>
            <p className="text-sm opacity-90">Customize your app experience and settings</p>
          </div>
          <FaCog className="text-3xl" />
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Language</label>
          <div className="grid grid-cols-2 gap-3">
            {['en', 'am'].map(lang => (
              <button
                key={lang}
                onClick={() => handlePreferenceChange('language', lang)}
                className={`p-4 rounded-xl border-2 text-center transition-all ${preferences.language === lang ? 'border-[#8DC63F] bg-[#8DC63F] text-white' : 'border-gray-300 hover:border-[#8DC63F]'}`}
              >
                {lang === 'en' ? 'English' : 'አማርኛ'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Theme</label>
          <div className="grid grid-cols-3 gap-3">
            {['light', 'dark', 'auto'].map(theme => (
              <button
                key={theme}
                onClick={() => handlePreferenceChange('theme', theme)}
                className={`p-4 rounded-xl border-2 text-center transition-all ${preferences.theme === theme ? 'border-[#8DC63F] bg-[#8DC63F] text-white' : 'border-gray-300 hover:border-[#8DC63F]'}`}
              >
                {theme.charAt(0).toUpperCase() + theme.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Units</label>
          <div className="grid grid-cols-2 gap-3">
            {['metric', 'imperial'].map(unit => (
              <button
                key={unit}
                onClick={() => handlePreferenceChange('units', unit)}
                className={`p-4 rounded-xl border-2 text-center transition-all ${preferences.units === unit ? 'border-[#8DC63F] bg-[#8DC63F] text-white' : 'border-gray-300 hover:border-[#8DC63F]'}`}
              >
                {unit.charAt(0).toUpperCase() + unit.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium text-gray-800">App Behavior</h4>
          {[
            { key: 'auto_start', label: 'Auto-start charging', description: 'Automatically start charging when connector is detected' },
            { key: 'sound_enabled', label: 'Sound notifications', description: 'Play sounds for important notifications' },
            { key: 'vibration_enabled', label: 'Vibration alerts', description: 'Vibrate for charging alerts' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200">
              <div>
                <p className="font-medium text-gray-800">{item.label}</p>
                <p className="text-sm text-gray-600">{item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => handlePreferenceChange(item.key, !preferences[item.key])}
                className="relative focus:outline-none"
              >
                <div className={`w-14 h-7 flex items-center rounded-full p-1 transition-colors ${preferences[item.key] ? 'bg-[#8DC63F]' : 'bg-gray-300'}`}>
                  <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${preferences[item.key] ? 'translate-x-7' : 'translate-x-0'}`} />
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-6">
        <button
          onClick={handleSave}
          className="px-6 py-3 bg-[#0072BC] text-white rounded-lg font-medium hover:bg-[#0061a0] transition-colors flex items-center"
        >
          <FaSave className="mr-2" />
          Save Preferences
        </button>
      </div>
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
    notifications: false,
    vehicles: false
  });

  const settingsItems = [
    {
      id: 'account',
      icon: <FaUserCircle className="text-2xl" />,
      title: 'Account Details',
      description: 'Manage your profile and account information.',
    },
    {
      id: 'vehicles',
      icon: <FaCar className="text-2xl" />,
      title: 'Vehicle Management',
      description: 'Add and manage your registered vehicles.',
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
            setProfile(profileRes.data.profile || profileRes.data.user);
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
          
          const messagesRes = await miniappGetMessages();
          if (messagesRes.data.success) {
            const unread = messagesRes.data.messages?.filter(m => !m.is_read).length || 0;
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

  const handleAddVehicle = async (vehicleData) => {
    const response = await miniappAddVehicle(vehicleData);
    return response;
  };

  const handleUpdateVehicle = async (vehicleId, updateData) => {
    const response = await miniappUpdateVehicle({ vehicle_id: vehicleId, ...updateData });
    return response;
  };

  const handleDeleteVehicle = async (vehicleId) => {
    const response = await miniappDeleteVehicle({ vehicle_id: vehicleId });
    return response;
  };

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 px-4 py-8 sm:px-6 lg:px-8 flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-6xl mx-auto w-full">
        <motion.div variants={itemVariants} className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">Settings</h1>
          <p className="text-gray-600 mt-2">Manage your account, vehicles, and preferences</p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
          variants={itemVariants}
        >
          <div className="flex flex-col lg:flex-row">
            {/* Settings Navigation */}
            <nav className="w-full lg:w-1/4 bg-gray-50 p-6 border-r border-gray-200">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">Settings Menu</h2>
              <div className="space-y-2">
                {settingsItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors flex items-center justify-between ${activeSection === item.id ? 'bg-[#8DC63F] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                  >
                    <div className="flex items-center">
                      <span className="mr-3">{item.icon}</span>
                      <span className="font-medium">{item.title}</span>
                    </div>
                    {item.id === 'notifications' && unreadCount > 0 && (
                      <span className="bg-white text-[#8DC63F] text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </nav>

            {/* Settings Content */}
            <div className="w-full lg:w-3/4 p-6 lg:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                      {settingsItems.find((item) => item.id === activeSection)?.title}
                    </h2>
                    <p className="text-gray-600">
                      {settingsItems.find((item) => item.id === activeSection)?.description}
                    </p>
                  </div>

                  {activeSection === 'account' && (
                    <AccountSection
                      profile={profile}
                      setProfile={setProfile}
                      loading={loading.profile}
                      onSave={handleUpdateProfile}
                    />
                  )}
                  
                  {activeSection === 'vehicles' && (
                    <VehicleSection
                      loading={loading.vehicles}
                      onAddVehicle={handleAddVehicle}
                      onUpdateVehicle={handleUpdateVehicle}
                      onDeleteVehicle={handleDeleteVehicle}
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
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="mt-6 text-center text-gray-500 text-sm"
        >
          <p>TeleBirr EV Charging Mini App • v1.0.0</p>
          <p className="mt-1">For support, contact the backend team or use the support ticket system</p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Settings;