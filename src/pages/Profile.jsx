import { motion, AnimatePresence } from 'framer-motion';
import {
  FaUserCircle,
  FaWallet,
  FaComment,
  FaCog,
  FaQuestionCircle,
  FaSignOutAlt,
  FaChevronRight,
  FaShare,
  FaLeaf,
  FaBolt,
  FaRecycle,
  FaEnvelope,
  FaPhone
} from 'react-icons/fa';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const menuItems = [
  { id: 'messages', icon: <FaComment />, title: 'Messages', onClick: (navigate) => navigate('/messages'), badge: '3' },
  { id: 'settings', icon: <FaCog />, title: 'Settings', onClick: (navigate) => navigate('/settings') },
  { id: 'help', icon: <FaQuestionCircle />, title: 'Help & Support', onClick: (navigate) => navigate('/support') },
];

const actionButtons = [
  { id: 'recharge', icon: <FaWallet />, title: 'Recharge', onClick: (navigate) => navigate('/recharge') },
  { id: 'feedback', icon: <FaShare />, title: 'Give Feedback', onClick: (navigate) => navigate('/feedback') },
];

const stats = [
  { id: 'sessions', icon: <FaBolt />, value: '24', label: 'Charging Sessions', color: '#8DC63F' },   // Lemon Green
  { id: 'savings', icon: <FaLeaf />, value: '85kg', label: 'CO₂ Saved', color: '#0072BC' },        // Dark Blue
  { id: 'efficiency', icon: <FaRecycle />, value: '92%', label: 'Energy Efficiency', color: '#231F20' }, // Black
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { y: 20, opacity: 0, scale: 0.95 },
  visible: { y: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 12 } },
};

const Profile = ({ setIsAuthenticated }) => {
  const [user, setUser] = useState({
    id: '',
    email: '',
    full_name: '',
    phone_number: '',
    avatar_url: null,
    created_at: '',
    organization: {},
    wallet: { balance: 0, currency: 'ETB' }
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setIsAuthenticated(false);
        navigate('/auth/signin');
        return;
      }

      try {
        setLoading(true);
        const response = await api.get('/miniapp-get-profile');
        
        if (response.data.success) {
          const userData = response.data;
          setUser({
            id: userData.user?.id || '',
            email: userData.user?.email || '',
            full_name: userData.profile?.full_name || '',
            phone_number: userData.profile?.phone_number || '',
            avatar_url: userData.profile?.avatar_url || null,
            created_at: userData.profile?.created_at || userData.user?.created_at || '',
            organization: userData.organization || {},
            wallet: userData.wallet || { balance: 0, currency: 'ETB' }
          });
          setError('');
        } else {
          throw new Error('Failed to fetch user profile');
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        setError('Failed to load user profile. Please try logging in again.');
        
        // If unauthorized, redirect to login
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          localStorage.removeItem('wallet');
          setIsAuthenticated(false);
          navigate('/auth/signin');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate, setIsAuthenticated]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
          setUser(prev => ({ ...prev, avatar_url: reader.result }));
        };
        reader.readAsDataURL(file);

        // In a real implementation, you would upload the file to your server
        // and then update the profile with the new avatar URL
        // await api.post('/miniapp-update-driver-profile', { avatar_url: uploadedUrl });
      } catch (error) {
        console.error('Error updating avatar:', error);
        setError('Failed to update avatar. Please try again.');
      }
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('wallet');
    setIsAuthenticated(false);
    navigate('/auth/signin');
  };

  const formatBalance = () => {
    return `${user.wallet.balance?.toFixed(2) || '0.00'} ${user.wallet.currency || 'ETB'}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const HeaderBar = () => (
    <header
      className="w-full rounded-3xl mb-4 sm:mb-6 lg:mb-8 px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between shadow-md"
      style={{ backgroundColor: '#8DC63F' }} // Lemon Green header
    >
      <div className="flex flex-col">
        <span className="text-xs sm:text-sm font-medium text-white opacity-80">
          Home &gt; User Information
        </span>
        <h1 className="text-lg sm:text-2xl font-bold text-white">
          User Information
        </h1>
      </div>
      <div className="text-right text-xs sm:text-sm text-white">
        <p className="font-semibold">Welcome, {user.full_name || 'Customer'}</p>
        {user.organization?.name && <p className="opacity-80">{user.organization.name}</p>}
      </div>
    </header>
  );

  const HeaderCard = () => (
    <motion.div
      className="relative flex flex-col items-center p-4 sm:p-6 lg:p-8 rounded-3xl shadow-md border"
      style={{ borderColor: '#F4F4F4', backgroundColor: '#FFFFFF' }}
      variants={cardVariants}
    >
      {/* Member Badge */}
      <div
        className="absolute -top-2 right-4 sm:right-6 px-3 py-1 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-bold shadow-md"
        style={{ backgroundColor: '#8DC63F', color: '#FFFFFF' }}
      >
        Member Center
      </div>

      <label htmlFor="avatar-upload" className="cursor-pointer relative group flex-shrink-0">
        {user.avatar_url ? (
          <img
            src={user.avatar_url}
            alt="User Avatar"
            className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full object-cover border-4 transition-all duration-300 transform group-hover:scale-105 shadow-md"
            style={{ borderColor: '#8DC63F' }}
          />
        ) : (
          <div
            className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full flex items-center justify-center transition-all duration-300 transform group-hover:scale-105 shadow-md"
            style={{ backgroundColor: '#8DC63F' }}
          >
            <FaUserCircle className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 text-white" />
          </div>
        )}
        <input
          id="avatar-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarChange}
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-white text-xs sm:text-sm font-semibold">Edit</span>
        </div>
      </label>

      <div className="mt-4 sm:mt-6 text-center">
        <h2 className="text-xl sm:text-2xl font-bold" style={{ color: '#231F20' }}>
          {user.full_name || 'Customer'}
        </h2>
        <p className="text-xs sm:text-sm mt-1 font-medium" style={{ color: '#0072BC' }}>
          {user.organization?.name || 'EV Charging Customer'}
        </p>
        
        {/* Contact Information */}
        <div className="mt-3 space-y-1">
          {user.email && (
            <div className="flex items-center justify-center gap-2">
              <FaEnvelope className="text-xs" style={{ color: '#8DC63F' }} />
              <span className="text-xs" style={{ color: '#555555' }}>
                {user.email}
              </span>
            </div>
          )}
          {user.phone_number && (
            <div className="flex items-center justify-center gap-2">
              <FaPhone className="text-xs" style={{ color: '#8DC63F' }} />
              <span className="text-xs" style={{ color: '#555555' }}>
                {user.phone_number}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 mt-2">
          <FaLeaf className="text-xs" style={{ color: '#8DC63F' }} />
          {user.created_at && (
            <span className="text-xs" style={{ color: '#555555' }}>
              Joined {formatDate(user.created_at)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );

  const BalanceStatCard = ({ balance }) => (
    <motion.div
      className="relative p-4 sm:p-6 rounded-2xl overflow-hidden shadow-md flex items-center justify-between"
      variants={cardVariants}
      style={{ backgroundColor: '#0072BC' }}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center">
        <div className="p-2 sm:p-3 rounded-xl mr-3 sm:mr-4 flex-shrink-0 bg-white/20">
          <FaWallet size={18} className="text-white sm:text-lg" />
        </div>
        <div>
          <p className="text-xs sm:text-sm font-medium text-white/80">Current Balance</p>
          <p className="text-xl sm:text-2xl font-bold text-white mt-1">{balance}</p>
        </div>
      </div>
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-white text-xs sm:text-sm font-semibold transition-all duration-200 border border-white/60 bg-white/10"
        onClick={() => navigate('/recharge')}
      >
        Add Funds
      </motion.button>
    </motion.div>
  );

  const StatCard = ({ stat }) => (
    <motion.div
      className="relative p-3 sm:p-4 rounded-2xl shadow-sm transition-all duration-300"
      style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4' }}
      whileHover={{ y: -2, boxShadow: '0 8px 20px rgba(0,0,0,0.05)' }}
    >
      <div
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-2 sm:mb-3 mx-auto"
        style={{ backgroundColor: stat.color }}
      >
        <div className="text-white text-sm sm:text-lg">
          {stat.icon}
        </div>
      </div>
      <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-center" style={{ color: '#231F20' }}>
        {stat.value}
      </h3>
      <p className="text-xs sm:text-sm text-center mt-1 leading-tight" style={{ color: '#555555' }}>
        {stat.label}
      </p>
    </motion.div>
  );

  const MenuLink = ({ item }) => (
    <motion.button
      onClick={() => item.onClick(navigate)}
      className="relative w-full p-4 sm:p-5 rounded-2xl flex items-center justify-between transition-all duration-300 transform group text-left"
      style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}
      variants={cardVariants}
      whileHover={{ y: -2, boxShadow: '0 10px 24px rgba(0,0,0,0.06)' }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="relative z-10 flex items-center">
        <div
          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center mr-3 sm:mr-4 transition-colors duration-300"
          style={{ backgroundColor: '#8DC63F' }}
        >
          <span className="text-white text-sm sm:text-lg">{item.icon}</span>
        </div>
        <p className="text-base sm:text-lg font-semibold" style={{ color: '#231F20' }}>
          {item.title}
        </p>
      </div>
      <div className="relative z-10 flex items-center space-x-2 sm:space-x-3">
        {item.badge && (
          <span
            className="text-xs font-bold rounded-full px-2 py-1 min-w-[20px] sm:min-w-[24px] text-center"
            style={{ backgroundColor: '#8DC63F', color: '#FFFFFF', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
          >
            {item.badge}
          </span>
        )}
        <FaChevronRight className="text-xs sm:text-sm" style={{ color: '#0072BC' }} />
      </div>
    </motion.button>
  );

  const SignOutButton = () => (
    <motion.button
      onClick={handleSignOut}
      className="relative w-full px-4 py-3 sm:px-6 sm:py-4 lg:py-5 rounded-2xl text-base sm:text-lg font-semibold flex items-center justify-center space-x-2 sm:space-x-3 overflow-hidden"
      style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4', color: '#E53935', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}
      whileHover={{ scale: 1.02, boxShadow: '0 10px 24px rgba(0,0,0,0.06)' }}
      whileTap={{ scale: 0.98 }}
      variants={cardVariants}
    >
      <FaSignOutAlt className="text-lg sm:text-xl" />
      <span>Sign Out</span>
    </motion.button>
  );

  const ActionButton = ({ icon, title, onClick }) => (
    <motion.button
      onClick={onClick}
      className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl transition-all duration-200 transform group"
      style={{ backgroundColor: '#FFFFFF', border: '1px solid #F4F4F4', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}
      whileHover={{ y: -5, scale: 1.05, boxShadow: '0 10px 24px rgba(0,0,0,0.06)' }}
      whileTap={{ scale: 0.95 }}
    >
      <div
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-2 sm:mb-3 transition-all duration-300"
        style={{ backgroundColor: '#8DC63F' }}
      >
        <span className="text-white text-sm sm:text-lg">{icon}</span>
      </div>
      <span
        className="text-xs sm:text-sm font-semibold text-center leading-tight"
        style={{ color: '#231F20' }}
      >
        {title}
      </span>
    </motion.button>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFFFFF' }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen font-sans relative pb-20 sm:pb-8"
      style={{ backgroundColor: '#FFFFFF' }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 lg:px-8 relative z-10 max-w-screen-xl">
        <HeaderBar />

        <AnimatePresence>
          {error && (
            <motion.div
              className="p-3 sm:p-4 rounded-xl mb-4 sm:mb-6 max-w-2xl mx-auto shadow-sm border text-sm sm:text-base"
              style={{ backgroundColor: '#FFEBEE', borderColor: '#FFCDD2', color: '#C62828' }}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- Mobile & Tablet View (Default up to lg) --- */}
        <div className="block lg:hidden space-y-4 sm:space-y-6 max-w-2xl mx-auto">
          <HeaderCard />
          <BalanceStatCard balance={formatBalance()} />

          {/* Stats Grid */}
          <motion.div className="grid grid-cols-3 gap-2 sm:gap-3" variants={containerVariants}>
            {stats.map(stat => (
              <StatCard key={stat.id} stat={stat} />
            ))}
          </motion.div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {actionButtons.map(btn => (
              <ActionButton key={btn.id} icon={btn.icon} title={btn.title} onClick={() => btn.onClick(navigate)} />
            ))}
          </div>
          <div className="space-y-2 sm:space-y-3">
            {menuItems.map(item => (
              <MenuLink key={item.id} item={item} />
            ))}
          </div>
          <SignOutButton />
        </div>

        {/* --- Desktop Layout (lg+) --- */}
        <div className="hidden lg:grid grid-cols-3 gap-6 lg:gap-8 max-w-screen-xl mx-auto">
          <div className="col-span-1 flex flex-col space-y-6 lg:space-y-8">
            <HeaderCard />
            <BalanceStatCard balance={formatBalance()} />
            <motion.div className="grid grid-cols-1 gap-3 lg:gap-4" variants={containerVariants}>
              {stats.map(stat => (
                <StatCard key={stat.id} stat={stat} />
              ))}
            </motion.div>
          </div>
          <div className="col-span-2 flex flex-col space-y-6 lg:space-y-8">
            <div className="grid grid-cols-2 gap-4">
              {actionButtons.map(btn => (
                <ActionButton key={btn.id} icon={btn.icon} title={btn.title} onClick={() => btn.onClick(navigate)} />
              ))}
            </div>
            <div className="space-y-3 lg:space-y-4">
              {menuItems.map(item => (
                <MenuLink key={item.id} item={item} />
              ))}
            </div>
            <SignOutButton />
          </div>
        </div>
      </div>

      {/* Guideline: potential line at bottom of main menu page */}
      <div
        className="w-full h-[3px] mt-4"
        style={{ backgroundColor: '#8DC63F' }}
      />
    </motion.div>
  );
};

export default Profile;