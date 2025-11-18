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
  FaRecycle
} from 'react-icons/fa';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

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
  { id: 'sessions', icon: <FaBolt />, value: '24', label: 'Charging Sessions', color: 'from-lime-500 to-lime-500' },
  { id: 'savings', icon: <FaLeaf />, value: '85kg', label: 'CO₂ Saved', color: 'from-emerald-500 to-lime-500' },
  { id: 'efficiency', icon: <FaRecycle />, value: '92%', label: 'Energy Efficiency', color: 'from-lime-500 to-emerald-500' },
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

const hoverVariants = {
  hover: { y: -5, boxShadow: '0 12px 25px rgba(45, 212, 191, 0.1)' },
  tap: { scale: 0.98, boxShadow: '0 4px 10px rgba(45, 212, 191, 0.05)' },
};

const Profile = ({ setIsAuthenticated }) => {
  const [user, setUser] = useState({
    id: '',
    phoneNumber: '',
    firstName: '',
    lastName: '',
    role: '',
    createdAt: '',
    avatar: null,
    balance: '0.00 ETB',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!token || !storedUser) {
      setIsAuthenticated(false);
      navigate('/auth/signin');
      return;
    }

    try {
      const userData = JSON.parse(storedUser);
      setUser(prevUser => ({
        ...prevUser,
        ...userData,
      }));
      setError('');
    } catch (error) {
      console.error('Error parsing user data:', error);
      setError('Failed to load user data. Please try logging in again.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setIsAuthenticated(false);
      navigate('/auth/signin');
    }
  }, [navigate, setIsAuthenticated]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUser({ ...user, avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    navigate('/auth/signin');
  };

  const HeaderCard = () => (
    <motion.div
      className="relative flex flex-col items-center p-8 lg:p-10 bg-white rounded-3xl shadow-lg border border-lime-100 text-center"
      variants={cardVariants}
    >
      {/* Eco Badge */}
      <div className="absolute -top-3 right-6 bg-gradient-to-r from-lime-500 to-lime-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
        Eco Member
      </div>
      
      <label htmlFor="avatar-upload" className="cursor-pointer relative group flex-shrink-0">
        {user.avatar ? (
          <img
            src={user.avatar}
            alt="User Avatar"
            className="w-28 h-28 rounded-full object-cover border-4 border-lime-500 transition-all duration-300 transform group-hover:scale-105 shadow-lg"
          />
        ) : (
          <div className="w-28 h-28 rounded-full bg-gradient-to-r from-lime-500 to-lime-500 flex items-center justify-center transition-all duration-300 transform group-hover:scale-105 shadow-lg">
            <FaUserCircle className="w-24 h-24 text-white" />
          </div>
        )}
        <input
          id="avatar-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarChange}
        />
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-white text-sm font-semibold">Edit</span>
        </div>
      </label>
      
      <div className="mt-6">
        <h2 className="text-2xl font-bold text-slate-950">{`${user.firstName} ${user.lastName}`}</h2>
        <p className="text-lime-600 text-sm mt-1 font-medium">{user.role || 'Eco Charger'}</p>
        <div className="flex items-center justify-center gap-2 mt-2">
          <FaLeaf className="text-lime-500 text-xs" />
          <span className="text-slate-600 text-xs">Joined {new Date(user.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </motion.div>
  );

  const BalanceStatCard = ({ balance }) => (
    <motion.div
      className="relative p-6 rounded-2xl overflow-hidden shadow-lg border border-lime-200 bg-gradient-to-br from-lime-500 to-lime-500"
      variants={cardVariants}
      whileHover="hover"
      whileTap="tap"
    >
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center">
          <div className="p-3 bg-white/20 rounded-xl mr-4 flex-shrink-0">
            <FaWallet size={20} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-white opacity-90">Current Balance</p>
            <p className="text-2xl font-bold text-white mt-1">{balance}</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-white text-sm font-semibold transition-all duration-200 backdrop-blur-sm"
        >
          Add Funds
        </motion.button>
      </div>
    </motion.div>
  );

  const StatCard = ({ stat }) => (
    <motion.div
      className="relative p-4 rounded-2xl bg-white border border-lime-100 shadow-sm hover:shadow-md transition-all duration-300"
      whileHover={{ y: -2 }}
    >
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center mb-3 mx-auto`}>
        <div className="text-white text-lg">
          {stat.icon}
        </div>
      </div>
      <h3 className="text-2xl font-bold text-slate-950 text-center">{stat.value}</h3>
      <p className="text-slate-600 text-sm text-center mt-1">{stat.label}</p>
    </motion.div>
  );

  const MenuLink = ({ item }) => (
    <motion.button
      onClick={() => item.onClick(navigate)}
      className="relative w-full bg-white p-5 rounded-2xl shadow-sm hover:shadow-md flex items-center justify-between transition-all duration-300 transform border border-lime-100 overflow-hidden group"
      variants={cardVariants}
      whileHover="hover"
      whileTap="tap"
    >
      <div className="relative z-10 flex items-center">
        <div className="w-10 h-10 rounded-lg bg-lime-50 flex items-center justify-center mr-4 group-hover:bg-lime-100 transition-colors duration-300">
          <span className="text-lime-600 text-lg">{item.icon}</span>
        </div>
        <p className="text-lg font-semibold text-slate-950">{item.title}</p>
      </div>
      <div className="relative z-10 flex items-center space-x-3">
        {item.badge && (
          <span className="bg-gradient-to-r from-lime-500 to-lime-500 text-white text-xs font-bold rounded-full px-2 py-1 min-w-[24px] text-center shadow-sm">
            {item.badge}
          </span>
        )}
        <FaChevronRight className="text-lime-400 text-sm group-hover:text-lime-600 transition-colors duration-300" />
      </div>
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-lime-500 to-lime-500 opacity-0 group-hover:opacity-5"
        transition={{ duration: 0.3 }}
      />
    </motion.button>
  );

  const SignOutButton = () => (
    <motion.button
      onClick={handleSignOut}
      className="relative w-full px-6 py-4 lg:py-5 bg-white text-slate-950 rounded-2xl text-lg font-semibold shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center space-x-3 overflow-hidden border border-red-200 group"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      variants={cardVariants}
    >
      <FaSignOutAlt className="text-xl text-red-500 group-hover:text-red-600 transition-colors duration-300" />
      <span className="text-red-500 group-hover:text-red-600 transition-colors duration-300">Sign Out</span>
      <motion.div
        className="absolute inset-0 bg-red-50 opacity-0 group-hover:opacity-100"
        transition={{ duration: 0.3 }}
      />
    </motion.button>
  );

  const ActionButton = ({ icon, title, onClick }) => (
    <motion.button
      onClick={onClick}
      className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white shadow-sm hover:shadow-md transition-all duration-200 transform border border-lime-100 group"
      whileHover={{ y: -5, scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-lime-500 to-lime-500 flex items-center justify-center mb-3 group-hover:from-lime-600 group-hover:to-lime-600 transition-all duration-300">
        <span className="text-white text-lg">{icon}</span>
      </div>
      <span className="text-sm font-semibold text-slate-950 group-hover:text-lime-700 transition-colors duration-300">{title}</span>
    </motion.button>
  );

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-br from-lime-50 via-white to-lime-50 font-sans relative"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 relative z-10">
        <AnimatePresence>
          {error && (
            <motion.div
              className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 max-w-2xl mx-auto shadow-sm border border-red-200"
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
        <div className="block lg:hidden space-y-6 max-w-2xl mx-auto">
          <HeaderCard />
          <BalanceStatCard balance={user.balance} />
          
          {/* Stats Grid */}
          <motion.div className="grid grid-cols-3 gap-3" variants={containerVariants}>
            {stats.map(stat => (
              <StatCard key={stat.id} stat={stat} />
            ))}
          </motion.div>
          
          <div className="grid grid-cols-2 gap-4">
            {actionButtons.map(btn => (
              <ActionButton key={btn.id} icon={btn.icon} title={btn.title} onClick={() => btn.onClick(navigate)} />
            ))}
          </div>
          <div className="space-y-3">
            {menuItems.map(item => (
              <MenuLink key={item.id} item={item} />
            ))}
          </div>
          <SignOutButton />
        </div>

        {/* --- Desktop Layout (lg+) --- */}
        <div className="hidden lg:grid grid-cols-3 gap-8 max-w-screen-xl mx-auto">
          <div className="col-span-1 flex flex-col space-y-8">
            <HeaderCard />
            <BalanceStatCard balance={user.balance} />
            <motion.div className="grid grid-cols-1 gap-4" variants={containerVariants}>
              {stats.map(stat => (
                <StatCard key={stat.id} stat={stat} />
              ))}
            </motion.div>
          </div>
          <div className="col-span-2 flex flex-col space-y-8">
            <div className="grid grid-cols-2 gap-4">
              {actionButtons.map(btn => (
                <ActionButton key={btn.id} icon={btn.icon} title={btn.title} onClick={() => btn.onClick(navigate)} />
              ))}
            </div>
            <div className="space-y-4">
              {menuItems.map(item => (
                <MenuLink key={item.id} item={item} />
              ))}
            </div>
            <SignOutButton />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;