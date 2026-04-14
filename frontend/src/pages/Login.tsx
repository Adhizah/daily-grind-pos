import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Coffee, Lock, User as UserIcon, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login } = useAuth();
  const [toastMessage, setToastMessage] = useState(location.state?.message || '');

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(''), 3000);
      window.history.replaceState({}, document.title);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  useEffect(() => {
    if (user) {
      if (user.role === 'Admin' || user.role === 'Manager') {
        navigate('/admin');
      } else {
        navigate('/pos');
      }
    }
  }, [user, navigate]);

  const validateInput = () => {
    if (username.length < 3 || !/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username must be alphanumeric and at least 3 characters.');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return false;
    }
    return true;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!validateInput()) return;
    
    setLoading(true);

    try {
      const data = await api.login({ username, password });
      if (data.success) {
        login(data.user);
      } else {
        setError(data.message || 'Invalid username or password');
      }
    } catch (err: any) {
      setError(err.message || 'Network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4 font-sans">
      <div className="max-w-4xl w-full bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col md:flex-row">
        {/* Left Side - Hero/Illustration */}
        <div className="hidden md:flex md:w-1/2 bg-[#3A2211] p-12 flex-col justify-between relative overflow-hidden text-white">
          {/* Background Image */}
          <div 
            className="absolute inset-0 z-0 bg-cover bg-center opacity-50 mix-blend-overlay"
            style={{ backgroundImage: 'url(/images/coffee-latte.jpg)' }}
          />
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent to-[#2A160A] opacity-90" />
          
          <div className="relative z-10">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/30 shadow-xl">
              <Coffee size={28} className="text-white drop-shadow-md" />
            </div>
            <h1 className="text-5xl font-black mb-4 tracking-tight drop-shadow-lg text-white">Daily Grind POS</h1>
            <p className="text-white/80 text-lg leading-relaxed font-medium max-w-sm drop-shadow-md">
              Brewing efficiency in every cup. Manage your sales, inventory, and analytics seamlessly.
            </p>
          </div>
          
          <div className="relative z-10 bg-black/20 backdrop-blur-sm p-4 rounded-2xl border border-white/10 w-max">
            <p className="text-xs font-bold text-white/70 uppercase tracking-widest">System Status</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <p className="text-sm font-black text-white">All Systems Operational</p>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex-1 p-8 md:p-16">
          <div className="mb-10">
            <h2 className="text-3xl font-black text-[#553722] mb-2">Welcome Back!</h2>
            <p className="text-gray-400 font-medium">Please enter your details to sign in.</p>
          </div>

          {toastMessage && (
            <div className="mb-6 bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded-2xl flex items-center gap-3">
              <span className="text-sm font-bold">{toastMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl flex items-center gap-3 animate-shake">
                <AlertCircle size={20} className="flex-shrink-0" />
                <span className="text-sm font-bold">{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Username</label>
              <div className="relative group">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#6F4E37] transition-colors" size={20} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-4 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-medium text-gray-700"
                  placeholder="admin"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#6F4E37] transition-colors" size={20} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-12 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-medium text-gray-700"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#6F4E37] transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" className="w-5 h-5 rounded-lg border-2 border-gray-200 text-[#6F4E37] focus:ring-[#6F4E37] cursor-pointer" />
                <span className="text-sm font-bold text-gray-500 group-hover:text-gray-700 transition-colors">Remember me</span>
              </label>
              <button type="button" onClick={() => alert('Please contact your administrator to reset your password.')} className="text-sm font-bold text-[#6F4E37] hover:text-[#553722] transition-colors">Forgot Password?</button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6F4E37] text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-[#6F4E37]/20 hover:bg-[#553722] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-sm text-gray-400 font-medium">
              Don't have an account? <button onClick={() => alert('Please ask your manager to create an account for you.')} className="text-[#6F4E37] font-black hover:underline transition-all">Contact Admin</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
