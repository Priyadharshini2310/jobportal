import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowLeft } from 'lucide-react';

export default function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // const handleLogin = async (e) => {
  //   e.preventDefault();
  //   try {
  //     // Backend checks 'email' and 'password_hash'
  //     const res = await axios.post('http://localhost:3001/api/login', { email, password });
      
  //     if (res.data.success) {
  //       // Save full user object (including first_name) to storage
  //       localStorage.setItem('user', JSON.stringify(res.data.user));
  //       setUser(res.data.user); 
  //       navigate('/'); 
  //     }
  //   } catch (err) {
  //     setError('Invalid credentials. Try dev@coder.com / hashed_secret');
  //   }
  // };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:3001/api/login', { email, password });
      
      if (res.data.success) {
        const loggedUser = res.data.user;
        
        localStorage.setItem('user', JSON.stringify(loggedUser));
        setUser(loggedUser);
        
        // --- SMART REDIRECT BASED ON USER TYPE ---
        if (loggedUser.user_type === 'employer') {
          navigate('/employer-dashboard');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      setError('Invalid credentials.');
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <button onClick={() => navigate('/')} className="mb-6 text-gray-400 hover:text-gray-600 flex items-center">
          <ArrowLeft size={16} className="mr-2"/> Back to Jobs
        </button>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome Back</h2>
        <p className="text-gray-500 mb-6">Sign in to see jobs matching your skills.</p>
        
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
              <input 
                type="text" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                placeholder="dev@coder.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                placeholder="hashed_secret"
              />
            </div>
          </div>

          <button className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}