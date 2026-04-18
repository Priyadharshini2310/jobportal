// // import React, { useState } from 'react';
// // import axios from 'axios';
// // import { useNavigate, Link } from 'react-router-dom';
// // import { Mail, Lock, User, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';

// // export default function Signup({ setUser }) {
// //   const navigate = useNavigate();
// //   const [step, setStep] = useState(1);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState('');
  
// //   const [formData, setFormData] = useState({
// //       firstName: '', lastName: '', email: '', password: '', otp: ''
// //   });

// //   const handleSendOtp = async (e) => {
// //       e.preventDefault();
// //       setLoading(true); setError('');
// //       try {
// //           const res = await axios.post('http://localhost:3001/api/auth/send-otp', {
// //               email: formData.email,
// //               firstName: formData.firstName
// //           });
// //           if (res.data.success) setStep(2);
// //       } catch (err) {
// //           setError(err.response?.data?.message || 'Failed to send OTP');
// //       } finally {
// //           setLoading(false);
// //       }
// //   };

// //   const handleVerifyOtp = async (e) => {
// //       e.preventDefault();
// //       setLoading(true); setError('');
// //       try {
// //           const res = await axios.post('http://localhost:3001/api/auth/verify-otp', formData);
// //           if (res.data.success) {
// //               localStorage.setItem('user', JSON.stringify(res.data.user));
// //               setUser(res.data.user);
// //               navigate('/profile'); // Redirect to profile to fill out resume!
// //           }
// //       } catch (err) {
// //           setError(err.response?.data?.message || 'Invalid OTP');
// //       } finally {
// //           setLoading(false);
// //       }
// //   };

// //   return (
// //     <div className="flex items-center justify-center min-h-screen font-sans bg-gray-50">
// //       <div className="w-full max-w-md p-8 bg-white border border-gray-100 shadow-xl rounded-2xl">
        
// //         {/* 🌟 Brand Logo and Header */}
// //         <div className="mb-8 text-center">
// //             <div className="inline-flex items-center justify-center w-12 h-12 mb-4 text-2xl font-bold text-white rounded-lg shadow-md bg-brand-primary">
// //                 ts
// //             </div>
// //             <h2 className="text-2xl font-extrabold text-gray-900">
// //                 {step === 1 ? 'Join TalentSolutions' : 'Verify your email'}
// //             </h2>
// //             <p className="mt-2 text-sm text-gray-500">
// //                 {step === 1 ? 'Create your account to get started.' : `We sent a 6-digit code to ${formData.email}`}
// //             </p>
// //         </div>

// //         {/* 🌟 Polished Error Alert */}
// //         {error && (
// //             <div className="p-3 mb-6 text-sm font-medium text-center text-red-600 border border-red-100 rounded-lg bg-red-50">
// //                 {error}
// //             </div>
// //         )}

// //         {step === 1 ? (
// //             <form onSubmit={handleSendOtp} className="space-y-4">
// //                 <div className="grid grid-cols-2 gap-4">
// //                     <div>
// //                         <label className="block mb-1.5 text-sm font-semibold text-gray-700">First Name</label>
// //                         <div className="relative">
// //                             <User className="absolute left-3.5 top-3 text-gray-400" size={18} />
// //                             <input 
// //                                 required type="text" 
// //                                 className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
// //                                 value={formData.firstName} onChange={e=>setFormData({...formData, firstName: e.target.value})} 
// //                                 placeholder="Alex"
// //                             />
// //                         </div>
// //                     </div>
// //                     <div>
// //                         <label className="block mb-1.5 text-sm font-semibold text-gray-700">Last Name</label>
// //                         <input 
// //                             required type="text" 
// //                             className="w-full py-2.5 px-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
// //                             value={formData.lastName} onChange={e=>setFormData({...formData, lastName: e.target.value})} 
// //                             placeholder="Coder"
// //                         />
// //                     </div>
// //                 </div>
// //                 <div>
// //                     <label className="block mb-1.5 text-sm font-semibold text-gray-700">Email</label>
// //                     <div className="relative">
// //                         <Mail className="absolute left-3.5 top-3 text-gray-400" size={18} />
// //                         <input 
// //                             required type="email" 
// //                             className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
// //                             value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} 
// //                             placeholder="you@example.com"
// //                         />
// //                     </div>
// //                 </div>
// //                 <div>
// //                     <label className="block mb-1.5 text-sm font-semibold text-gray-700">Password</label>
// //                     <div className="relative">
// //                         <Lock className="absolute left-3.5 top-3 text-gray-400" size={18} />
// //                         <input 
// //                             required type="password" minLength="6" 
// //                             className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
// //                             value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} 
// //                             placeholder="••••••••"
// //                         />
// //                     </div>
// //                 </div>
                
// //                 {/* 🌟 Upgraded Pill Button with Loading State */}
// //                 <button 
// //                     type="submit" 
// //                     disabled={loading} 
// //                     className="flex items-center justify-center w-full gap-2 py-3 mt-6 font-bold text-white transition-all rounded-full shadow-md bg-brand-primary hover:bg-brand-hover disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-lg"
// //                 >
// //                     {loading ? <><Loader2 size={18} className="animate-spin" /> Sending Code...</> : 'Agree & Join'}
// //                 </button>
// //             </form>
// //         ) : (
// //             <form onSubmit={handleVerifyOtp} className="space-y-5">
// //                 <div>
// //                     <label className="block mb-2 text-sm font-semibold text-center text-gray-700">Enter 6-Digit OTP</label>
// //                     <input 
// //                         required type="text" maxLength="6" 
// //                         className="w-full p-4 text-center text-3xl tracking-[0.5em] font-black text-gray-800 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all" 
// //                         value={formData.otp} onChange={e=>setFormData({...formData, otp: e.target.value.replace(/\D/g, '')})} // Forces numbers only
// //                         placeholder="••••••"
// //                     />
// //                 </div>
                
// //                 <button 
// //                     type="submit" 
// //                     disabled={loading} 
// //                     className="flex items-center justify-center w-full gap-2 py-3 mt-4 font-bold text-white transition-all bg-green-600 rounded-full shadow-md hover:bg-green-700 disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-lg"
// //                 >
// //                     {loading ? <><Loader2 size={18} className="animate-spin" /> Verifying...</> : <><CheckCircle size={18}/> Verify & Create Account</>}
// //                 </button>
                
// //                 <button 
// //                     type="button" 
// //                     onClick={() => setStep(1)} 
// //                     className="w-full py-2 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-800"
// //                 >
// //                     Wrong email? Go back
// //                 </button>
// //             </form>
// //         )}

// //         <div className="pt-6 mt-8 text-sm text-center text-gray-600 border-t border-gray-100">
// //             Already on TalentSolutions? <Link to="/login" className="font-bold text-brand-primary hover:underline">Sign in</Link>
// //         </div>

// //         {/* 🌟 Subtle Back Button */}
// //         <div className="mt-4 text-center">
// //            <button onClick={() => navigate('/')} className="inline-flex items-center text-xs font-medium text-gray-400 transition-colors hover:text-gray-600">
// //              <ArrowLeft size={12} className="mr-1"/> Return to Home
// //            </button>
// //         </div>

// //       </div>
// //     </div>
// //   );
// // }
// import React, { useState } from 'react';
// import axios from 'axios';
// import { useNavigate, Link } from 'react-router-dom';
// import { 
//   Mail, Lock, User, CheckCircle, Loader2, 
//   ArrowLeft, Briefcase, UserCircle, Building2 
// } from 'lucide-react';

// export default function Signup({ setUser }) {
//   const navigate = useNavigate();
//   // 🌟 Step 0: Role Selection | Step 1: Details | Step 2: OTP
//   const [step, setStep] = useState(0); 
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
  
//   const [formData, setFormData] = useState({
//       firstName: '', 
//       lastName: '', 
//       email: '', 
//       password: '', 
//       otp: '',
//       userType: '', // 'seeker' or 'employer'
//       companyName: '' // Only used if employer
//   });

//   const handleSendOtp = async (e) => {
//       e.preventDefault();
//       setLoading(true); setError('');
//       try {
//           const res = await axios.post('http://localhost:3001/api/auth/send-otp', {
//               email: formData.email,
//               firstName: formData.firstName,
//               userType: formData.userType,
//               companyName: formData.companyName
//           });
//           if (res.data.success) setStep(2);
//       } catch (err) {
//           setError(err.response?.data?.message || 'Failed to send OTP');
//       } finally {
//           setLoading(false);
//       }
//   };

//   const handleVerifyOtp = async (e) => {
//       e.preventDefault();
//       setLoading(true); setError('');
//       try {
//           const res = await axios.post('http://localhost:3001/api/auth/verify-otp', formData);
//           if (res.data.success) {
//               localStorage.setItem('user', JSON.stringify(res.data.user));
//               setUser(res.data.user);
              
//               // 🌟 DYNAMIC ROUTING: Send them to different places based on their role!
//               if (formData.userType === 'employer') {
//                   navigate('/employer-dashboard');
//               } else {
//                   navigate('/profile'); // Seekers go to fill out their resume
//               }
//           }
//       } catch (err) {
//           setError(err.response?.data?.message || 'Invalid OTP');
//       } finally {
//           setLoading(false);
//       }
//   };

//   return (
//     <div className="flex items-center justify-center min-h-screen font-sans bg-gray-50">
//       <div className="w-full max-w-md p-8 bg-white border border-gray-100 shadow-xl rounded-2xl">
        
//         {/* Brand Header */}
//         <div className="mb-8 text-center">
//             <div className="inline-flex items-center justify-center w-12 h-12 mb-4 text-2xl font-bold text-white rounded-lg shadow-md bg-brand-primary">
//                 ts
//             </div>
//             <h2 className="text-2xl font-extrabold text-gray-900">
//                 {step === 0 && 'Welcome to TalentSolutions'}
//                 {step === 1 && (formData.userType === 'employer' ? 'Create Employer Account' : 'Create Candidate Account')}
//                 {step === 2 && 'Verify your email'}
//             </h2>
//             <p className="mt-2 text-sm text-gray-500">
//                 {step === 0 && 'How do you want to use the platform?'}
//                 {step === 1 && 'Let’s get your basic details setup.'}
//                 {step === 2 && `We sent a 6-digit code to ${formData.email}`}
//             </p>
//         </div>

//         {error && (
//             <div className="p-3 mb-6 text-sm font-medium text-center text-red-600 border border-red-100 rounded-lg bg-red-50">
//                 {error}
//             </div>
//         )}

//         {/* 🌟 STEP 0: ROLE SELECTION */}
//         {step === 0 && (
//             <div className="space-y-4">
//                 <button 
//                     onClick={() => { setFormData({...formData, userType: 'seeker'}); setStep(1); }}
//                     className="flex items-center w-full gap-4 p-5 text-left transition-all border-2 border-gray-200 rounded-xl hover:border-brand-primary hover:bg-blue-50 group"
//                 >
//                     <div className="p-3 text-gray-500 transition-colors bg-gray-100 rounded-full group-hover:bg-brand-primary group-hover:text-white">
//                         <UserCircle size={24} />
//                     </div>
//                     <div>
//                         <h3 className="font-bold text-gray-900">I'm looking for a job</h3>
//                         <p className="text-xs text-gray-500 mt-0.5">Find roles and apply with one click.</p>
//                     </div>
//                 </button>

//                 <button 
//                     onClick={() => { setFormData({...formData, userType: 'employer'}); setStep(1); }}
//                     className="flex items-center w-full gap-4 p-5 text-left transition-all border-2 border-gray-200 rounded-xl hover:border-brand-primary hover:bg-blue-50 group"
//                 >
//                     <div className="p-3 text-gray-500 transition-colors bg-gray-100 rounded-full group-hover:bg-brand-primary group-hover:text-white">
//                         <Briefcase size={24} />
//                     </div>
//                     <div>
//                         <h3 className="font-bold text-gray-900">I'm hiring talent</h3>
//                         <p className="text-xs text-gray-500 mt-0.5">Post jobs and manage your candidate pipeline.</p>
//                     </div>
//                 </button>
//             </div>
//         )}

//         {/* 🌟 STEP 1: FORM DETAILS */}
//         {step === 1 && (
//             <form onSubmit={handleSendOtp} className="space-y-4">
//                 <div className="grid grid-cols-2 gap-4">
//                     <div>
//                         <label className="block mb-1.5 text-sm font-semibold text-gray-700">First Name</label>
//                         <div className="relative">
//                             <User className="absolute left-3.5 top-3 text-gray-400" size={18} />
//                             <input 
//                                 required type="text" 
//                                 className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
//                                 value={formData.firstName} onChange={e=>setFormData({...formData, firstName: e.target.value})} 
//                                 placeholder="Alex"
//                             />
//                         </div>
//                     </div>
//                     <div>
//                         <label className="block mb-1.5 text-sm font-semibold text-gray-700">Last Name</label>
//                         <input 
//                             required type="text" 
//                             className="w-full py-2.5 px-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
//                             value={formData.lastName} onChange={e=>setFormData({...formData, lastName: e.target.value})} 
//                             placeholder="Coder"
//                         />
//                     </div>
//                 </div>

//                 {/* 🌟 CONDITIONAL FIELD: Only show Company Name if they are an Employer */}
//                 {formData.userType === 'employer' && (
//                     <div>
//                         <label className="block mb-1.5 text-sm font-semibold text-gray-700">Company Name</label>
//                         <div className="relative">
//                             <Building2 className="absolute left-3.5 top-3 text-gray-400" size={18} />
//                             <input 
//                                 required type="text" 
//                                 className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
//                                 value={formData.companyName} onChange={e=>setFormData({...formData, companyName: e.target.value})} 
//                                 placeholder="TechCorp Inc."
//                             />
//                         </div>
//                     </div>
//                 )}

//                 <div>
//                     <label className="block mb-1.5 text-sm font-semibold text-gray-700">Work Email</label>
//                     <div className="relative">
//                         <Mail className="absolute left-3.5 top-3 text-gray-400" size={18} />
//                         <input 
//                             required type="email" 
//                             className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
//                             value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} 
//                             placeholder="you@example.com"
//                         />
//                     </div>
//                 </div>
//                 <div>
//                     <label className="block mb-1.5 text-sm font-semibold text-gray-700">Password</label>
//                     <div className="relative">
//                         <Lock className="absolute left-3.5 top-3 text-gray-400" size={18} />
//                         <input 
//                             required type="password" minLength="6" 
//                             className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
//                             value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} 
//                             placeholder="••••••••"
//                         />
//                     </div>
//                 </div>
                
//                 <button 
//                     type="submit" 
//                     disabled={loading} 
//                     className="flex items-center justify-center w-full gap-2 py-3 mt-6 font-bold text-white transition-all rounded-full shadow-md bg-brand-primary hover:bg-brand-hover disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-lg"
//                 >
//                     {loading ? <><Loader2 size={18} className="animate-spin" /> Sending Code...</> : 'Agree & Join'}
//                 </button>
                
//                 <button 
//                     type="button" 
//                     onClick={() => setStep(0)} 
//                     className="w-full py-2 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-800"
//                 >
//                     Go back
//                 </button>
//             </form>
//         )}

//         {/* 🌟 STEP 2: OTP VERIFICATION */}
//         {step === 2 && (
//             <form onSubmit={handleVerifyOtp} className="space-y-5">
//                 <div>
//                     <label className="block mb-2 text-sm font-semibold text-center text-gray-700">Enter 6-Digit OTP</label>
//                     <input 
//                         required type="text" maxLength="6" 
//                         className="w-full p-4 text-center text-3xl tracking-[0.5em] font-black text-gray-800 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all" 
//                         value={formData.otp} onChange={e=>setFormData({...formData, otp: e.target.value.replace(/\D/g, '')})} 
//                         placeholder="••••••"
//                     />
//                 </div>
                
//                 <button 
//                     type="submit" 
//                     disabled={loading} 
//                     className="flex items-center justify-center w-full gap-2 py-3 mt-4 font-bold text-white transition-all bg-green-600 rounded-full shadow-md hover:bg-green-700 disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-lg"
//                 >
//                     {loading ? <><Loader2 size={18} className="animate-spin" /> Verifying...</> : <><CheckCircle size={18}/> Verify & Create Account</>}
//                 </button>
                
//                 <button 
//                     type="button" 
//                     onClick={() => setStep(1)} 
//                     className="w-full py-2 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-800"
//                 >
//                     Wrong email? Go back
//                 </button>
//             </form>
//         )}

//         <div className="pt-6 mt-8 text-sm text-center text-gray-600 border-t border-gray-100">
//             Already on TalentSolutions? <Link to="/login" className="font-bold text-brand-primary hover:underline">Sign in</Link>
//         </div>

//         <div className="mt-4 text-center">
//            <button onClick={() => navigate('/')} className="inline-flex items-center text-xs font-medium text-gray-400 transition-colors hover:text-gray-600">
//              <ArrowLeft size={12} className="mr-1"/> Return to Home
//            </button>
//         </div>

//       </div>
//     </div>
//   );
// }
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Mail, Lock, User, CheckCircle, Loader2, 
  ArrowLeft, Briefcase, UserCircle, Building2 
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Signup({ setUser }) {
  const navigate = useNavigate();
  // 🌟 Step 0: Role Selection | Step 1: Details | Step 2: OTP
  const [step, setStep] = useState(0); 
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
      firstName: '', 
      lastName: '', 
      email: '', 
      password: '', 
      otp: '',
      userType: '', // 'seeker' or 'employer'
      companyName: '' // Only used if employer
  });

  const handleSendOtp = async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
          const res = await axios.post('http://localhost:3001/api/auth/send-otp', {
              email: formData.email,
              firstName: formData.firstName,
              userType: formData.userType,
              companyName: formData.companyName
          });
          if (res.data.success) {
              setStep(2);
              toast.success('OTP sent successfully!');
          }
      } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to send OTP');
      } finally {
          setLoading(false);
      }
  };

  const handleVerifyOtp = async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
          const res = await axios.post('http://localhost:3001/api/auth/verify-otp', formData);
          if (res.data.success) {
              localStorage.setItem('user', JSON.stringify(res.data.user));
              setUser(res.data.user);
              toast.success('Account created successfully!');
              
              // 🌟 DYNAMIC ROUTING: Send them to different places based on their role!
              if (formData.userType === 'employer') {
                  navigate('/employer-dashboard');
              } else {
                  navigate('/profile'); // Seekers go to fill out their resume
              }
          }
      } catch (err) {
          toast.error(err.response?.data?.message || 'Invalid OTP');
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="flex items-center justify-center min-h-screen font-sans bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white border border-gray-100 shadow-xl rounded-2xl">
        
        {/* Brand Header */}
        <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 mb-4 text-2xl font-bold text-white rounded-lg shadow-md bg-brand-primary">
                ts
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900">
                {step === 0 && 'Welcome to TalentSolutions'}
                {step === 1 && (formData.userType === 'employer' ? 'Create Employer Account' : 'Create Candidate Account')}
                {step === 2 && 'Verify your email'}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
                {step === 0 && 'How do you want to use the platform?'}
                {step === 1 && 'Let’s get your basic details setup.'}
                {step === 2 && `We sent a 6-digit code to ${formData.email}`}
            </p>
        </div>

        {/* Toast handles errors */}

        {/* 🌟 STEP 0: ROLE SELECTION */}
        {step === 0 && (
            <div className="space-y-4">
                <button 
                    onClick={() => { setFormData({...formData, userType: 'seeker'}); setStep(1); }}
                    className="flex items-center w-full gap-4 p-5 text-left transition-all border-2 border-gray-200 rounded-xl hover:border-brand-primary hover:bg-blue-50 group"
                >
                    <div className="p-3 text-gray-500 transition-colors bg-gray-100 rounded-full group-hover:bg-brand-primary group-hover:text-white">
                        <UserCircle size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900">I'm looking for a job</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Find roles and apply with one click.</p>
                    </div>
                </button>

                <button 
                    onClick={() => { setFormData({...formData, userType: 'employer'}); setStep(1); }}
                    className="flex items-center w-full gap-4 p-5 text-left transition-all border-2 border-gray-200 rounded-xl hover:border-brand-primary hover:bg-blue-50 group"
                >
                    <div className="p-3 text-gray-500 transition-colors bg-gray-100 rounded-full group-hover:bg-brand-primary group-hover:text-white">
                        <Briefcase size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900">I'm hiring talent</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Post jobs and manage your candidate pipeline.</p>
                    </div>
                </button>
            </div>
        )}

        {/* 🌟 STEP 1: FORM DETAILS */}
        {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block mb-1.5 text-sm font-semibold text-gray-700">First Name</label>
                        <div className="relative">
                            <User className="absolute left-3.5 top-3 text-gray-400" size={18} />
                            <input 
                                required type="text" 
                                className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
                                value={formData.firstName} onChange={e=>setFormData({...formData, firstName: e.target.value})} 
                                placeholder="Alex"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block mb-1.5 text-sm font-semibold text-gray-700">Last Name</label>
                        <input 
                            required type="text" 
                            className="w-full py-2.5 px-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
                            value={formData.lastName} onChange={e=>setFormData({...formData, lastName: e.target.value})} 
                            placeholder="Coder"
                        />
                    </div>
                </div>

                {/* 🌟 CONDITIONAL FIELD: Only show Company Name if they are an Employer */}
                {formData.userType === 'employer' && (
                    <div>
                        <label className="block mb-1.5 text-sm font-semibold text-gray-700">Company Name</label>
                        <div className="relative">
                            <Building2 className="absolute left-3.5 top-3 text-gray-400" size={18} />
                            <input 
                                required type="text" 
                                className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
                                value={formData.companyName} onChange={e=>setFormData({...formData, companyName: e.target.value})} 
                                placeholder="TechCorp Inc."
                            />
                        </div>
                    </div>
                )}

                <div>
                    <label className="block mb-1.5 text-sm font-semibold text-gray-700">Work Email</label>
                    <div className="relative">
                        <Mail className="absolute left-3.5 top-3 text-gray-400" size={18} />
                        <input 
                            required type="email" 
                            className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
                            value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} 
                            placeholder="you@example.com"
                        />
                    </div>
                </div>
                <div>
                    <label className="block mb-1.5 text-sm font-semibold text-gray-700">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3.5 top-3 text-gray-400" size={18} />
                        <input 
                            required type="password" minLength="6" 
                            className="w-full py-2.5 pl-10 pr-4 text-sm transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary" 
                            value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} 
                            placeholder="••••••••"
                        />
                    </div>
                </div>
                
                <button 
                    type="submit" 
                    disabled={loading} 
                    className="flex items-center justify-center w-full gap-2 py-3 mt-6 font-bold text-white transition-all rounded-full shadow-md bg-brand-primary hover:bg-brand-hover disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-lg"
                >
                    {loading ? <><Loader2 size={18} className="animate-spin" /> Sending Code...</> : 'Agree & Join'}
                </button>
                
                <button 
                    type="button" 
                    onClick={() => setStep(0)} 
                    className="w-full py-2 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-800"
                >
                    Go back
                </button>
            </form>
        )}

        {/* 🌟 STEP 2: OTP VERIFICATION */}
        {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                    <label className="block mb-2 text-sm font-semibold text-center text-gray-700">Enter 6-Digit OTP</label>
                    <input 
                        required type="text" maxLength="6" 
                        className="w-full p-4 text-center text-3xl tracking-[0.5em] font-black text-gray-800 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all" 
                        value={formData.otp} onChange={e=>setFormData({...formData, otp: e.target.value.replace(/\D/g, '')})} 
                        placeholder="••••••"
                    />
                </div>
                
                <button 
                    type="submit" 
                    disabled={loading} 
                    className="flex items-center justify-center w-full gap-2 py-3 mt-4 font-bold text-white transition-all bg-green-600 rounded-full shadow-md hover:bg-green-700 disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-lg"
                >
                    {loading ? <><Loader2 size={18} className="animate-spin" /> Verifying...</> : <><CheckCircle size={18}/> Verify & Create Account</>}
                </button>
                
                <button 
                    type="button" 
                    onClick={() => setStep(1)} 
                    className="w-full py-2 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-800"
                >
                    Wrong email? Go back
                </button>
            </form>
        )}

        <div className="pt-6 mt-8 text-sm text-center text-gray-600 border-t border-gray-100">
            Already on TalentSolutions? <Link to="/login" className="font-bold text-brand-primary hover:underline">Sign in</Link>
        </div>

        <div className="mt-4 text-center">
           <button onClick={() => navigate('/')} className="inline-flex items-center text-xs font-medium text-gray-400 transition-colors hover:text-gray-600">
             <ArrowLeft size={12} className="mr-1"/> Return to Home
           </button>
        </div>

      </div>
    </div>
  );
}