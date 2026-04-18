// // // // import React, { useEffect, useState, useCallback } from 'react';
// // // // import axios from 'axios';
// // // // import { useNavigate } from 'react-router-dom';
// // // // import {
// // // //   Briefcase, LogOut, Layout, Users, Plus, Pencil, Trash2, X, MapPin, DollarSign, Search, Filter
// // // // } from 'lucide-react';

// // // // export default function EmployerDashboard({ setUser }) {
// // // //   const [activeTab, setActiveTab] = useState('applicants');
// // // //   const [applicants, setApplicants] = useState([]);
// // // //   const [jobs, setJobs] = useState([]);
// // // //   const [loading, setLoading] = useState(true);

// // // //   // Modal State
// // // //   const [showModal, setShowModal] = useState(false);
// // // //   const [editingJob, setEditingJob] = useState(null);
// // // //   const [formData, setFormData] = useState({
// // // //     jobTitle: '', description: '', location: '', minSalary: '', maxSalary: '', type: 'full_time', remote: 'on_site'
// // // //   });

// // // //   const navigate = useNavigate();

// // // //   // 1. Get User ONCE (Safe from flickering)
// // // //   const storedUserStr = localStorage.getItem('user');
// // // //   const user = storedUserStr ? JSON.parse(storedUserStr) : null;
// // // //   const userId = user ? user.user_id : null;

// // // //   // 2. Memoize fetchData
// // // //   const fetchData = useCallback(async () => {
// // // //     if (!userId) return;

// // // //     setLoading(true);
// // // //     try {
// // // //       if (activeTab === 'applicants') {
// // // //         const res = await axios.get(`http://localhost:3001/api/employer/applications/${userId}`);
// // // //         setApplicants(res.data);
// // // //       } else {
// // // //         const res = await axios.get(`http://localhost:3001/api/employer/jobs/${userId}`);
// // // //         setJobs(res.data);
// // // //       }
// // // //     } catch (err) { console.error(err); }
// // // //     finally { setLoading(false); }
// // // //   }, [userId, activeTab]);

// // // //   // 3. Use Effect
// // // //   useEffect(() => {
// // // //     if (!user || user.user_type !== 'employer') { navigate('/login'); return; }
// // // //     fetchData();
// // // //   }, [userId, fetchData, navigate]);

// // // //   // --- JOB ACTIONS ---
// // // //   const handleDeleteJob = async (id) => {
// // // //     if(!window.confirm("Are you sure? This will delete the job and all applications.")) return;
// // // //     await axios.delete(`http://localhost:3001/api/jobs/${id}`);
// // // //     fetchData();
// // // //   };

// // // //   const openModal = (job = null) => {
// // // //     if (job) {
// // // //       setEditingJob(job);
// // // //       setFormData({
// // // //         jobTitle: job.job_title,
// // // //         description: job.job_description,
// // // //         location: job.location,
// // // //         minSalary: job.salary_min,
// // // //         maxSalary: job.salary_max,
// // // //         type: job.employment_type,
// // // //         remote: job.remote_type
// // // //       });
// // // //     } else {
// // // //       setEditingJob(null);
// // // //       setFormData({ jobTitle: '', description: '', location: '', minSalary: '', maxSalary: '', type: 'full_time', remote: 'on_site' });
// // // //     }
// // // //     setShowModal(true);
// // // //   };

// // // //   const handleSaveJob = async (e) => {
// // // //     e.preventDefault();
// // // //     try {
// // // //       if (editingJob) {
// // // //         await axios.put(`http://localhost:3001/api/jobs/${editingJob.job_id}`, formData);
// // // //       } else {
// // // //         await axios.post('http://localhost:3001/api/jobs', { ...formData, userId: userId });
// // // //       }
// // // //       setShowModal(false);
// // // //       fetchData();
// // // //     } catch (err) { alert("Error saving job"); }
// // // //   };

// // // //   const handleStatusUpdate = async (appId, newStatus) => {
// // // //     await axios.post('http://localhost:3001/api/employer/update-status', { applicationId: appId, status: newStatus });
// // // //     setApplicants(prev => prev.map(app => app.application_id === appId ? { ...app, status: newStatus } : app));
// // // //   };

// // // //   const handleLogout = () => {
// // // //     localStorage.removeItem('user');
// // // //     setUser(null);
// // // //     navigate('/');
// // // //   };

// // // //   return (
// // // //     <div className="min-h-screen font-sans bg-ui-bg text-text-main">
// // // //       {/* --- PROFESSIONAL NAVBAR --- */}
// // // //       <nav className="sticky top-0 z-20 px-4 border-b bg-ui-card border-ui-border">
// // // //         <div className="flex items-center justify-between mx-auto h-14 max-w-7xl">
// // // //           <div className="flex items-center gap-2">
// // // //             {/* Logo Mark */}
// // // //             <div className="flex items-center gap-1">
// // // //               <div className="bg-brand-primary rounded-sm p-0.5">
// // // //                 <span className="px-1 text-lg font-bold text-white">ts</span>
// // // //               </div>
// // // //               <span className="hidden text-xl font-bold tracking-tight text-text-secondary sm:block">
// // // //                 Talent <span className="text-brand-primary">Solutions</span>
// // // //               </span>
// // // //             </div>
// // // //           </div>

// // // //           <div className="flex items-center gap-6 text-xs text-text-secondary">
// // // //              <div className="flex flex-col items-center cursor-pointer hover:text-text-main">
// // // //                 <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-white font-bold text-[10px]">
// // // //                    {user?.first_name?.charAt(0)}
// // // //                 </div>
// // // //                 <span className="hidden sm:inline">Me</span>
// // // //              </div>
// // // //              <div className="h-8 border-l border-ui-border"></div>
// // // //              <button onClick={handleLogout} className="flex flex-col items-center transition hover:text-red-600">
// // // //                 <LogOut size={20} /> <span className="hidden sm:inline">Sign Out</span>
// // // //              </button>
// // // //           </div>
// // // //         </div>
// // // //       </nav>

// // // //       <div className="max-w-6xl px-4 py-8 mx-auto">

// // // //         {/* --- HEADER SECTION --- */}
// // // //         <div className="px-6 pt-4 mb-6 border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // //           <div className="flex items-center justify-between mb-4">
// // // //             <div>
// // // //                <h1 className="text-2xl font-bold text-text-main">Dashboard</h1>
// // // //                <p className="text-sm text-text-secondary">Manage your job postings and candidate pipeline.</p>
// // // //             </div>
// // // //             {activeTab === 'jobs' && (
// // // //               <button onClick={() => openModal()} className="bg-brand-primary hover:bg-brand-hover text-white px-4 py-1.5 rounded-full font-semibold text-sm flex items-center gap-2 transition-colors">
// // // //                 <Plus size={16}/> Post a Job
// // // //               </button>
// // // //             )}
// // // //           </div>

// // // //           {/* --- TABS --- */}
// // // //           <div className="flex space-x-8">
// // // //              <button
// // // //                 onClick={() => setActiveTab('applicants')}
// // // //                 className={`pb-3 px-1 border-b-[3px] font-semibold text-sm transition-colors ${activeTab === 'applicants' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary hover:text-text-main'}`}
// // // //              >
// // // //                 <div className="flex items-center gap-2">
// // // //                    <Users size={18}/> Candidates
// // // //                 </div>
// // // //              </button>
// // // //              <button
// // // //                 onClick={() => setActiveTab('jobs')}
// // // //                 className={`pb-3 px-1 border-b-[3px] font-semibold text-sm transition-colors ${activeTab === 'jobs' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary hover:text-text-main'}`}
// // // //              >
// // // //                 <div className="flex items-center gap-2">
// // // //                    <Layout size={18}/> Manage Jobs
// // // //                 </div>
// // // //              </button>
// // // //           </div>
// // // //         </div>

// // // //         {/* --- MAIN CONTENT AREA --- */}
// // // //         {loading ? <div className="py-20 text-center text-text-secondary">Loading workspace...</div> : (
// // // //           <>
// // // //             {/* --- APPLICANTS TAB --- */}
// // // //             {activeTab === 'applicants' && (
// // // //               <div className="overflow-hidden border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // //                 <div className="flex items-center justify-between px-6 py-4 border-b border-ui-border bg-gray-50/50">
// // // //                    <h3 className="font-semibold text-text-main">Recent Applications</h3>
// // // //                    <div className="cursor-pointer text-text-secondary hover:text-text-main"><Filter size={18} /></div>
// // // //                 </div>

// // // //                 <table className="w-full text-left">
// // // //                   <thead className="border-b border-ui-border bg-gray-50/30">
// // // //                     <tr>
// // // //                       <th className="px-6 py-3 text-xs font-semibold tracking-wider uppercase text-text-secondary">Candidate</th>
// // // //                       <th className="px-6 py-3 text-xs font-semibold tracking-wider uppercase text-text-secondary">Role</th>
// // // //                       <th className="px-6 py-3 text-xs font-semibold tracking-wider uppercase text-text-secondary">Status</th>
// // // //                       <th className="px-6 py-3 text-xs font-semibold tracking-wider text-right uppercase text-text-secondary">Actions</th>
// // // //                     </tr>
// // // //                   </thead>
// // // //                   <tbody className="divide-y divide-gray-100">
// // // //                     {applicants.map(app => (
// // // //                       <tr key={app.application_id} className="transition-colors hover:bg-gray-50">
// // // //                         <td className="px-6 py-4">
// // // //                           <div className="text-sm font-semibold cursor-pointer text-text-main hover:underline">{app.first_name} {app.last_name}</div>
// // // //                           <div className="text-xs text-text-secondary">{app.email}</div>
// // // //                         </td>
// // // //                         <td className="px-6 py-4 text-sm text-text-main">{app.job_title}</td>
// // // //                         <td className="px-6 py-4">
// // // //                            <span className={`px-2 py-0.5 rounded-md text-xs font-semibold border
// // // //                               ${app.status === 'accepted' ? 'bg-green-50 text-green-700 border-green-200' :
// // // //                                 app.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
// // // //                                 app.status === 'interview' ? 'bg-purple-50 text-purple-700 border-purple-200' :
// // // //                                 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
// // // //                               {app.status.toUpperCase()}
// // // //                            </span>
// // // //                         </td>
// // // //                         <td className="px-6 py-4 space-x-2 text-right">
// // // //                           <button onClick={() => handleStatusUpdate(app.application_id, 'interview')} className="px-3 py-1 text-xs font-medium transition border rounded-full text-brand-primary border-brand-primary hover:bg-blue-50">Interview</button>
// // // //                           <button onClick={() => handleStatusUpdate(app.application_id, 'accepted')} className="px-3 py-1 text-xs font-medium text-green-700 transition border border-green-700 rounded-full hover:bg-green-50">Hire</button>
// // // //                           <button onClick={() => handleStatusUpdate(app.application_id, 'rejected')} className="p-1 transition text-text-secondary hover:text-red-600"><X size={16}/></button>
// // // //                         </td>
// // // //                       </tr>
// // // //                     ))}
// // // //                   </tbody>
// // // //                 </table>
// // // //                 {applicants.length === 0 && <div className="p-10 text-center text-text-secondary">No applicants found.</div>}
// // // //               </div>
// // // //             )}

// // // //             {/* --- JOBS TAB --- */}
// // // //             {activeTab === 'jobs' && (
// // // //               <div className="grid gap-3">
// // // //                  {jobs.map(job => (
// // // //                     <div key={job.job_id} className="flex items-start justify-between p-4 transition-shadow border rounded-lg shadow-sm bg-ui-card border-ui-border hover:shadow-md">
// // // //                        <div className="flex gap-4">
// // // //                           <div className="flex items-center justify-center w-12 h-12 text-xl font-bold bg-gray-100 rounded-md text-brand-primary">
// // // //                              {job.job_title.charAt(0)}
// // // //                           </div>
// // // //                           <div>
// // // //                              <h3 className="text-base font-bold cursor-pointer text-text-main hover:text-brand-primary hover:underline">{job.job_title}</h3>
// // // //                              <div className="flex items-center gap-3 mt-1 text-xs text-text-secondary">
// // // //                                 <span className="flex items-center gap-1"><MapPin size={12}/> {job.location} ({job.remote_type})</span>
// // // //                                 <span className="flex items-center gap-1"><DollarSign size={12}/> {job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L` : 'N/A'} - {job.salary_max ? `₹${(job.salary_max/100000).toFixed(1)}L` : 'N/A'}</span>
// // // //                                 <span>• Posted {new Date(job.posted_date).toLocaleDateString()}</span>
// // // //                              </div>
// // // //                              <div className="mt-2 text-xs font-medium text-green-700">
// // // //                                 Active • 12 Applicants
// // // //                              </div>
// // // //                           </div>
// // // //                        </div>
// // // //                        <div className="flex gap-2">
// // // //                           <button onClick={() => openModal(job)} className="p-1.5 text-text-secondary hover:bg-gray-100 rounded-full transition"><Pencil size={18}/></button>
// // // //                           <button onClick={() => handleDeleteJob(job.job_id)} className="p-1.5 text-text-secondary hover:bg-red-50 hover:text-red-600 rounded-full transition"><Trash2 size={18}/></button>
// // // //                        </div>
// // // //                     </div>
// // // //                  ))}
// // // //                  {jobs.length === 0 && (
// // // //                     <div className="p-10 text-center border border-dashed rounded-lg text-text-secondary bg-ui-card border-ui-border">
// // // //                        <div className="mb-2 font-semibold">No active jobs</div>
// // // //                        <p className="text-sm">Post a job to start finding candidates.</p>
// // // //                     </div>
// // // //                  )}
// // // //               </div>
// // // //             )}
// // // //           </>
// // // //         )}
// // // //       </div>

// // // //       {/* --- MODAL (CREATE/EDIT) --- */}
// // // //       {showModal && (
// // // //         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
// // // //           <div className="relative w-full max-w-lg border shadow-2xl bg-ui-card rounded-xl border-ui-border">
// // // //             {/* Modal Header */}
// // // //             <div className="flex items-center justify-between px-6 py-4 border-b border-ui-border">
// // // //                <h2 className="text-xl font-bold text-text-main">{editingJob ? 'Edit Job' : 'Create Job Posting'}</h2>
// // // //                <button onClick={() => setShowModal(false)} className="text-text-secondary hover:text-text-main"><X size={24}/></button>
// // // //             </div>

// // // //             <form onSubmit={handleSaveJob} className="p-6 space-y-4">
// // // //               <div>
// // // //                 <label className="block mb-1 text-sm font-semibold text-text-secondary">Job Title</label>
// // // //                 <input required type="text" className="w-full px-3 py-2 text-sm border rounded-md outline-none border-ui-border focus:ring-1 focus:ring-brand-primary" value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} placeholder="e.g. Senior React Developer" />
// // // //               </div>
// // // //               <div className="grid grid-cols-2 gap-4">
// // // //                 <div>
// // // //                   <label className="block mb-1 text-sm font-semibold text-text-secondary">Location</label>
// // // //                   <input required type="text" className="w-full px-3 py-2 text-sm border rounded-md outline-none border-ui-border focus:ring-1 focus:ring-brand-primary" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. Bengaluru" />
// // // //                 </div>
// // // //                 <div>
// // // //                   <label className="block mb-1 text-sm font-semibold text-text-secondary">Work Mode</label>
// // // //                   <select className="w-full px-3 py-2 text-sm bg-white border rounded-md outline-none border-ui-border focus:ring-1 focus:ring-brand-primary" value={formData.remote} onChange={e => setFormData({...formData, remote: e.target.value})}>
// // // //                     <option value="on_site">On-Site</option>
// // // //                     <option value="remote">Remote</option>
// // // //                     <option value="hybrid">Hybrid</option>
// // // //                   </select>
// // // //                 </div>
// // // //               </div>
// // // //               <div className="grid grid-cols-2 gap-4">
// // // //                 <div>
// // // //                   <label className="block mb-1 text-sm font-semibold text-text-secondary">Min Salary (₹)</label>
// // // //                   <input required type="number" className="w-full px-3 py-2 text-sm border rounded-md outline-none border-ui-border focus:ring-1 focus:ring-brand-primary" value={formData.minSalary} onChange={e => setFormData({...formData, minSalary: e.target.value})} placeholder="500000" />
// // // //                 </div>
// // // //                 <div>
// // // //                   <label className="block mb-1 text-sm font-semibold text-text-secondary">Max Salary (₹)</label>
// // // //                   <input required type="number" className="w-full px-3 py-2 text-sm border rounded-md outline-none border-ui-border focus:ring-1 focus:ring-brand-primary" value={formData.maxSalary} onChange={e => setFormData({...formData, maxSalary: e.target.value})} placeholder="1200000" />
// // // //                 </div>
// // // //               </div>
// // // //               <div>
// // // //                 <label className="block mb-1 text-sm font-semibold text-text-secondary">Description</label>
// // // //                 <textarea required rows="4" className="w-full px-3 py-2 text-sm border rounded-md outline-none border-ui-border focus:ring-1 focus:ring-brand-primary" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Describe the role responsibilities..."></textarea>
// // // //               </div>

// // // //               <div className="flex justify-end gap-3 pt-2">
// // // //                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-semibold transition rounded-full text-text-secondary hover:bg-gray-100">Cancel</button>
// // // //                  <button type="submit" className="px-6 py-2 text-sm font-bold text-white transition rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover">
// // // //                    {editingJob ? 'Save Changes' : 'Post Job'}
// // // //                  </button>
// // // //               </div>
// // // //             </form>
// // // //           </div>
// // // //         </div>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // }

// // // import React, { useEffect, useState } from 'react';
// // // import axios from 'axios';
// // // import { useNavigate, Link } from 'react-router-dom';
// // // import {
// // //   Briefcase, LogOut, Layout, Users, Plus, Pencil, Trash2, X, MapPin, DollarSign, Search, Filter, Building2
// // // } from 'lucide-react';

// // // export default function EmployerDashboard({ setUser }) {
// // //   const [activeTab, setActiveTab] = useState('applicants');
// // //   const [applicants, setApplicants] = useState([]);
// // //   const [jobs, setJobs] = useState([]);
// // //   const [loading, setLoading] = useState(true);

// // //   const [showModal, setShowModal] = useState(false);
// // //   const [editingJob, setEditingJob] = useState(null);
// // //   const [formData, setFormData] = useState({
// // //     jobTitle: '', description: '', location: '', minSalary: '', maxSalary: '', type: 'full_time', remote: 'on_site'
// // //   });

// // //   const navigate = useNavigate();

// // //   const storedUserStr = localStorage.getItem('user');
// // //   const user = storedUserStr ? JSON.parse(storedUserStr) : null;
// // //   const userId = user ? user.user_id : null;
// // //   const userType = user ? user.user_type : null;

// // //   useEffect(() => {
// // //     if (!userId || userType !== 'employer') {
// // //         navigate('/login');
// // //         return;
// // //     }

// // //     const fetchData = async () => {
// // //       setLoading(true);
// // //       try {
// // //         if (activeTab === 'applicants') {
// // //           // Fetches the pipeline (JSON format shown in your screenshot)
// // //           const res = await axios.get(`http://localhost:3001/api/employer/applications/${userId}`);
// // //           setApplicants(res.data);
// // //         } else {
// // //           const res = await axios.get(`http://localhost:3001/api/employer/jobs/${userId}`);
// // //           setJobs(res.data);
// // //         }
// // //       } catch (err) {
// // //         console.error(err);
// // //       } finally {
// // //         setLoading(false);
// // //       }
// // //     };

// // //     fetchData();
// // //     // eslint-disable-next-line react-hooks/exhaustive-deps
// // //   }, [userId, userType, activeTab]);

// // //   const handleDeleteJob = async (id) => {
// // //     if(!window.confirm("Are you sure? This will delete the job and all applications.")) return;
// // //     await axios.delete(`http://localhost:3001/api/jobs/${id}`);
// // //     setActiveTab('applicants');
// // //     setTimeout(() => setActiveTab('jobs'), 50);
// // //   };

// // //   const openModal = (job = null) => {
// // //     if (job) {
// // //       setEditingJob(job);
// // //       setFormData({
// // //         jobTitle: job.job_title, description: job.job_description, location: job.location,
// // //         minSalary: job.salary_min, maxSalary: job.salary_max, type: job.employment_type, remote: job.remote_type
// // //       });
// // //     } else {
// // //       setEditingJob(null);
// // //       setFormData({ jobTitle: '', description: '', location: '', minSalary: '', maxSalary: '', type: 'full_time', remote: 'on_site' });
// // //     }
// // //     setShowModal(true);
// // //   };

// // //   const handleSaveJob = async (e) => {
// // //     e.preventDefault();
// // //     try {
// // //       if (editingJob) {
// // //         await axios.put(`http://localhost:3001/api/jobs/${editingJob.job_id}`, formData);
// // //       } else {
// // //         await axios.post('http://localhost:3001/api/jobs', { ...formData, userId: userId });
// // //       }
// // //       setShowModal(false);
// // //       setActiveTab('applicants');
// // //       setTimeout(() => setActiveTab('jobs'), 50);
// // //     } catch (err) { alert("Error saving job"); }
// // //   };

// // //   // 🌟 FIX: Updated to match your backend's applicationId logic
// // //   const handleStatusUpdate = async (applicationId, newStatus) => {
// // //     try {
// // //         await axios.post('http://localhost:3001/api/employer/update-status', {
// // //             applicationId: applicationId,
// // //             status: newStatus
// // //         });

// // //         setApplicants(prev => prev.map(app =>
// // //             (app.application_id === applicationId) ? { ...app, status: newStatus } : app
// // //         ));
// // //     } catch (err) {
// // //         console.error("Failed to update status");
// // //     }
// // //   };

// // //   const handleLogout = () => {
// // //     localStorage.removeItem('user');
// // //     if (setUser) setUser(null);
// // //     navigate('/login');
// // //   };

// // //   return (
// // //     <div className="min-h-screen font-sans bg-[#F3F2EF]">

// // //       {/* --- PROFESSIONAL NAVBAR --- */}
// // //       <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
// // //         <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
// // //           <Link to="/" className="flex items-center gap-2">
// // //             <div className="p-1 rounded bg-brand-primary"><span className="px-1 text-xl font-bold text-white">ts</span></div>
// // //             <span className="hidden ml-1 text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
// // //           </Link>

// // //           <div className="flex items-center gap-6 text-xs font-medium text-gray-500">
// // //             <div className="flex flex-col items-center pt-1 transition-all text-brand-primary">
// // //                 <div className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white transition-all bg-gray-600 rounded-full">{user?.first_name?.charAt(0) || 'E'}</div>
// // //                 <span className="items-center hidden gap-1 mt-1 md:flex">Me</span>
// // //             </div>
// // //             <div className="hidden w-px h-8 mx-1 bg-gray-200 sm:block"></div>
// // //             <button onClick={handleLogout} className="flex flex-col items-center pt-1 text-gray-500 transition-colors hover:text-gray-900">
// // //                <LogOut size={22} /> <span className="hidden mt-1 md:inline">Sign Out</span>
// // //             </button>
// // //           </div>
// // //         </div>
// // //       </nav>

// // //       {/* --- MAIN CONTENT AREA --- */}
// // //       <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">

// // //         <div className="flex flex-col items-start justify-between gap-4 mb-6 md:flex-row md:items-center">
// // //             <div>
// // //                 <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
// // //                 <p className="mt-1 text-sm text-gray-500">Manage your job postings and candidate pipeline.</p>
// // //             </div>
// // //             {activeTab === 'jobs' && (
// // //               <button onClick={() => openModal()} className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-white transition-all rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover">
// // //                   <Plus size={18} /> Post a Job
// // //               </button>
// // //             )}
// // //         </div>

// // //         {/* TABS */}
// // //         <div className="bg-white border border-gray-200 shadow-sm rounded-t-xl">
// // //             <div className="flex gap-6 px-6 border-b border-gray-200">
// // //                 <button onClick={() => setActiveTab('applicants')} className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'applicants' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
// // //                     <Users size={18} /> Candidates
// // //                 </button>
// // //                 <button onClick={() => setActiveTab('jobs')} className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'jobs' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
// // //                     <Briefcase size={18} /> Manage Jobs
// // //                 </button>
// // //             </div>
// // //         </div>

// // //         {/* TAB CONTENT */}
// // //         <div className="bg-white border border-t-0 border-gray-200 shadow-sm rounded-b-xl">

// // //             {loading ? (
// // //                 <div className="py-20 font-medium text-center text-gray-500">Loading workspace...</div>
// // //             ) : (
// // //               <>
// // //                 {/* --- APPLICANTS TAB --- */}
// // //                 {activeTab === 'applicants' && (
// // //                   <div>
// // //                       <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
// // //                           <h2 className="text-base font-bold text-gray-900">Recent Applications</h2>
// // //                           <button className="p-2 text-gray-500 transition-colors rounded-full hover:bg-gray-200 hover:text-gray-900"><Filter size={18} /></button>
// // //                       </div>

// // //                       <div className="overflow-x-auto">
// // //                           <table className="w-full text-left border-collapse">
// // //                               <thead>
// // //                                   <tr className="text-xs font-bold tracking-wider text-gray-500 uppercase border-b border-gray-200 bg-gray-50/50">
// // //                                       <th className="px-6 py-4">Candidate</th>
// // //                                       <th className="px-6 py-4">Role</th>
// // //                                       <th className="px-6 py-4">Status</th>
// // //                                       <th className="px-6 py-4 text-center">Neo4j Match</th>
// // //                                       <th className="px-6 py-4 text-right">Actions</th>
// // //                                   </tr>
// // //                               </thead>
// // //                               <tbody className="divide-y divide-gray-100">
// // //                                   {applicants.length === 0 ? (
// // //                                       <tr><td colSpan="5" className="py-12 font-medium text-center text-gray-500">No applications received yet.</td></tr>
// // //                                   ) : (
// // //                                       applicants.map((app, idx) => (
// // //                                           <tr key={idx} className="transition-colors hover:bg-gray-50/50 group">
// // //                                               <td className="px-6 py-4">
// // //                                                   {/* 🌟 FIX: Updated to match app.first_name and app.last_name exactly */}
// // //                                                   <div className="font-bold text-gray-900 cursor-pointer hover:text-brand-primary hover:underline">
// // //                                                       {app.first_name ? `${app.first_name} ${app.last_name}` : `Seeker ID: ${app.seeker_id}`}
// // //                                                   </div>
// // //                                                   <div className="text-xs text-gray-500">{app.email || 'View Profile'}</div>
// // //                                               </td>
// // //                                               <td className="px-6 py-4">
// // //                                                   {/* 🌟 FIX: Updated to app.job_title */}
// // //                                                   <span className="text-sm font-semibold text-gray-800">{app.job_title}</span>
// // //                                               </td>
// // //                                               <td className="px-6 py-4">
// // //                                                   <span className={`px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase border rounded-full
// // //                                                       ${app.status?.toLowerCase() === 'accepted' ? 'bg-green-100 text-green-800 border-green-200' :
// // //                                                         app.status?.toLowerCase() === 'rejected' ? 'bg-red-100 text-red-800 border-red-200' :
// // //                                                         app.status?.toLowerCase() === 'interview' ? 'bg-purple-100 text-purple-800 border-purple-200' :
// // //                                                         'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
// // //                                                       {app.status || 'SUBMITTED'}
// // //                                                   </span>
// // //                                               </td>
// // //                                               <td className="px-6 py-4 text-center">
// // //                                                   {/* 🌟 FIX: Updated to app.match_score */}
// // //                                                   {app.match_score !== undefined && app.match_score !== null ? (
// // //                                                       <span className={`px-3 py-1 text-sm font-bold rounded-full ${
// // //                                                           app.match_score >= 80 ? 'bg-green-100 text-green-800 border border-green-200' :
// // //                                                           app.match_score >= 50 ? 'bg-blue-100 text-blue-800 border border-blue-200' :
// // //                                                           'bg-gray-100 text-gray-600 border border-gray-200'
// // //                                                       }`}>
// // //                                                           {app.match_score}% Match
// // //                                                       </span>
// // //                                                   ) : (
// // //                                                       <span className="text-xs font-semibold text-gray-400">N/A</span>
// // //                                                   )}
// // //                                               </td>
// // //                                               <td className="px-6 py-4">
// // //                                                   <div className="flex items-center justify-end gap-2">
// // //                                                       <button onClick={() => handleStatusUpdate(app.application_id, 'interview')} className="px-4 py-1.5 text-xs font-bold text-brand-primary transition-colors border border-brand-primary rounded-full hover:bg-blue-50">Interview</button>
// // //                                                       <button onClick={() => handleStatusUpdate(app.application_id, 'accepted')} className="px-4 py-1.5 text-xs font-bold text-green-700 transition-colors border border-green-600 rounded-full hover:bg-green-50">Hire</button>
// // //                                                       <button onClick={() => handleStatusUpdate(app.application_id, 'rejected')} className="p-1.5 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-red-500"><X size={16} /></button>
// // //                                                   </div>
// // //                                               </td>
// // //                                           </tr>
// // //                                       ))
// // //                                   )}
// // //                               </tbody>
// // //                           </table>
// // //                       </div>
// // //                   </div>
// // //                 )}

// // //                 {/* --- JOBS TAB --- */}
// // //                 {activeTab === 'jobs' && (
// // //                   <div className="p-6">
// // //                     <div className="grid gap-4">
// // //                         {jobs.map(job => (
// // //                             <div key={job.job_id} className="flex items-start justify-between p-5 transition-shadow bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md">
// // //                                 <div className="flex gap-4">
// // //                                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold bg-gray-100 border border-gray-200 rounded-lg text-brand-primary shrink-0">{job.job_title.charAt(0)}</div>
// // //                                     <div>
// // //                                         <h3 className="text-lg font-bold leading-tight text-gray-900 cursor-pointer hover:text-brand-primary hover:underline">{job.job_title}</h3>
// // //                                         <div className="flex items-center gap-3 mt-1.5 text-sm text-gray-500">
// // //                                             <span className="flex items-center gap-1"><MapPin size={14}/> {job.location} ({job.remote_type})</span><span>•</span>
// // //                                             <span className="flex items-center gap-1"><DollarSign size={14}/> {job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L` : 'N/A'} - {job.salary_max ? `₹${(job.salary_max/100000).toFixed(1)}L` : 'N/A'}</span><span>•</span>
// // //                                             <span>Posted {new Date(job.posted_date).toLocaleDateString()}</span>
// // //                                         </div>
// // //                                         <div className="mt-2.5 text-xs font-bold tracking-wider text-green-700 uppercase">Active</div>
// // //                                     </div>
// // //                                 </div>
// // //                                 <div className="flex gap-2">
// // //                                     <button onClick={() => openModal(job)} className="p-2 text-gray-500 transition border border-transparent rounded-full hover:bg-gray-100 hover:border-gray-200"><Pencil size={18}/></button>
// // //                                     <button onClick={() => handleDeleteJob(job.job_id)} className="p-2 text-gray-500 transition border border-transparent rounded-full hover:bg-red-50 hover:text-red-600 hover:border-red-100"><Trash2 size={18}/></button>
// // //                                 </div>
// // //                             </div>
// // //                         ))}
// // //                         {jobs.length === 0 && (
// // //                             <div className="py-16 text-center border-2 border-gray-200 border-dashed rounded-xl bg-gray-50">
// // //                                 <Building2 size={48} className="mx-auto mb-4 text-gray-300" />
// // //                                 <div className="mb-1 text-lg font-bold text-gray-900">No active jobs</div>
// // //                                 <p className="text-sm font-medium text-gray-500">Post a job to start finding candidates.</p>
// // //                             </div>
// // //                         )}
// // //                     </div>
// // //                   </div>
// // //                 )}
// // //               </>
// // //             )}
// // //         </div>
// // //       </div>

// // //       {/* --- MODAL (CREATE/EDIT) --- */}
// // //       {showModal && (
// // //         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
// // //           <div className="relative w-full max-w-lg bg-white border border-gray-200 shadow-2xl rounded-2xl">
// // //             <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
// // //                <h2 className="text-xl font-bold text-gray-900">{editingJob ? 'Edit Job' : 'Create Job Posting'}</h2>
// // //                <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-700"><X size={20}/></button>
// // //             </div>

// // //             <form onSubmit={handleSaveJob} className="p-6 space-y-4">
// // //               <div>
// // //                 <label className="block mb-1.5 text-sm font-bold text-gray-700">Job Title</label>
// // //                 <input required type="text" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} placeholder="e.g. Senior React Developer" />
// // //               </div>
// // //               <div className="grid grid-cols-2 gap-4">
// // //                 <div>
// // //                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Location</label>
// // //                   <input required type="text" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. Bengaluru" />
// // //                 </div>
// // //                 <div>
// // //                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Work Mode</label>
// // //                   <select className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.remote} onChange={e => setFormData({...formData, remote: e.target.value})}>
// // //                     <option value="on_site">On-Site</option>
// // //                     <option value="remote">Remote</option>
// // //                     <option value="hybrid">Hybrid</option>
// // //                   </select>
// // //                 </div>
// // //               </div>
// // //               <div className="grid grid-cols-2 gap-4">
// // //                 <div>
// // //                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Min Salary (₹)</label>
// // //                   <input required type="number" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.minSalary} onChange={e => setFormData({...formData, minSalary: e.target.value})} placeholder="500000" />
// // //                 </div>
// // //                 <div>
// // //                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Max Salary (₹)</label>
// // //                   <input required type="number" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.maxSalary} onChange={e => setFormData({...formData, maxSalary: e.target.value})} placeholder="1200000" />
// // //                 </div>
// // //               </div>
// // //               <div>
// // //                 <label className="block mb-1.5 text-sm font-bold text-gray-700">Description</label>
// // //                 <textarea required rows="4" className="w-full px-4 py-3 text-sm border border-gray-200 rounded-lg outline-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Describe the role responsibilities..."></textarea>
// // //               </div>

// // //               <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
// // //                  <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-sm font-bold transition-colors border border-gray-300 rounded-full text-gray-600 hover:bg-gray-50">Cancel</button>
// // //                  <button type="submit" className="px-6 py-2.5 text-sm font-bold text-white transition-colors rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover">{editingJob ? 'Save Changes' : 'Post Job'}</button>
// // //               </div>
// // //             </form>
// // //           </div>
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // }
// // import React, { useEffect, useState } from 'react';
// // import axios from 'axios';
// // import { useNavigate, Link } from 'react-router-dom';
// // import {
// //   Briefcase, LogOut, Layout, Users, Plus, Pencil, Trash2, X, MapPin, DollarSign, Search, Filter, Building2
// // } from 'lucide-react';

// // export default function EmployerDashboard({ setUser }) {
// //   const [activeTab, setActiveTab] = useState('applicants');
// //   const [applicants, setApplicants] = useState([]);
// //   const [jobs, setJobs] = useState([]);
// //   const [loading, setLoading] = useState(true);

// //   const [showModal, setShowModal] = useState(false);
// //   const [editingJob, setEditingJob] = useState(null);
// //   const [formData, setFormData] = useState({
// //     jobTitle: '', description: '', location: '', minSalary: '', maxSalary: '', type: 'full_time', remote: 'on_site'
// //   });

// //   const navigate = useNavigate();

// //   const storedUserStr = localStorage.getItem('user');
// //   const user = storedUserStr ? JSON.parse(storedUserStr) : null;
// //   const userId = user ? user.user_id : null;
// //   const userType = user ? user.user_type : null;

// //   useEffect(() => {
// //     if (!userId || userType !== 'employer') {
// //         navigate('/login');
// //         return;
// //     }

// //     const fetchData = async () => {
// //       setLoading(true);
// //       try {
// //         if (activeTab === 'applicants') {
// //           const res = await axios.get(`http://localhost:3001/api/employer/applications/${userId}`);
// //           setApplicants(res.data);
// //         } else {
// //           // 🌟 FETCH JOBS FROM NEO4J
// //           const res = await axios.get(`http://localhost:3001/api/employer/graph-jobs/${userId}`);
// //           setJobs(res.data);
// //         }
// //       } catch (err) {
// //         console.error(err);
// //       } finally {
// //         setLoading(false);
// //       }
// //     };

// //     fetchData();
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, [userId, userType, activeTab]);

// //   // 🌟 DELETE JOB FROM NEO4J
// //   const handleDeleteJob = async (id) => {
// //     if(!window.confirm("Are you sure? This will delete the job and all Graph applications attached to it.")) return;
// //     await axios.delete(`http://localhost:3001/api/graph-jobs/${id}`);
// //     setActiveTab('applicants');
// //     setTimeout(() => setActiveTab('jobs'), 50);
// //   };

// //   const openModal = (job = null) => {
// //     if (job) {
// //       setEditingJob(job);
// //       setFormData({
// //         jobTitle: job.job_title || '', description: job.job_description || '', location: job.location || '',
// //         minSalary: job.salary_min || '', maxSalary: job.salary_max || '', type: job.employment_type || 'full_time', remote: job.remote_type || 'on_site'
// //       });
// //     } else {
// //       setEditingJob(null);
// //       setFormData({ jobTitle: '', description: '', location: '', minSalary: '', maxSalary: '', type: 'full_time', remote: 'on_site' });
// //     }
// //     setShowModal(true);
// //   };

// //   // 🌟 CREATE OR EDIT JOB IN NEO4J
// //   const handleSaveJob = async (e) => {
// //     e.preventDefault();
// //     try {
// //       const payload = { ...formData, userId: userId, companyName: user?.company_name || 'My Company' };

// //       if (editingJob) {
// //         await axios.put(`http://localhost:3001/api/graph-jobs/${editingJob.job_id}`, payload);
// //       } else {
// //         await axios.post('http://localhost:3001/api/graph-jobs', payload);
// //       }
// //       setShowModal(false);
// //       setActiveTab('applicants');
// //       setTimeout(() => setActiveTab('jobs'), 50);
// //     } catch (err) { alert("Error saving job to Graph Database"); }
// //   };

// //   const handleStatusUpdate = async (applicationId, newStatus) => {
// //     try {
// //         await axios.post('http://localhost:3001/api/employer/update-status', {
// //             applicationId: applicationId,
// //             status: newStatus
// //         });

// //         setApplicants(prev => prev.map(app =>
// //             (app.application_id === applicationId) ? { ...app, status: newStatus } : app
// //         ));
// //     } catch (err) {
// //         console.error("Failed to update status");
// //     }
// //   };

// //   const handleLogout = () => {
// //     localStorage.removeItem('user');
// //     if (setUser) setUser(null);
// //     navigate('/login');
// //   };

// //   return (
// //     <div className="min-h-screen font-sans bg-[#F3F2EF]">

// //       {/* --- PROFESSIONAL NAVBAR --- */}
// //       <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
// //         <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
// //           <Link to="/" className="flex items-center gap-2">
// //             <div className="p-1 rounded bg-brand-primary"><span className="px-1 text-xl font-bold text-white">ts</span></div>
// //             <span className="hidden ml-1 text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
// //           </Link>

// //           <div className="flex items-center gap-6 text-xs font-medium text-gray-500">
// //             <div className="flex flex-col items-center pt-1 transition-all text-brand-primary">
// //                 <div className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white transition-all bg-gray-600 rounded-full">{user?.first_name?.charAt(0) || 'E'}</div>
// //                 <span className="items-center hidden gap-1 mt-1 md:flex">Me</span>
// //             </div>
// //             <div className="hidden w-px h-8 mx-1 bg-gray-200 sm:block"></div>
// //             <button onClick={handleLogout} className="flex flex-col items-center pt-1 text-gray-500 transition-colors hover:text-gray-900">
// //                <LogOut size={22} /> <span className="hidden mt-1 md:inline">Sign Out</span>
// //             </button>
// //           </div>
// //         </div>
// //       </nav>

// //       {/* --- MAIN CONTENT AREA --- */}
// //       <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">

// //         <div className="flex flex-col items-start justify-between gap-4 mb-6 md:flex-row md:items-center">
// //             <div>
// //                 <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
// //                 <p className="mt-1 text-sm text-gray-500">Manage your job postings and candidate pipeline.</p>
// //             </div>
// //             {activeTab === 'jobs' && (
// //               <button onClick={() => openModal()} className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-white transition-all rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover">
// //                   <Plus size={18} /> Post a Job
// //               </button>
// //             )}
// //         </div>

// //         {/* TABS */}
// //         <div className="bg-white border border-gray-200 shadow-sm rounded-t-xl">
// //             <div className="flex gap-6 px-6 border-b border-gray-200">
// //                 <button onClick={() => setActiveTab('applicants')} className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'applicants' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
// //                     <Users size={18} /> Candidates
// //                 </button>
// //                 <button onClick={() => setActiveTab('jobs')} className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'jobs' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
// //                     <Briefcase size={18} /> Manage Jobs
// //                 </button>
// //             </div>
// //         </div>

// //         {/* TAB CONTENT */}
// //         <div className="bg-white border border-t-0 border-gray-200 shadow-sm rounded-b-xl">

// //             {loading ? (
// //                 <div className="py-20 font-medium text-center text-gray-500">Loading workspace...</div>
// //             ) : (
// //               <>
// //                 {/* --- APPLICANTS TAB --- */}
// //                 {activeTab === 'applicants' && (
// //                   <div>
// //                       <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
// //                           <h2 className="text-base font-bold text-gray-900">Recent Applications</h2>
// //                           <button className="p-2 text-gray-500 transition-colors rounded-full hover:bg-gray-200 hover:text-gray-900"><Filter size={18} /></button>
// //                       </div>

// //                       <div className="overflow-x-auto">
// //                           <table className="w-full text-left border-collapse">
// //                               <thead>
// //                                   <tr className="text-xs font-bold tracking-wider text-gray-500 uppercase border-b border-gray-200 bg-gray-50/50">
// //                                       <th className="px-6 py-4">Candidate</th>
// //                                       <th className="px-6 py-4">Role</th>
// //                                       <th className="px-6 py-4">Status</th>
// //                                       <th className="px-6 py-4 text-center">Neo4j Match</th>
// //                                       <th className="px-6 py-4 text-right">Actions</th>
// //                                   </tr>
// //                               </thead>
// //                               <tbody className="divide-y divide-gray-100">
// //                                   {applicants.length === 0 ? (
// //                                       <tr><td colSpan="5" className="py-12 font-medium text-center text-gray-500">No applications received yet.</td></tr>
// //                                   ) : (
// //                                       applicants.map((app, idx) => (
// //                                           <tr key={idx} className="transition-colors hover:bg-gray-50/50 group">
// //                                               <td className="px-6 py-4">
// //                                                   <div className="font-bold text-gray-900 cursor-pointer hover:text-brand-primary hover:underline">
// //                                                       {app.first_name ? `${app.first_name} ${app.last_name}` : `Candidate ID: ${app.candidateId || app.application_id}`}
// //                                                   </div>
// //                                                   <div className="text-xs text-gray-500">{app.email || 'View Profile'}</div>
// //                                               </td>
// //                                               <td className="px-6 py-4">
// //                                                   <span className="text-sm font-semibold text-gray-800">{app.job_title || app.role}</span>
// //                                               </td>
// //                                               <td className="px-6 py-4">
// //                                                   <span className={`px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase border rounded-full
// //                                                       ${app.status?.toLowerCase() === 'accepted' ? 'bg-green-100 text-green-800 border-green-200' :
// //                                                         app.status?.toLowerCase() === 'rejected' ? 'bg-red-100 text-red-800 border-red-200' :
// //                                                         app.status?.toLowerCase() === 'interview' ? 'bg-purple-100 text-purple-800 border-purple-200' :
// //                                                         'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
// //                                                       {app.status || 'SUBMITTED'}
// //                                                   </span>
// //                                               </td>
// //                                               <td className="px-6 py-4 text-center">
// //                                                   {app.match_score !== undefined && app.match_score !== null ? (
// //                                                       <span className={`px-3 py-1 text-sm font-bold rounded-full ${
// //                                                           app.match_score >= 80 ? 'bg-green-100 text-green-800 border border-green-200' :
// //                                                           app.match_score >= 50 ? 'bg-blue-100 text-blue-800 border border-blue-200' :
// //                                                           'bg-gray-100 text-gray-600 border border-gray-200'
// //                                                       }`}>
// //                                                           {app.match_score}% Match
// //                                                       </span>
// //                                                   ) : (
// //                                                       <span className="text-xs font-semibold text-gray-400">N/A</span>
// //                                                   )}
// //                                               </td>
// //                                               <td className="px-6 py-4">
// //                                                   <div className="flex items-center justify-end gap-2">
// //                                                       <button onClick={() => handleStatusUpdate(app.application_id, 'interview')} className="px-4 py-1.5 text-xs font-bold text-brand-primary transition-colors border border-brand-primary rounded-full hover:bg-blue-50">Interview</button>
// //                                                       <button onClick={() => handleStatusUpdate(app.application_id, 'accepted')} className="px-4 py-1.5 text-xs font-bold text-green-700 transition-colors border border-green-600 rounded-full hover:bg-green-50">Hire</button>
// //                                                       <button onClick={() => handleStatusUpdate(app.application_id, 'rejected')} className="p-1.5 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-red-500"><X size={16} /></button>
// //                                                   </div>
// //                                               </td>
// //                                           </tr>
// //                                       ))
// //                                   )}
// //                               </tbody>
// //                           </table>
// //                       </div>
// //                   </div>
// //                 )}

// //                 {/* --- JOBS TAB --- */}
// //                 {activeTab === 'jobs' && (
// //                   <div className="p-6">
// //                     <div className="grid gap-4">
// //                         {jobs.map(job => (
// //                             <div key={job.job_id} className="flex items-start justify-between p-5 transition-shadow bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md">
// //                                 <div className="flex gap-4">
// //                                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold bg-gray-100 border border-gray-200 rounded-lg text-brand-primary shrink-0">{job.job_title?.charAt(0) || 'J'}</div>
// //                                     <div>
// //                                         <h3 className="text-lg font-bold leading-tight text-gray-900 cursor-pointer hover:text-brand-primary hover:underline">{job.job_title}</h3>
// //                                         <div className="flex items-center gap-3 mt-1.5 text-sm text-gray-500">
// //                                             <span className="flex items-center gap-1"><MapPin size={14}/> {job.location} ({job.remote_type})</span><span>•</span>
// //                                             <span className="flex items-center gap-1"><DollarSign size={14}/> {job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L` : 'N/A'} - {job.salary_max ? `₹${(job.salary_max/100000).toFixed(1)}L` : 'N/A'}</span><span>•</span>
// //                                             <span>Posted {new Date(job.posted_date).toLocaleDateString()}</span>
// //                                         </div>
// //                                         <div className="mt-2.5 text-xs font-bold tracking-wider text-green-700 uppercase">Active</div>
// //                                     </div>
// //                                 </div>
// //                                 <div className="flex gap-2">
// //                                     <button onClick={() => openModal(job)} className="p-2 text-gray-500 transition border border-transparent rounded-full hover:bg-gray-100 hover:border-gray-200"><Pencil size={18}/></button>
// //                                     <button onClick={() => handleDeleteJob(job.job_id)} className="p-2 text-gray-500 transition border border-transparent rounded-full hover:bg-red-50 hover:text-red-600 hover:border-red-100"><Trash2 size={18}/></button>
// //                                 </div>
// //                             </div>
// //                         ))}
// //                         {jobs.length === 0 && (
// //                             <div className="py-16 text-center border-2 border-gray-200 border-dashed rounded-xl bg-gray-50">
// //                                 <Building2 size={48} className="mx-auto mb-4 text-gray-300" />
// //                                 <div className="mb-1 text-lg font-bold text-gray-900">No active jobs in Graph</div>
// //                                 <p className="text-sm font-medium text-gray-500">Post a job to create a Job Node in Neo4j.</p>
// //                             </div>
// //                         )}
// //                     </div>
// //                   </div>
// //                 )}
// //               </>
// //             )}
// //         </div>
// //       </div>

// //       {/* --- MODAL (CREATE/EDIT) --- */}
// //       {showModal && (
// //         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
// //           <div className="relative w-full max-w-lg bg-white border border-gray-200 shadow-2xl rounded-2xl">
// //             <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
// //                <h2 className="text-xl font-bold text-gray-900">{editingJob ? 'Edit Graph Job' : 'Create Graph Job'}</h2>
// //                <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-700"><X size={20}/></button>
// //             </div>

// //             <form onSubmit={handleSaveJob} className="p-6 space-y-4">
// //               <div>
// //                 <label className="block mb-1.5 text-sm font-bold text-gray-700">Job Title</label>
// //                 <input required type="text" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} placeholder="e.g. Senior React Developer" />
// //               </div>
// //               <div className="grid grid-cols-2 gap-4">
// //                 <div>
// //                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Location</label>
// //                   <input required type="text" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. Bengaluru" />
// //                 </div>
// //                 <div>
// //                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Work Mode</label>
// //                   <select className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.remote} onChange={e => setFormData({...formData, remote: e.target.value})}>
// //                     <option value="on_site">On-Site</option>
// //                     <option value="remote">Remote</option>
// //                     <option value="hybrid">Hybrid</option>
// //                   </select>
// //                 </div>
// //               </div>
// //               <div className="grid grid-cols-2 gap-4">
// //                 <div>
// //                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Min Salary (₹)</label>
// //                   <input required type="number" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.minSalary} onChange={e => setFormData({...formData, minSalary: e.target.value})} placeholder="500000" />
// //                 </div>
// //                 <div>
// //                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Max Salary (₹)</label>
// //                   <input required type="number" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.maxSalary} onChange={e => setFormData({...formData, maxSalary: e.target.value})} placeholder="1200000" />
// //                 </div>
// //               </div>
// //               <div>
// //                 <label className="block mb-1.5 text-sm font-bold text-gray-700">Description</label>
// //                 <textarea required rows="4" className="w-full px-4 py-3 text-sm border border-gray-200 rounded-lg outline-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Describe the role responsibilities..."></textarea>
// //               </div>

// //               <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
// //                  <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-sm font-bold transition-colors border border-gray-300 rounded-full text-gray-600 hover:bg-gray-50">Cancel</button>
// //                  <button type="submit" className="px-6 py-2.5 text-sm font-bold text-white transition-colors rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover">{editingJob ? 'Save Graph Node' : 'Post to Graph'}</button>
// //               </div>
// //             </form>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }
// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import { useNavigate, Link } from 'react-router-dom';
// import {
//   Briefcase, LogOut, Users, Plus, Pencil, Trash2, X, MapPin, DollarSign, Filter, Building2, Calendar, Target
// } from 'lucide-react';

// export default function EmployerDashboard({ setUser }) {
//   const [activeTab, setActiveTab] = useState('applicants');
//   const [applicants, setApplicants] = useState([]);
//   const [jobs, setJobs] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const [showModal, setShowModal] = useState(false);
//   const [editingJob, setEditingJob] = useState(null);
//   const [formData, setFormData] = useState({
//     jobTitle: '', description: '', location: '', minSalary: '', maxSalary: '', type: 'Full-time', remote: 'On-site',
//     maxApplications: '', lastDateToApply: ''
//   });

//   const navigate = useNavigate();
//   const storedUserStr = localStorage.getItem('user');
//   const user = storedUserStr ? JSON.parse(storedUserStr) : null;

//   // 🌟 FIX: Fetch everything exactly ONCE on mount. No infinite loops.
//   useEffect(() => {
//     if (!user || user.user_type !== 'employer') {
//         navigate('/login');
//         return;
//     }

//     const fetchAllData = async () => {
//       setLoading(true);
//       try {
//         const [appRes, jobRes] = await Promise.all([
//             axios.get(`http://localhost:3001/api/employer/applications/${user.user_id}`),
//             axios.get(`http://localhost:3001/api/employer/graph-jobs/${user.user_id}`)
//         ]);
//         setApplicants(appRes.data);
//         setJobs(jobRes.data);
//       } catch (err) {
//         console.error("Dashboard Fetch Error", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchAllData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []); // Empty array ensures it runs ONLY once

//   const reloadJobs = async () => {
//       const jobRes = await axios.get(`http://localhost:3001/api/employer/graph-jobs/${user.user_id}`);
//       setJobs(jobRes.data);
//   };

//   const handleDeleteJob = async (id) => {
//     if(!window.confirm("Are you sure? This will delete the job and all Graph applications attached to it.")) return;
//     await axios.delete(`http://localhost:3001/api/graph-jobs/${id}`);
//     reloadJobs();
//   };

//   const openModal = (job = null) => {
//     if (job) {
//       setEditingJob(job);
//       setFormData({
//         jobTitle: job.job_title || '', description: job.job_description || '', location: job.location || '',
//         minSalary: job.salary_min || '', maxSalary: job.salary_max || '', type: job.employment_type || 'Full-time', remote: job.remote_type || 'On-site',
//         maxApplications: job.max_applications || '', lastDateToApply: job.last_date_to_apply || ''
//       });
//     } else {
//       setEditingJob(null);
//       setFormData({
//           jobTitle: '', description: '', location: '', minSalary: '', maxSalary: '', type: 'Full-time', remote: 'On-site',
//           maxApplications: '', lastDateToApply: ''
//       });
//     }
//     setShowModal(true);
//   };

//   const handleSaveJob = async (e) => {
//     e.preventDefault();
//     try {
//       const payload = { ...formData, userId: user.user_id, companyName: user?.company_name || 'My Company' };

//       if (editingJob) {
//         await axios.put(`http://localhost:3001/api/graph-jobs/${editingJob.job_id}`, payload);
//       } else {
//         await axios.post('http://localhost:3001/api/graph-jobs', payload);
//       }
//       setShowModal(false);
//       reloadJobs();
//       setActiveTab('jobs');
//     } catch (err) { alert("Error saving job to Graph Database"); }
//   };

//   const handleStatusUpdate = async (applicationId, newStatus) => {
//     try {
//         await axios.post('http://localhost:3001/api/employer/update-status', { applicationId, status: newStatus });
//         setApplicants(prev => prev.map(app => (app.application_id === applicationId || app.candidateId === applicationId) ? { ...app, status: newStatus } : app));
//     } catch (err) {
//         console.error("Failed to update status");
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem('user');
//     if (setUser) setUser(null);
//     navigate('/login');
//   };

//   return (
//     <div className="min-h-screen font-sans bg-[#F3F2EF]">
//       <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
//         <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
//           <Link to="/" className="flex items-center gap-2">
//             <div className="p-1 rounded bg-brand-primary"><span className="px-1 text-xl font-bold text-white">ts</span></div>
//             <span className="hidden ml-1 text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
//           </Link>

//           <div className="flex items-center gap-6 text-xs font-medium text-gray-500">
//             <div className="flex flex-col items-center pt-1 transition-all text-brand-primary">
//                 <div className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white transition-all bg-gray-600 rounded-full">{user?.first_name?.charAt(0) || 'E'}</div>
//                 <span className="items-center hidden gap-1 mt-1 md:flex">Me</span>
//             </div>
//             <div className="hidden w-px h-8 mx-1 bg-gray-200 sm:block"></div>
//             <button onClick={handleLogout} className="flex flex-col items-center pt-1 text-gray-500 transition-colors hover:text-gray-900">
//                <LogOut size={22} /> <span className="hidden mt-1 md:inline">Sign Out</span>
//             </button>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <div className="flex flex-col items-start justify-between gap-4 mb-6 md:flex-row md:items-center">
//             <div>
//                 <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
//                 <p className="mt-1 text-sm text-gray-500">Manage your job postings and candidate pipeline.</p>
//             </div>
//             {activeTab === 'jobs' && (
//               <button onClick={() => openModal()} className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-white transition-all rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover">
//                   <Plus size={18} /> Post a Job
//               </button>
//             )}
//         </div>

//         <div className="bg-white border border-gray-200 shadow-sm rounded-t-xl">
//             <div className="flex gap-6 px-6 border-b border-gray-200">
//                 <button onClick={() => setActiveTab('applicants')} className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'applicants' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
//                     <Users size={18} /> Candidates
//                 </button>
//                 <button onClick={() => setActiveTab('jobs')} className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'jobs' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
//                     <Briefcase size={18} /> Manage Jobs
//                 </button>
//             </div>
//         </div>

//         <div className="bg-white border border-t-0 border-gray-200 shadow-sm rounded-b-xl">
//             {loading ? (
//                 <div className="py-20 font-medium text-center text-gray-500">Loading workspace...</div>
//             ) : (
//               <>
//                 {/* APPLICANTS TAB */}
//                 {activeTab === 'applicants' && (
//                   <div>
//                       <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
//                           <h2 className="text-base font-bold text-gray-900">Recent Applications</h2>
//                           <button className="p-2 text-gray-500 transition-colors rounded-full hover:bg-gray-200 hover:text-gray-900"><Filter size={18} /></button>
//                       </div>

//                       <div className="overflow-x-auto">
//                           <table className="w-full text-left border-collapse">
//                               <thead>
//                                   <tr className="text-xs font-bold tracking-wider text-gray-500 uppercase border-b border-gray-200 bg-gray-50/50">
//                                       <th className="px-6 py-4">Candidate</th>
//                                       <th className="px-6 py-4">Role</th>
//                                       <th className="px-6 py-4">Status</th>
//                                       <th className="px-6 py-4 text-center">Neo4j Match</th>
//                                       <th className="px-6 py-4 text-right">Actions</th>
//                                   </tr>
//                               </thead>
//                               <tbody className="divide-y divide-gray-100">
//                                   {applicants.length === 0 ? (
//                                       <tr><td colSpan="5" className="py-12 font-medium text-center text-gray-500">No applications received yet.</td></tr>
//                                   ) : (
//                                       applicants.map((app, idx) => {
//                                           const score = app.matchScore !== undefined ? app.matchScore : app.match_score;
//                                           const statusStr = (app.status || 'SUBMITTED').toUpperCase();
//                                           return (
//                                           <tr key={idx} className="transition-colors hover:bg-gray-50/50 group">
//                                               <td className="px-6 py-4">
//                                                   <div className="font-bold text-gray-900 cursor-pointer hover:text-brand-primary hover:underline">
//                                                       {app.first_name ? `${app.first_name} ${app.last_name}` : `Candidate ID: ${app.candidateId || app.application_id}`}
//                                                   </div>
//                                                   <div className="text-xs text-gray-500">{app.email || 'View Profile'}</div>
//                                               </td>
//                                               <td className="px-6 py-4"><span className="text-sm font-semibold text-gray-800">{app.job_title || app.role}</span></td>
//                                               <td className="px-6 py-4">
//                                                   <span className={`px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase border rounded-full
//                                                       ${statusStr === 'ACCEPTED' || statusStr === 'HIRED' ? 'bg-green-100 text-green-800 border-green-200' :
//                                                         statusStr === 'REJECTED' ? 'bg-red-100 text-red-800 border-red-200' :
//                                                         statusStr === 'INTERVIEW' ? 'bg-purple-100 text-purple-800 border-purple-200' :
//                                                         'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
//                                                       {statusStr}
//                                                   </span>
//                                               </td>
//                                               <td className="px-6 py-4 text-center">
//                                                   {score !== undefined && score !== null ? (
//                                                       <span className={`px-3 py-1 text-sm font-bold rounded-full ${
//                                                           score >= 80 ? 'bg-green-100 text-green-800 border border-green-200' :
//                                                           score >= 50 ? 'bg-blue-100 text-blue-800 border border-blue-200' :
//                                                           'bg-gray-100 text-gray-600 border border-gray-200'
//                                                       }`}>
//                                                           {score}% Match
//                                                       </span>
//                                                   ) : <span className="text-xs font-semibold text-gray-400">N/A</span>}
//                                               </td>
//                                               <td className="px-6 py-4">
//                                                   <div className="flex items-center justify-end gap-2">
//                                                       <button onClick={() => handleStatusUpdate(app.candidateId || app.application_id, 'INTERVIEW')} className="px-4 py-1.5 text-xs font-bold text-brand-primary transition-colors border border-brand-primary rounded-full hover:bg-blue-50">Interview</button>
//                                                       <button onClick={() => handleStatusUpdate(app.candidateId || app.application_id, 'HIRED')} className="px-4 py-1.5 text-xs font-bold text-green-700 transition-colors border border-green-600 rounded-full hover:bg-green-50">Hire</button>
//                                                       <button onClick={() => handleStatusUpdate(app.candidateId || app.application_id, 'REJECTED')} className="p-1.5 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-red-500"><X size={16} /></button>
//                                                   </div>
//                                               </td>
//                                           </tr>
//                                       )})
//                                   )}
//                               </tbody>
//                           </table>
//                       </div>
//                   </div>
//                 )}

//                 {/* JOBS TAB */}
//                 {activeTab === 'jobs' && (
//                   <div className="p-6">
//                     <div className="grid gap-4">
//                         {jobs.map(job => (
//                             <div key={job.job_id} className="flex items-start justify-between p-5 transition-shadow bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md">
//                                 <div className="flex gap-4">
//                                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold bg-gray-100 border border-gray-200 rounded-lg text-brand-primary shrink-0">{job.job_title?.charAt(0) || 'J'}</div>
//                                     <div>
//                                         <h3 className="text-lg font-bold leading-tight text-gray-900 cursor-pointer hover:text-brand-primary hover:underline">{job.job_title}</h3>
//                                         <div className="flex items-center gap-3 mt-1.5 text-sm text-gray-500">
//                                             <span className="flex items-center gap-1"><MapPin size={14}/> {job.location || 'Anywhere'} ({job.remote_type})</span><span>•</span>
//                                             <span className="flex items-center gap-1"><DollarSign size={14}/> {job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L` : 'N/A'} - {job.salary_max ? `₹${(job.salary_max/100000).toFixed(1)}L` : 'N/A'}</span><span>•</span>
//                                             <span>Posted {new Date(job.posted_date).toLocaleDateString()}</span>
//                                         </div>
//                                         <div className="flex items-center gap-4 mt-2.5">
//                                             <div className="text-xs font-bold tracking-wider text-green-700 uppercase">Active</div>
//                                             {job.last_date_to_apply && (
//                                                 <div className="flex items-center gap-1 text-xs font-semibold text-red-600">
//                                                     <Calendar size={12}/> Closes {new Date(job.last_date_to_apply).toLocaleDateString()}
//                                                 </div>
//                                             )}
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-2">
//                                     <button onClick={() => openModal(job)} className="p-2 text-gray-500 transition border border-transparent rounded-full hover:bg-gray-100 hover:border-gray-200"><Pencil size={18}/></button>
//                                     <button onClick={() => handleDeleteJob(job.job_id)} className="p-2 text-gray-500 transition border border-transparent rounded-full hover:bg-red-50 hover:text-red-600 hover:border-red-100"><Trash2 size={18}/></button>
//                                 </div>
//                             </div>
//                         ))}
//                         {jobs.length === 0 && (
//                             <div className="py-16 text-center border-2 border-gray-200 border-dashed rounded-xl bg-gray-50">
//                                 <Building2 size={48} className="mx-auto mb-4 text-gray-300" />
//                                 <div className="mb-1 text-lg font-bold text-gray-900">No active jobs in Graph</div>
//                                 <p className="text-sm font-medium text-gray-500">Post a job to create a Job Node in Neo4j.</p>
//                             </div>
//                         )}
//                     </div>
//                   </div>
//                 )}
//               </>
//             )}
//         </div>
//       </div>

//       {/* --- MODAL (CREATE/EDIT) --- */}
//       {showModal && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/60 backdrop-blur-sm">
//           <div className="relative w-full max-w-lg my-8 bg-white border border-gray-200 shadow-2xl rounded-2xl">
//             <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 rounded-t-2xl">
//                <h2 className="text-xl font-bold text-gray-900">{editingJob ? 'Edit Graph Job' : 'Create Graph Job'}</h2>
//                <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-700"><X size={20}/></button>
//             </div>

//             <form onSubmit={handleSaveJob} className="p-6 space-y-4">
//               <div>
//                 <label className="block mb-1.5 text-sm font-bold text-gray-700">Job Title</label>
//                 <input required type="text" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} placeholder="e.g. Senior React Developer" />
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Location</label>
//                   <input required type="text" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. Bengaluru" />
//                 </div>
//                 <div>
//                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Work Mode</label>
//                   <select className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.remote} onChange={e => setFormData({...formData, remote: e.target.value})}>
//                     <option value="On-site">On-Site</option>
//                     <option value="Remote">Remote</option>
//                     <option value="Hybrid">Hybrid</option>
//                   </select>
//                 </div>
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Employment Type</label>
//                   <select className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
//                     <option value="Full-time">Full-time</option>
//                     <option value="Contract">Contract</option>
//                     <option value="Internship">Internship</option>
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Requirements Count</label>
//                   <div className="relative">
//                     <Target size={14} className="absolute text-gray-400 left-3 top-3.5" />
//                     <input required type="number" className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.maxApplications} onChange={e => setFormData({...formData, maxApplications: e.target.value})} placeholder="e.g. 5 openings" />
//                   </div>
//                 </div>
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Min Salary (₹)</label>
//                   <input required type="number" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.minSalary} onChange={e => setFormData({...formData, minSalary: e.target.value})} placeholder="500000" />
//                 </div>
//                 <div>
//                   <label className="block mb-1.5 text-sm font-bold text-gray-700">Max Salary (₹)</label>
//                   <input required type="number" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.maxSalary} onChange={e => setFormData({...formData, maxSalary: e.target.value})} placeholder="1200000" />
//                 </div>
//               </div>
//               <div>
//                  <label className="block mb-1.5 text-sm font-bold text-gray-700">Last Date to Apply</label>
//                  <input required type="date" className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.lastDateToApply} onChange={e => setFormData({...formData, lastDateToApply: e.target.value})} />
//               </div>
//               <div>
//                 <label className="block mb-1.5 text-sm font-bold text-gray-700">Description</label>
//                 <textarea required rows="4" className="w-full px-4 py-3 text-sm border border-gray-200 rounded-lg outline-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Describe the role responsibilities..."></textarea>
//               </div>

//               <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
//                  <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-sm font-bold transition-colors border border-gray-300 rounded-full text-gray-600 hover:bg-gray-50">Cancel</button>
//                  <button type="submit" className="px-6 py-2.5 text-sm font-bold text-white transition-colors rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover">{editingJob ? 'Save Graph Node' : 'Post to Graph'}</button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  Briefcase,
  LogOut,
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  MapPin,
  DollarSign,
  Filter,
  Building2,
  Calendar,
  Target,
  UserCircle,
  Send,
  Image as ImageIcon,
  Search,
  ChevronDown,
  TrendingUp,
  BarChart2,
  SlidersHorizontal,
} from "lucide-react";
import PostCard from './components/PostCard';
import toast from 'react-hot-toast';
import CompanyProfile from './components/CompanyProfile';

export default function EmployerDashboard({ setUser }) {
  const [activeTab, setActiveTab] = useState("applicants");
  const [applicants, setApplicants] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postAnalytics, setPostAnalytics] = useState({ totalPosts: 0, avgLikes: 0, totalComments: 0 });

  // 🔍 Applicant Search / Filter / Sort
  const [appSearch, setAppSearch]       = useState('');
  const [appStatus, setAppStatus]       = useState('ALL');
  const [appSort, setAppSort]           = useState('default');
  const [showAppFilter, setShowAppFilter] = useState(false);

  // 📊 Analytics panel toggle
  const [showAnalytics, setShowAnalytics] = useState(false);
  
  // Post Creation State
  const [newPostContent, setNewPostContent] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setImagePreview(reader.result); };
      reader.readAsDataURL(file);
    }
  };

  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [formData, setFormData] = useState({
    jobTitle: "",
    description: "",
    location: "",
    minSalary: "",
    maxSalary: "",
    type: "Full-time",
    remote: "On-site",
    maxApplications: "",
    lastDateToApply: "",
  });

  const navigate = useNavigate();
  const location = useLocation();
  const storedUserStr = localStorage.getItem("user");
  const user = storedUserStr ? JSON.parse(storedUserStr) : null;

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state?.activeTab]);

  useEffect(() => {
    if (!user || user.user_type !== "employer") {
      navigate("/login");
      return;
    }

    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [appRes, jobRes, postsRes] = await Promise.all([
          axios.get(
            `http://localhost:3001/api/employer/applications/${user.user_id}`,
          ),
          axios.get(
            `http://localhost:3001/api/employer/graph-jobs/${user.user_id}`,
          ),
          axios.get('http://localhost:3001/api/posts')
        ]);
        setApplicants(appRes.data);
        setJobs(jobRes.data);
        setPosts(postsRes.data);
      } catch (err) {
        console.error("Dashboard Fetch Error", err);
        toast.error("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 🌟 NEW: Fetch Feed Analytics (MongoDB Aggregation Pipeline)
  useEffect(() => {
    if (activeTab === 'profile' && user?.user_id) {
      axios.get(`http://localhost:3001/api/user-analytics/${user.user_id}`)
        .then(res => setPostAnalytics(res.data))
        .catch(err => console.error("Analytics Fetch Error:", err));
    }
  }, [activeTab, user?.user_id]);

  const handleCreatePost = async () => {
      if (!newPostContent.trim() && !imagePreview) return;
      try {
          const payload = {
              userId: user.user_id,
              authorName: `${user.first_name} ${user.last_name}`,
              authorHeadline: user.company_name || 'Employer',
              content: newPostContent,
              media: imagePreview ? [imagePreview] : []
          };
          const res = await axios.post('http://localhost:3001/api/posts', payload);
          if(res.data.success) {
              setPosts([res.data.post, ...posts]);
              setNewPostContent('');
              setImagePreview(null);
              toast.success("Post published!");
          }
      } catch (err) {
          console.error("Error creating post", err);
          toast.error("Failed to publish post");
      }
  };

  const reloadJobs = async () => {
    const jobRes = await axios.get(
      `http://localhost:3001/api/employer/graph-jobs/${user.user_id}`,
    );
    setJobs(jobRes.data);
  };

  const handleDeleteJob = async (id) => {
    if (
      !window.confirm(
        "Are you sure? This will delete the job and all Graph applications attached to it.",
      )
    )
      return;
    await axios.delete(`http://localhost:3001/api/graph-jobs/${id}`);
    reloadJobs();
    toast.success("Job deleted!");
  };

  const openModal = (job = null) => {
    if (job) {
      setEditingJob(job);
      setFormData({
        jobTitle: job.job_title || "",
        description: job.job_description || "",
        location: job.location || "",
        minSalary: job.salary_min || "",
        maxSalary: job.salary_max || "",
        type: job.employment_type || "Full-time",
        remote: job.remote_type || "On-site",
        maxApplications: job.max_applications || "",
        lastDateToApply: job.last_date_to_apply || "",
      });
    } else {
      setEditingJob(null);
      setFormData({
        jobTitle: "",
        description: "",
        location: "",
        minSalary: "",
        maxSalary: "",
        type: "Full-time",
        remote: "On-site",
        maxApplications: "",
        lastDateToApply: "",
      });
    }
    setShowModal(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        userId: user.user_id,
        companyName: user?.company_name || "My Company",
      };

      if (editingJob) {
        await axios.put(
          `http://localhost:3001/api/graph-jobs/${editingJob.job_id}`,
          payload,
        );
      } else {
        await axios.post("http://localhost:3001/api/graph-jobs", payload);
      }
      setShowModal(false);
      reloadJobs();
      setActiveTab("jobs");
      toast.success(editingJob ? "Job updated!" : "Job posted successfully!");
    } catch (err) {
      toast.error("Error saving job");
    }
  };

const handleStatusUpdate = async (
    applicationId,
    candidateId,
    jobId,
    newStatus,
  ) => {
    try {
      await axios.post("http://localhost:3001/api/employer/update-status", {
        applicationId: applicationId,
        candidateId: candidateId,
        jobId: jobId,
        status: newStatus,
      });

      // 🌟 BUG FIX: Uniquely identify the exact row using Candidate ID + Job ID
      setApplicants((prev) =>
        prev.map((app) => {
          const currentCId = app.candidateId || app.user_id || app.seeker_id;
          const currentJId = app.jobId || app.job_id;
          
          const isExactMatch = 
            (applicationId && (app.application_id === applicationId || app.applicationId === applicationId)) ||
            (currentCId === candidateId && currentJId === jobId);

          return isExactMatch ? { ...app, status: newStatus } : app;
        }),
      );

      // Refresh the Jobs to instantly update the "Active • X Applicants" count!
      reloadJobs();
      toast.success("Status updated!");
    } catch (err) {
      console.error("Failed to update status");
      toast.error("Failed to update status");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    if (setUser) setUser(null);
    navigate("/login");
  };

  return (
    <div className="min-h-screen font-sans bg-[#F3F2EF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col items-start justify-between gap-4 mb-6 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your job postings and candidate pipeline.
            </p>
          </div>
          {activeTab === "jobs" && (
            <button
              onClick={() => openModal()}
              className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-white transition-all rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover"
            >
              <Plus size={18} /> Post a Job
            </button>
          )}
        </div>

        {/* --- TABS --- */}
        <div className="bg-white border border-gray-200 shadow-sm rounded-t-xl mb-0">
          <div className="flex gap-6 px-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('applicants')}
              className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'applicants' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
            >
              <Users size={18} /> Candidates
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'jobs' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
            >
              <Briefcase size={18} /> Manage Jobs
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'profile' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
            >
              <ImageIcon size={18} /> Feed
            </button>
            <button
              onClick={() => setActiveTab('company')}
              className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'company' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
            >
              <Building2 size={18} /> Company Profile
            </button>
          </div>
        </div>

        <div className="bg-white border border-gray-200 shadow-sm rounded-b-xl border-t-0">
          {loading ? (
            <div className="py-20 font-medium text-center text-gray-500">
              Loading workspace...
            </div>
          ) : (
            <>
              {/* APPLICANTS TAB */}
              {activeTab === "applicants" && (
                <div>
                  <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold text-gray-900">
                        Candidate Applications
                        <span className="ml-2 text-xs font-bold text-gray-400">({applicants.length} total)</span>
                      </h2>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setShowAnalytics(v => !v)} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full border transition-colors ${showAnalytics ? 'bg-purple-600 text-white border-purple-600' : 'text-purple-600 border-purple-300 hover:bg-purple-50'}`}>
                          <BarChart2 size={14}/> Analytics
                        </button>
                        <button onClick={() => setShowAppFilter(v => !v)} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full border transition-colors ${showAppFilter ? 'bg-brand-primary text-white border-brand-primary' : 'text-brand-primary border-blue-300 hover:bg-blue-50'}`}>
                          <SlidersHorizontal size={14}/> Filter
                        </button>
                      </div>
                    </div>
                    <div className="relative">
                      <Search size={15} className="absolute left-3 top-2.5 text-gray-400"/>
                      <input type="text" value={appSearch} onChange={e => setAppSearch(e.target.value)} placeholder="Search by candidate name, email or role..." className="w-full py-2 pl-9 pr-8 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:border-brand-primary transition"/>
                      {appSearch && <button onClick={() => setAppSearch('')} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"><X size={13}/></button>}
                    </div>
                    {showAppFilter && (
                      <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
                        <div>
                          <label className="block mb-1 text-[10px] font-bold text-gray-500 uppercase">Status</label>
                          <select value={appStatus} onChange={e => setAppStatus(e.target.value)} className="pl-3 pr-6 py-1.5 text-sm font-semibold bg-white border border-gray-200 rounded-lg outline-none focus:border-brand-primary cursor-pointer">
                            {['ALL','SUBMITTED','INTERVIEW','ACCEPTED','REJECTED'].map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block mb-1 text-[10px] font-bold text-gray-500 uppercase">Sort By</label>
                          <select value={appSort} onChange={e => setAppSort(e.target.value)} className="pl-3 pr-6 py-1.5 text-sm font-semibold bg-white border border-gray-200 rounded-lg outline-none focus:border-brand-primary cursor-pointer">
                            <option value="default">Default</option>
                            <option value="score_high">Match: High to Low</option>
                            <option value="score_low">Match: Low to High</option>
                            <option value="status">By Status Priority</option>
                          </select>
                        </div>
                        {(appStatus !== 'ALL' || appSort !== 'default') && <button onClick={() => { setAppStatus('ALL'); setAppSort('default'); }} className="self-end text-xs font-bold text-red-500 hover:underline">Clear</button>}
                      </div>
                    )}
                    {showAnalytics && (() => {
                      const sg = { SUBMITTED:0, INTERVIEW:0, ACCEPTED:0, HIRED:0, REJECTED:0 };
                      applicants.forEach(a => { const s=(a.status||'SUBMITTED').toUpperCase(); if(sg[s]!==undefined) sg[s]++; });
                      const tot = applicants.length || 1;
                      const hi = applicants.filter(a=>(a.matchScore??a.match_score??0)>=80).length;
                      const mi = applicants.filter(a=>{ const s=a.matchScore??a.match_score??0; return s>=50&&s<80;}).length;
                      const lo = applicants.filter(a=>(a.matchScore??a.match_score??0)<50).length;
                      return (
                        <div className="border-t border-gray-100 pt-3">
                          <h3 className="mb-2 text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1"><TrendingUp size={13} className="text-brand-primary"/> Analytics</h3>
                          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 mb-3">
                            {[{l:'Total',v:applicants.length,c:'text-gray-900',b:'bg-white'},{l:'Interviews',v:sg.INTERVIEW,c:'text-purple-700',b:'bg-purple-50'},{l:'Hired',v:sg.HIRED+sg.ACCEPTED,c:'text-green-700',b:'bg-green-50'},{l:'Rejected',v:sg.REJECTED,c:'text-red-700',b:'bg-red-50'}].map(card=>(
                              <div key={card.l} className={`${card.b} border border-gray-200 rounded-xl p-3 text-center`}>
                                <div className={`text-2xl font-bold ${card.c}`}>{card.v}</div>
                                <div className="text-[10px] font-semibold text-gray-500">{card.l}</div>
                              </div>
                            ))}
                          </div>
                          <p className="mb-1 text-[10px] font-bold text-gray-500 uppercase">Hiring Funnel</p>
                          {[{l:'Applied',n:sg.SUBMITTED,c:'bg-yellow-400'},{l:'Interview',n:sg.INTERVIEW,c:'bg-purple-500'},{l:'Hired',n:sg.HIRED+sg.ACCEPTED,c:'bg-green-500'},{l:'Rejected',n:sg.REJECTED,c:'bg-red-400'}].map(bar=>(
                            <div key={bar.l} className="flex items-center gap-2 mb-1.5">
                              <span className="text-xs font-semibold text-gray-600 shrink-0 w-16">{bar.l}</span>
                              <div className="flex-1 bg-gray-200 rounded-full h-2.5 overflow-hidden"><div className={`h-2.5 rounded-full ${bar.c}`} style={{width:`${Math.round(bar.n/tot*100)}%`}}/></div>
                              <span className="text-xs font-bold text-gray-700 w-5 text-right">{bar.n}</span>
                            </div>
                          ))}
                          <p className="mt-3 mb-1 text-[10px] font-bold text-gray-500 uppercase">Match Scores</p>
                          <div className="flex gap-2">
                            {[{l:'High 80%+',n:hi,c:'bg-green-500',t:'text-green-700',b:'bg-green-50'},{l:'Mid 50-79%',n:mi,c:'bg-blue-500',t:'text-blue-700',b:'bg-blue-50'},{l:'Low <50%',n:lo,c:'bg-gray-400',t:'text-gray-600',b:'bg-gray-100'}].map(seg=>(
                              <div key={seg.l} className={`flex-1 rounded-xl p-2 text-center ${seg.b} border border-gray-200`}>
                                <div className={`text-xl font-bold ${seg.t}`}>{seg.n}</div>
                                <div className="text-[10px] font-semibold text-gray-500">{seg.l}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-xs font-bold tracking-wider text-gray-500 uppercase border-b border-gray-200 bg-gray-50/50">
                          <th className="px-6 py-4">Candidate</th>
                          <th className="px-6 py-4">Role</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-center">Match Score</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {(() => {
                            let displayApps = applicants.filter(app => {
                              const name = `${app.first_name||''} ${app.last_name||''} ${app.email||''}`.toLowerCase();
                              const role = (app.job_title||app.role||'').toLowerCase();
                              const matchQ = !appSearch || name.includes(appSearch.toLowerCase()) || role.includes(appSearch.toLowerCase());
                              const s = (app.status||'SUBMITTED').toUpperCase();
                              const matchS = appStatus==='ALL'||s===appStatus||(appStatus==='ACCEPTED'&&s==='HIRED');
                              return matchQ && matchS;
                            });
                            if(appSort==='score_high') displayApps=[...displayApps].sort((a,b)=>(b.matchScore??b.match_score??0)-(a.matchScore??a.match_score??0));
                            else if(appSort==='score_low') displayApps=[...displayApps].sort((a,b)=>(a.matchScore??a.match_score??0)-(b.matchScore??b.match_score??0));
                            else if(appSort==='status'){const O=['INTERVIEW','ACCEPTED','HIRED','SUBMITTED','REJECTED'];displayApps=[...displayApps].sort((a,b)=>O.indexOf((a.status||'SUBMITTED').toUpperCase())-O.indexOf((b.status||'SUBMITTED').toUpperCase()));}
                            return displayApps.length === 0 ? (
                              <tr><td colSpan="5" className="py-12 font-medium text-center text-gray-500">
                                {appSearch||appStatus!=='ALL' ? 'No candidates match your search/filter.' : 'No applications received yet.'}
                                {(appSearch||appStatus!=='ALL')&&<button onClick={()=>{setAppSearch('');setAppStatus('ALL');}} className="ml-2 text-xs text-brand-primary underline">Clear</button>}
                              </td></tr>
                            ) : displayApps.map((app, idx) => {
                            const score =
                              app.matchScore !== undefined
                                ? app.matchScore
                                : app.match_score;
                            const statusStr = (
                              app.status || "SUBMITTED"
                            ).toUpperCase();
                            return (
                              <tr
                                key={idx}
                                className="transition-colors hover:bg-gray-50/50 group"
                              >
                                <td className="px-6 py-4">
                                  <div className="font-bold text-gray-900 cursor-pointer hover:text-brand-primary hover:underline">
                                    {app.first_name
                                      ? `${app.first_name} ${app.last_name}`
                                      : `Candidate ID: ${app.candidateId || app.application_id}`}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {app.email || "View Profile"}
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm font-semibold text-gray-800">
                                    {app.job_title || app.role}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <span
                                    className={`px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase border rounded-full
                                                      ${
                                                        statusStr ===
                                                          "ACCEPTED" ||
                                                        statusStr === "HIRED"
                                                          ? "bg-green-100 text-green-800 border-green-200"
                                                          : statusStr ===
                                                              "REJECTED"
                                                            ? "bg-red-100 text-red-800 border-red-200"
                                                            : statusStr ===
                                                                "INTERVIEW"
                                                              ? "bg-purple-100 text-purple-800 border-purple-200"
                                                              : "bg-yellow-100 text-yellow-800 border-yellow-200"
                                                      }`}
                                  >
                                    {statusStr}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                  {score !== undefined && score !== null ? (
                                    <span
                                      className={`px-3 py-1 text-sm font-bold rounded-full ${
                                        score >= 80
                                          ? "bg-green-100 text-green-800 border border-green-200"
                                          : score >= 50
                                            ? "bg-blue-100 text-blue-800 border border-blue-200"
                                            : "bg-gray-100 text-gray-600 border border-gray-200"
                                      }`}
                                    >
                                      {score}% Match
                                    </span>
                                  ) : (
                                    <span className="text-xs font-semibold text-gray-400">
                                      N/A
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-4">
    <div className="flex items-center justify-end gap-2">
        <button 
            onClick={() => {
                const cId = app.candidateId || app.user_id || app.seeker_id;
                const jId = app.jobId || app.job_id;
                if (!cId) alert("Error: Candidate ID is missing from database response!");
                handleStatusUpdate(app.application_id || app.applicationId, cId, jId, 'INTERVIEW');
            }} 
            className="px-4 py-1.5 text-xs font-bold text-brand-primary transition-colors border border-brand-primary rounded-full hover:bg-blue-50"
        >
            Interview
        </button>

        <button 
            onClick={() => {
                // 🌟 Bulletproof ID grabber!
                const cId = app.candidateId || app.user_id || app.seeker_id;
                const jId = app.jobId || app.job_id;
                if (!cId) alert("Error: Candidate ID is missing from database response!");
                handleStatusUpdate(app.application_id || app.applicationId, cId, jId, 'HIRED');
            }} 
            className="px-4 py-1.5 text-xs font-bold text-green-700 transition-colors border border-green-600 rounded-full hover:bg-green-50"
        >
            Hire
        </button>

        <button 
            onClick={() => {
                const cId = app.candidateId || app.user_id || app.seeker_id;
                const jId = app.jobId || app.job_id;
                handleStatusUpdate(app.application_id || app.applicationId, cId, jId, 'REJECTED');
            }} 
            className="p-1.5 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-red-500"
        >
            <X size={16} />
        </button>
    </div>
</td>
                              </tr>
                            );
                          });})()}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* JOBS TAB */}
              {activeTab === "jobs" && (
                <div className="p-6">
                  <div className="grid gap-4">
                    {jobs.map((job) => (
                      <div
                        key={job.job_id}
                        className="flex items-start justify-between p-5 transition-shadow bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md"
                      >
                        <div className="flex gap-4">
                          <div className="flex items-center justify-center w-12 h-12 text-xl font-bold bg-gray-100 border border-gray-200 rounded-lg text-brand-primary shrink-0">
                            {job.job_title?.charAt(0) || "J"}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold leading-tight text-gray-900 cursor-pointer hover:text-brand-primary hover:underline">
                              {job.job_title}
                            </h3>
                            <div className="flex items-center gap-3 mt-1.5 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <MapPin size={14} />{" "}
                                {job.location || "Anywhere"} ({job.remote_type})
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <DollarSign size={14} />{" "}
                                {job.salary_min
                                  ? `₹${(job.salary_min / 100000).toFixed(1)}L`
                                  : "N/A"}{" "}
                                -{" "}
                                {job.salary_max
                                  ? `₹${(job.salary_max / 100000).toFixed(1)}L`
                                  : "N/A"}
                              </span>
                              <span>•</span>
                              <span>
                                Posted{" "}
                                {new Date(job.posted_date).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 mt-2.5">
                              {/* 🌟 FIX: Dynamic Applicant Count from Neo4j! */}
                              <div className="text-xs font-bold tracking-wider text-green-700 uppercase">
                                Active • {job.applicant_count || 0} Applicants
                              </div>
                              {job.last_date_to_apply && (
                                <div className="flex items-center gap-1 text-xs font-semibold text-red-600">
                                  <Calendar size={12} /> Closes{" "}
                                  {new Date(
                                    job.last_date_to_apply,
                                  ).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => openModal(job)}
                            className="p-2 text-gray-500 transition border border-transparent rounded-full hover:bg-gray-100 hover:border-gray-200"
                          >
                            <Pencil size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteJob(job.job_id)}
                            className="p-2 text-gray-500 transition border border-transparent rounded-full hover:bg-red-50 hover:text-red-600 hover:border-red-100"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {jobs.length === 0 && (
                      <div className="py-16 text-center border-2 border-gray-200 border-dashed rounded-xl bg-gray-50">
                        <Building2
                          size={48}
                          className="mx-auto mb-4 text-gray-300"
                        />
                        <div className="mb-1 text-lg font-bold text-gray-900">
                          No active jobs
                        </div>
                        <p className="text-sm font-medium text-gray-500">
                          Post a job to start receiving applications.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PROFILE TAB */}
              {activeTab === "profile" && (
                <div className="bg-gray-50/30 p-6 rounded-b-xl border-t border-gray-100">
                  <div className="flex flex-col lg:flex-row gap-6 items-start">
                      {/* Left Sidebar: Employer Profile Card */}
                      <div className="w-full lg:w-1/3 flex flex-col gap-4">
                          <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm text-center">
                              <div className="flex items-center justify-center w-24 h-24 mx-auto mb-4 text-4xl font-bold bg-brand-primary text-white rounded-full shadow-inner ring-4 ring-blue-50">
                                  {user?.first_name?.charAt(0) || 'E'}
                              </div>
                              <h2 className="text-xl font-bold text-gray-900">{user?.first_name} {user?.last_name}</h2>
                              <div className="inline-block mt-2 px-3 py-1 text-xs font-bold tracking-wider text-brand-primary uppercase bg-blue-50 border border-blue-100 rounded-full">
                                  {user?.company_name || 'Employer'}
                              </div>
                              <p className="text-sm font-medium text-gray-500 mt-4 px-2 tracking-wide truncate">{user?.email}</p>
                          </div>

                          {/* 🌟 NEW: Feed Insights (Powered by MongoDB Aggregation) */}
                          <div className="p-5 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-lg text-white">
                              <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2 opacity-90">
                                  <TrendingUp size={14}/> Feed Insights
                              </h3>
                              <div className="grid grid-cols-2 gap-4">
                                  <div className="bg-white/10 backdrop-blur-md rounded-lg p-3 border border-white/10">
                                      <div className="text-xl font-bold">{postAnalytics.totalPosts || 0}</div>
                                      <div className="text-[10px] uppercase font-bold opacity-70">Total Posts</div>
                                  </div>
                                  <div className="bg-white/10 backdrop-blur-md rounded-lg p-3 border border-white/10">
                                      <div className="text-base font-bold">{(postAnalytics.avgLikes || 0).toFixed(1)}</div>
                                      <div className="text-[10px] uppercase font-bold opacity-70">Avg. Likes</div>
                                  </div>
                                  <div className="bg-white/10 backdrop-blur-md rounded-lg p-3 border border-white/10 col-span-2">
                                      <div className="text-base font-bold">{postAnalytics.totalComments || 0}</div>
                                      <div className="text-[10px] uppercase font-bold opacity-70 flex items-center justify-between w-full">
                                          <span>Total Engagement (Comments)</span>
                                          <div className="flex -space-x-1">
                                              {[1,2,3].map(i => <div key={i} className="w-4 h-4 rounded-full border border-white/20 bg-white/10 flex items-center justify-center text-[8px] tracking-tighter">?</div>)}
                                          </div>
                                      </div>
                                  </div>
                              </div>
                              <div className="mt-4 pt-3 border-t border-white/10 text-[10px] font-medium opacity-60 flex items-center gap-1.5 italic">
                                  <BarChart2 size={10}/> Powered by MongoDB Aggregation Pipelines
                              </div>
                          </div>
                      </div>

                      {/* Right Feed Area */}
                      <div className="w-full lg:w-2/3 flex flex-col gap-4">
                          {/* Post Creation Input */}
                          <div className="p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                              <div className="flex gap-3">
                                  <div className="flex items-center justify-center w-10 h-10 text-lg font-bold text-white rounded-full bg-brand-primary shrink-0 shadow-sm">
                                     {user?.first_name?.charAt(0) || 'E'}
                                  </div>
                                  <div className="flex-1 border flex flex-col gap-2 border-gray-200 rounded-xl p-3 bg-gray-50 focus-within:bg-white focus-within:border-brand-primary transition-all focus-within:ring-2 ring-brand-primary/20">
                                      <textarea 
                                          className="w-full text-sm resize-none outline-none placeholder-gray-500 bg-transparent" 
                                          placeholder="Share a company update or hiring news..."
                                          rows="3"
                                          value={newPostContent}
                                          onChange={e => setNewPostContent(e.target.value)}
                                      ></textarea>
                                      {imagePreview && (
                                          <div className="relative mt-2 overflow-hidden border border-gray-200 rounded-lg">
                                              <img src={imagePreview} alt="Preview" className="object-cover w-full shadow-sm max-h-72" />
                                              <button onClick={() => setImagePreview(null)} className="absolute p-1.5 text-white transition bg-black rounded-full top-2 right-2 bg-opacity-60 hover:bg-opacity-80"><X size={16} /></button>
                                          </div>
                                      )}
                                  </div>
                              </div>
                              <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100">
                                   <div className="flex gap-2">
                                       <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
                                       <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold text-gray-600 transition-colors rounded-full hover:bg-gray-100">
                                           <ImageIcon size={18} className="text-blue-500"/> Photo
                                       </button>
                                   </div>
                                   <button 
                                       onClick={handleCreatePost}
                                       className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white transition-all rounded-full bg-brand-primary hover:bg-brand-hover shadow-sm disabled:opacity-50"
                                       disabled={!newPostContent.trim() && !imagePreview}
                                   >
                                       <Send size={16} className="-ml-1" /> Post
                                   </button>
                              </div>
                          </div>

                          {/* Feed */}
                          <div className="flex flex-col gap-4">
                              {posts.length === 0 ? (
                                  <div className="py-12 bg-white border border-gray-200 shadow-sm rounded-xl text-center text-gray-500 font-medium">No updates available in the feed.</div>
                              ) : (
                                  posts.map(post => (
                                      <PostCard key={post._id} post={post} currentUser={user} />
                                  ))
                              )}
                          </div>
                      </div>
                  </div>
                </div>
              )}

              {/* COMPANY PROFILE TAB */}
              {activeTab === "company" && (
                <div className="p-6">
                  <CompanyProfile userId={user.user_id} companyData={user} />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* --- MODAL (CREATE/EDIT) --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg my-8 bg-white border border-gray-200 shadow-2xl rounded-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">
                {editingJob ? "Edit Job" : "Create Job"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="p-6 space-y-4">
              <div>
                <label className="block mb-1.5 text-sm font-bold text-gray-700">
                  Job Title
                </label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                  value={formData.jobTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, jobTitle: e.target.value })
                  }
                  placeholder="e.g. Senior React Developer"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1.5 text-sm font-bold text-gray-700">
                    Location
                  </label>
                  <input
                    required
                    type="text"
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    placeholder="e.g. Bengaluru"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-sm font-bold text-gray-700">
                    Work Mode
                  </label>
                  <select
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                    value={formData.remote}
                    onChange={(e) =>
                      setFormData({ ...formData, remote: e.target.value })
                    }
                  >
                    <option value="On-site">On-Site</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1.5 text-sm font-bold text-gray-700">
                    Employment Type
                  </label>
                  <select
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1.5 text-sm font-bold text-gray-700">
                    Requirements Count
                  </label>
                  <div className="relative">
                    <Target
                      size={14}
                      className="absolute text-gray-400 left-3 top-3.5"
                    />
                    <input
                      required
                      type="number"
                      className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                      value={formData.maxApplications}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          maxApplications: e.target.value,
                        })
                      }
                      placeholder="e.g. 5 openings"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1.5 text-sm font-bold text-gray-700">
                    Min Salary (₹)
                  </label>
                  <input
                    required
                    type="number"
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                    value={formData.minSalary}
                    onChange={(e) =>
                      setFormData({ ...formData, minSalary: e.target.value })
                    }
                    placeholder="500000"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-sm font-bold text-gray-700">
                    Max Salary (₹)
                  </label>
                  <input
                    required
                    type="number"
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                    value={formData.maxSalary}
                    onChange={(e) =>
                      setFormData({ ...formData, maxSalary: e.target.value })
                    }
                    placeholder="1200000"
                  />
                </div>
              </div>
              <div>
                <label className="block mb-1.5 text-sm font-bold text-gray-700">
                  Last Date to Apply
                </label>
                <input
                  required
                  type="date"
                  className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                  value={formData.lastDateToApply}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      lastDateToApply: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="block mb-1.5 text-sm font-bold text-gray-700">
                  Description
                </label>
                <textarea
                  required
                  rows="4"
                  className="w-full px-4 py-3 text-sm border border-gray-200 rounded-lg outline-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Describe the role responsibilities..."
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 text-sm font-bold transition-colors border border-gray-300 rounded-full text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-bold text-white transition-colors rounded-full shadow-sm bg-brand-primary hover:bg-brand-hover"
                >
                  {editingJob ? "Save Job" : "Post Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
