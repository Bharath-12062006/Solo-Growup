import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export default function Auth({ setToken }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const url = isLogin ? 'http://localhost:5000/auth/login' : 'http://localhost:5000/auth/register';
    
    try {
      const { data } = await axios.post(url, formData);
      localStorage.setItem('token', data.token);
      if (setToken) setToken(data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'System Error. Connection failed.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel w-full max-w-md p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neonBlue to-neonPurple"></div>
        
        <div className="text-center mb-8">
          <h1 className="font-orbitron font-bold text-3xl text-white tracking-widest mb-2 shadow-neonBlue drop-shadow-[0_0_10px_rgba(0,243,255,0.8)]">
            SYSTEM
          </h1>
          <p className="text-gray-400 text-sm italic">
            You have {isLogin ? 'returned' : 'awakened'}.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <label className="block text-xs text-neonBlue font-orbitron mb-1 tracking-wider">HUNTER NAME</label>
                <input 
                  type="text" 
                  autoFocus
                  required={!isLogin}
                  className="w-full bg-black/50 border border-white/20 p-3 rounded text-white focus:border-neonBlue focus:outline-none transition-colors"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-xs text-neonBlue font-orbitron mb-1 tracking-wider">EMAIL</label>
            <input 
              type="email" 
              required
              className="w-full bg-black/50 border border-white/20 p-3 rounded text-white focus:border-neonBlue focus:outline-none transition-colors"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-xs text-neonBlue font-orbitron mb-1 tracking-wider">PASSWORD</label>
            <input 
              type="password" 
              required
              className="w-full bg-black/50 border border-white/20 p-3 rounded text-white focus:border-neonPurple focus:outline-none transition-colors"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
            />
          </div>

          {error && <div className="text-red-400 text-sm font-semibold text-center">{error}</div>}

          <button 
            type="submit" 
            className="w-full py-4 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-neonBlue hover:shadow-neon transition-all duration-300 font-orbitron tracking-[0.2em] relative overflow-hidden group rounded-sm"
          >
            <span className="relative z-10">{isLogin ? 'ARISE' : 'AWAKEN'}</span>
            <div className="absolute inset-0 bg-gradient-to-r from-neonBlue/20 to-neonPurple/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-gray-400 hover:text-white text-sm transition-colors"
          >
            {isLogin ? "[ Request Awakening ]" : "[ Return to Log ]"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
