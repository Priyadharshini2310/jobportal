// import React, { useState } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';
// import { Lock, Mail, ArrowLeft } from 'lucide-react';

// export default function Login({ setUser }) {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const navigate = useNavigate();

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await axios.post('http://localhost:3001/api/login', { email, password });
      
//       if (res.data.success) {
//         const loggedUser = res.data.user;
        
//         localStorage.setItem('user', JSON.stringify(loggedUser));
//         setUser(loggedUser);
        
//         // --- SMART REDIRECT BASED ON USER TYPE ---
//         if (loggedUser.user_type === 'admin') {
//         navigate('/admin'); // <--- Redirect Admin
//     } else if (loggedUser.user_type === 'employer') {
//         navigate('/employer-dashboard');
//     } else {
//         navigate('/');
//     }
//       }
//     } catch (err) {
//       setError('Invalid credentials.');
//     }
//   };
//   return (
//     <div className="flex items-center justify-center min-h-screen p-4 bg-gray-50">
//       <div className="w-full max-w-md p-8 bg-white shadow-lg rounded-xl">
//         <button onClick={() => navigate('/')} className="flex items-center mb-6 text-gray-400 hover:text-gray-600">
//           <ArrowLeft size={16} className="mr-2"/> Back to Jobs
//         </button>
        
//         <h2 className="mb-1 text-2xl font-bold text-gray-900">Welcome Back</h2>
//         <p className="mb-6 text-gray-500">Sign in to see jobs matching your skills.</p>
        
//         {error && <div className="p-3 mb-4 text-sm font-medium text-red-600 rounded-lg bg-red-50">{error}</div>}

//         <form onSubmit={handleLogin} className="space-y-4">
//           <div>
//             <label className="block mb-1 text-sm font-medium text-gray-700">Email Address</label>
//             <div className="relative">
//               <Mail className="absolute text-gray-400 left-3 top-3" size={18} />
//               <input 
//                 type="text" 
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className="w-full py-2 pl-10 pr-4 transition border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
//                 placeholder="dev@coder.com"
//               />
//             </div>
//           </div>

//           <div>
//             <label className="block mb-1 text-sm font-medium text-gray-700">Password</label>
//             <div className="relative">
//               <Lock className="absolute text-gray-400 left-3 top-3" size={18} />
//               <input 
//                 type="password" 
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="w-full py-2 pl-10 pr-4 transition border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
//                 placeholder="hashed_secret"
//               />
//             </div>
//           </div>

//           <button className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
//             Sign In
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); // 🌟 NEW: Loading state
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); // Start spinning!
    
    try {
      const res = await axios.post('http://localhost:3001/api/login', { email, password });
      
if (res.data.success) {
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    toast.success('Successfully logged in!');
    
    // 🌟 Check their role from the database and route them correctly!
    if (res.data.user.user_type === 'admin') {
        navigate('/admin');
    } else if (res.data.user.user_type === 'employer') {
        navigate('/employer-dashboard');
    } else {
        navigate('/'); // Or navigate('/profile') for job seekers
    }
}
    } catch (err) {
      toast.error('Invalid email or password.');
    } finally {
      setLoading(false); // Stop spinning whether it succeeded or failed
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen font-sans bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white border border-gray-100 shadow-xl rounded-2xl">
        
        {/* 🌟 NEW: Brand Logo and Header */}
        <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 mb-4 text-2xl font-bold text-white rounded-lg shadow-md bg-brand-primary">
                ts
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900">Welcome back</h2>
            <p className="mt-2 text-sm text-gray-500">Sign in to access your professional network.</p>
        </div>

        {/* Toast notifications handle errors gracefully */}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-gray-700">Email</label>
            <div className="relative">
              <Mail className="absolute text-gray-400 left-3.5 top-3" size={18} />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-semibold text-gray-700">Password</label>
            <div className="relative">
              <Lock className="absolute text-gray-400 left-3.5 top-3" size={18} />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* 🌟 NEW: Remember me & Forgot Password */}
          <div className="flex items-center justify-between mt-2">
              <label className="flex items-center cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 border-gray-300 rounded text-brand-primary focus:ring-brand-primary" />
                  <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <span className="text-sm font-semibold cursor-pointer text-brand-primary hover:underline">Forgot password?</span>
          </div>

          {/* 🌟 NEW: Pill Button with Loading State */}
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center justify-center w-full gap-2 py-3 mt-2 font-bold text-white transition-all rounded-full shadow-md bg-brand-primary hover:bg-brand-hover hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : 'Sign In'}
          </button>
        </form>

        {/* 🌟 NEW: Link to the OTP Signup page */}
        <div className="pt-6 mt-8 text-sm text-center text-gray-600 border-t border-gray-100">
            New to TalentSolutions?{' '}
            <Link to="/signup" className="font-bold text-brand-primary hover:underline">
                Join now
            </Link>
        </div>
        
        {/* Subtle Back Button */}
        <div className="mt-4 text-center">
           <button onClick={() => navigate('/')} className="inline-flex items-center text-xs font-medium text-gray-400 transition-colors hover:text-gray-600">
             <ArrowLeft size={12} className="mr-1"/> Return to Home
           </button>
        </div>

      </div>
    </div>
  );
}