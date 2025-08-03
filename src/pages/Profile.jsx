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
  hover: { y: -5, boxShadow: '0 12px 25px rgba(0,0,0,0.1)' },
  tap: { scale: 0.98, boxShadow: '0 4px 10px rgba(0,0,0,0.05)' },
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
      className="relative flex flex-col items-center p-8 lg:p-12 bg-[#FFFFFF] bg-opacity-95 backdrop-filter backdrop-blur-lg rounded-3xl shadow-lg border border-[#2DD4BF]/20 text-center"
      variants={cardVariants}
    >
      <label htmlFor="avatar-upload" className="cursor-pointer relative group flex-shrink-0">
        {user.avatar ? (
          <img
            src={user.avatar}
            alt="User Avatar"
            className="w-32 h-32 rounded-full object-cover border-4 border-[#2DD4BF] transition-all duration-300 transform group-hover:scale-105"
          />
        ) : (
          <FaUserCircle className="w-32 h-32 text-[#2DD4BF] transition-all duration-300 transform group-hover:scale-105" />
        )}
        <input
          id="avatar-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarChange}
        />
        <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A] bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-[#FFFFFF] text-sm font-semibold">Edit</span>
        </div>
      </label>
      <div className="mt-6">
        <h2 className="text-3xl font-extrabold text-[#0F172A]">{`${user.firstName} ${user.lastName}`}</h2>
        <p className="text-[#64748B] text-sm mt-1">{user.role || 'User'}</p>
      </div>
    </motion.div>
  );

  const BalanceStatCard = ({ balance }) => (
    <motion.div
      className="relative p-6 rounded-2xl overflow-hidden shadow-lg border border-[#2DD4BF]/20 bg-gradient-to-br from-[#2DD4BF] to-[#34D399]"
      variants={cardVariants}
      whileHover="hover"
      whileTap="tap"
    >
      <div className="relative z-10 flex items-center">
        <div className="p-3 bg-[#0F172A] bg-opacity-10 rounded-xl mr-4 flex-shrink-0">
          <FaWallet size={20} className="text-[#FFFFFF]" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#FFFFFF] opacity-90">Current Balance</p>
          <p className="text-2xl font-extrabold text-[#FFFFFF] mt-1">{balance}</p>
        </div>
      </div>
    </motion.div>
  );

  const MenuLink = ({ item }) => (
    <motion.button
      onClick={() => item.onClick(navigate)}
      className="relative w-full bg-[#FFFFFF] bg-opacity-95 backdrop-filter backdrop-blur-lg p-5 rounded-2xl shadow-md flex items-center justify-between transition-all duration-300 transform border border-[#2DD4BF]/20 overflow-hidden"
      variants={cardVariants}
      whileHover="hover"
      whileTap="tap"
    >
      <div className="relative z-10 flex items-center">
        <span className="text-[#2DD4BF] text-xl mr-4">{item.icon}</span>
        <p className="text-lg font-semibold text-[#0F172A]">{item.title}</p>
      </div>
      <div className="relative z-10 flex items-center space-x-3">
        {item.badge && (
          <span className="bg-[#34D399] text-[#0F172A] text-xs font-bold rounded-full px-3 py-1 min-w-[30px] text-center">
            {item.badge}
          </span>
        )}
        <FaChevronRight className="text-[#64748B] text-sm" />
      </div>
      <motion.div
        className="absolute inset-0 bg-[#2DD4BF] opacity-0"
        variants={{ hover: { opacity: 0.1, y: -5 }, tap: { opacity: 0.15 } }}
      />
    </motion.button>
  );

  const SignOutButton = () => (
    <motion.button
      onClick={handleSignOut}
      className="relative w-full px-6 py-4 lg:py-5 bg-[#FFFFFF] bg-opacity-95 backdrop-filter backdrop-blur-lg text-[#0F172A] rounded-2xl text-xl font-bold shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-3 overflow-hidden"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      variants={cardVariants}
    >
      <FaSignOutAlt className="text-2xl text-[#2DD4BF]" />
      <span>Sign Out</span>
      <motion.div
        className="absolute inset-0 bg-[#2DD4BF] opacity-0"
        variants={{ hover: { opacity: 0.1, scale: 1.1 }, tap: { opacity: 0.2, scale: 1 } }}
      />
    </motion.button>
  );

  const ActionButton = ({ icon, title, onClick }) => (
    <motion.button
      onClick={onClick}
      className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#FFFFFF] bg-opacity-95 backdrop-filter backdrop-blur-lg shadow-md transition-all duration-200 transform border border-[#2DD4BF]/20"
      whileHover={{ y: -5, boxShadow: '0 8px 15px rgba(0,0,0,0.1)' }}
      whileTap={{ scale: 0.95 }}
    >
      <span className="text-2xl text-[#2DD4BF] mb-2">{icon}</span>
      <span className="text-sm font-semibold text-[#0F172A]">{title}</span>
    </motion.button>
  );

  return (
    <motion.div
      className="min-h-screen bg-[#F3F4F6] font-sans relative"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 relative z-10">
        <AnimatePresence>
          {error && (
            <motion.div
              className="bg-[#2DD4BF]/20 text-[#0F172A] p-4 rounded-xl mb-6 max-w-2xl mx-auto shadow-md"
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

        {/* --- Desktop Layout (lg+) --- */}
        <div className="hidden lg:grid grid-cols-3 gap-8 max-w-screen-xl mx-auto">
          <div className="col-span-1 flex flex-col space-y-8">
            <HeaderCard />
            <BalanceStatCard balance={user.balance} />
          </div>
          <div className="col-span-2 flex flex-col space-y-8">
            <div className="grid grid-cols-3 gap-4">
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