
// // // // // // import React, { useEffect, useState } from 'react';
// // // // // // import { useParams, Link, useNavigate } from 'react-router-dom';
// // // // // // import axios from 'axios';
// // // // // // import { 
// // // // // //   ArrowLeft, MapPin, Building2, Clock, DollarSign, 
// // // // // //   ArrowRight, Globe, BarChart, Calendar, Briefcase, Share2, MoreHorizontal 
// // // // // // } from 'lucide-react';

// // // // // // export default function JobDetails() {
// // // // // //   const { id } = useParams(); 
// // // // // //   const navigate = useNavigate();
  
// // // // // //   const [job, setJob] = useState(null);
// // // // // //   const [relatedJobs, setRelatedJobs] = useState([]);
// // // // // //   const [loading, setLoading] = useState(true);
  
// // // // // //   // Apply Logic State
// // // // // //   const [applying, setApplying] = useState(false);
// // // // // //   const [hasApplied, setHasApplied] = useState(false);

// // // // // //   // Get current user from storage
// // // // // //   const user = JSON.parse(localStorage.getItem('user'));

// // // // // //   useEffect(() => {
// // // // // //     window.scrollTo(0, 0);

// // // // // //     const fetchData = async () => {
// // // // // //       try {
// // // // // //         setLoading(true);
// // // // // //         setHasApplied(false); 

// // // // // //         const jobRes = await axios.get(`http://localhost:3001/api/jobs/${id}`);
// // // // // //         setJob(jobRes.data);

// // // // // //         const relatedRes = await axios.get(`http://localhost:3001/api/jobs/${id}/related`);
// // // // // //         setRelatedJobs(relatedRes.data);
// // // // // //       } catch (err) {
// // // // // //         console.error("Error:", err);
// // // // // //       } finally {
// // // // // //         setLoading(false);
// // // // // //       }
// // // // // //     };
    
// // // // // //     if (id) fetchData();
// // // // // //   }, [id]);

// // // // // //   const handleApply = async () => {
// // // // // //     if (!user) {
// // // // // //       alert("Please sign in to apply!");
// // // // // //       navigate('/login');
// // // // // //       return;
// // // // // //     }

// // // // // //     setApplying(true);
// // // // // //     try {
// // // // // //       const res = await axios.post('http://localhost:3001/api/apply', {
// // // // // //         userId: user.user_id,
// // // // // //         jobId: id
// // // // // //       });

// // // // // //       if (res.data.success) {
// // // // // //         setHasApplied(true);
// // // // // //         alert(res.data.message);
// // // // // //       } else {
// // // // // //         alert(res.data.message);
// // // // // //       }
// // // // // //     } catch (err) {
// // // // // //       console.error("Apply Error:", err);
// // // // // //       alert("Failed to submit application.");
// // // // // //     } finally {
// // // // // //       setApplying(false);
// // // // // //     }
// // // // // //   };

// // // // // //   if (loading) return <div className="p-10 text-center text-text-secondary">Loading job details...</div>;
// // // // // //   if (!job) return <div className="p-10 text-center text-text-main">Job not found</div>;

// // // // // //   return (
// // // // // //     <div className="min-h-screen pb-10 font-sans bg-ui-bg">
// // // // // //       {/* NAVBAR */}
// // // // // //       <nav className="sticky top-0 z-10 px-4 mb-6 border-b bg-ui-card border-ui-border">
// // // // // //         <div className="flex items-center justify-between max-w-6xl mx-auto h-14">
// // // // // //           <Link to="/" className="flex items-center gap-1">
// // // // // //             <div className="bg-brand-primary rounded-sm p-0.5">
// // // // // //                 <span className="px-1 text-lg font-bold text-white">ts</span>
// // // // // //             </div>
// // // // // //             <span className="hidden text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
// // // // // //           </Link>
// // // // // //           <div className="flex items-center gap-4 text-sm font-semibold text-text-secondary">
// // // // // //              <Link to="/jobs" className="flex items-center gap-1 hover:text-text-main"><Briefcase size={18}/> Jobs</Link>
// // // // // //           </div>
// // // // // //         </div>
// // // // // //       </nav>

// // // // // //       <div className="grid max-w-6xl grid-cols-1 gap-6 px-4 mx-auto lg:grid-cols-3">
        
// // // // // //         {/* LEFT COLUMN (Job Description) */}
// // // // // //         <div className="space-y-4 lg:col-span-2">
            
// // // // // //             {/* HERO CARD */}
// // // // // //             <div className="p-6 border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // // // //                 <div className="flex items-start justify-between mb-4">
// // // // // //                     <Link to="/jobs" className="inline-flex items-center mb-4 text-sm font-semibold text-text-secondary hover:text-text-main">
// // // // // //                        <ArrowLeft size={16} className="mr-1"/> Back to search
// // // // // //                     </Link>
// // // // // //                 </div>

// // // // // //                 <div className="flex items-start gap-4">
// // // // // //                     {/* Logo */}
// // // // // //                     <div className="flex items-center justify-center w-16 h-16 text-2xl font-bold bg-gray-100 rounded-sm text-brand-primary shrink-0">
// // // // // //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// // // // // //                     </div>
                    
// // // // // //                     <div className="flex-1">
// // // // // //                         <h1 className="text-2xl font-bold leading-tight text-text-main">{job.job_title}</h1>
// // // // // //                         <div className="mt-1 text-sm text-text-main">
// // // // // //                             {job.company_name} · <span className="text-text-secondary">{job.location} ({job.remote_type})</span>
// // // // // //                         </div>
// // // // // //                         <div className="flex items-center gap-2 mt-3 text-xs font-medium text-text-secondary">
// // // // // //                             <span className="flex items-center gap-1"><Briefcase size={14}/> {job.employment_type?.replace('_', ' ')}</span>
// // // // // //                             <span>•</span>
// // // // // //                             <span className="flex items-center gap-1"><Clock size={14}/> Posted {new Date(job.posted_date).toLocaleDateString()}</span>
// // // // // //                             <span>•</span>
// // // // // //                             <span className="text-green-700">{job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L - ₹${(job.salary_max/100000).toFixed(1)}L` : 'Salary N/A'}</span>
// // // // // //                         </div>

// // // // // //                         <div className="flex gap-3 mt-6">
// // // // // //                             <button 
// // // // // //                                 onClick={handleApply}
// // // // // //                                 disabled={applying || hasApplied}
// // // // // //                                 className={`px-6 py-1.5 rounded-full font-bold transition-all text-base flex items-center gap-2
// // // // // //                                 ${hasApplied 
// // // // // //                                     ? 'bg-green-600 text-white cursor-default hover:bg-green-700' 
// // // // // //                                     : 'bg-brand-primary hover:bg-brand-hover text-white'
// // // // // //                                 }`}
// // // // // //                             >
// // // // // //                                 {applying ? 'Applying...' : hasApplied ? 'Applied' : 'Easy Apply'}
// // // // // //                             </button>
// // // // // //                             <button className="px-4 py-1.5 rounded-full border border-brand-primary text-brand-primary font-bold hover:bg-blue-50 transition">
// // // // // //                                 Save
// // // // // //                             </button>
// // // // // //                             <button className="p-2 border rounded-full border-text-secondary text-text-secondary hover:bg-gray-100">
// // // // // //                                 <Share2 size={20}/>
// // // // // //                             </button>
// // // // // //                         </div>
// // // // // //                     </div>
// // // // // //                 </div>
// // // // // //             </div>

// // // // // //             {/* DESCRIPTION CARD */}
// // // // // //             <div className="p-6 border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // // // //                 <h3 className="mb-4 text-lg font-bold text-text-main">About the job</h3>
// // // // // //                 <div className="text-sm leading-relaxed prose whitespace-pre-line text-text-main">
// // // // // //                     {job.job_description}
// // // // // //                 </div>
                
// // // // // //                 <div className="pt-6 mt-8 border-t border-ui-border">
// // // // // //                     <h3 className="mb-3 text-base font-bold text-text-main">Skills you'll need</h3>
// // // // // //                     <div className="flex flex-wrap gap-2">
// // // // // //                         {job.skills && job.skills.map((skill, index) => (
// // // // // //                             <span key={index} className="px-3 py-1 text-sm font-semibold bg-gray-100 border border-gray-200 rounded-full text-text-main">
// // // // // //                                 {skill.skill_name}
// // // // // //                             </span>
// // // // // //                         ))}
// // // // // //                     </div>
// // // // // //                 </div>
// // // // // //             </div>

// // // // // //         </div>

// // // // // //         {/* RIGHT COLUMN (Widgets) */}
// // // // // //         <div className="space-y-4">
            
// // // // // //             {/* COMPANY CARD */}
// // // // // //             <div className="p-4 border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // // // //                 <h3 className="mb-4 text-base font-bold text-text-main">About the company</h3>
// // // // // //                 <div className="flex items-center gap-3 mb-4">
// // // // // //                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold bg-gray-100 rounded-sm text-brand-primary">
// // // // // //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// // // // // //                     </div>
// // // // // //                     <div>
// // // // // //                         <div className="text-sm font-bold text-text-main">{job.company_name}</div>
// // // // // //                         <div className="text-xs text-text-secondary">{job.industry} · {job.company_size} employees</div>
// // // // // //                     </div>
// // // // // //                 </div>
// // // // // //                 <div className="mb-4 text-sm text-text-secondary line-clamp-3">
// // // // // //                     Leading the industry in tech solutions and innovation. We are committed to building scalable products.
// // // // // //                 </div>
// // // // // //                 {job.website && (
// // // // // //                     <a href={job.website} target="_blank" rel="noreferrer" className="block text-center w-full py-1.5 border border-text-main rounded-full font-bold text-text-main hover:bg-gray-100 transition">
// // // // // //                         Visit website
// // // // // //                     </a>
// // // // // //                 )}
// // // // // //             </div>

// // // // // //             {/* SIMILAR JOBS */}
// // // // // //             <div className="p-4 border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // // // //                 <h3 className="mb-4 text-base font-bold text-text-main">Similar jobs</h3>
// // // // // //                 <div className="space-y-4">
// // // // // //                     {relatedJobs.length === 0 && <div className="text-sm text-text-secondary">No similar jobs found.</div>}
// // // // // //                     {relatedJobs.slice(0, 5).map((relJob) => (
// // // // // //                         <div key={relJob.job_id}>
// // // // // //                             <Link to={`/job/${relJob.job_id}`} className="flex gap-3 group">
// // // // // //                                 <div className="flex items-center justify-center w-10 h-10 font-bold bg-gray-100 rounded-sm text-brand-primary shrink-0">
// // // // // //                                     {relJob.company_name.charAt(0)}
// // // // // //                                 </div>
// // // // // //                                 <div>
// // // // // //                                     <div className="text-sm font-bold leading-tight text-text-main group-hover:underline group-hover:text-brand-primary">
// // // // // //                                         {relJob.job_title}
// // // // // //                                     </div>
// // // // // //                                     <div className="text-xs text-text-main mt-0.5">{relJob.company_name}</div>
// // // // // //                                     <div className="text-xs text-text-secondary mt-0.5">{relJob.location}</div>
// // // // // //                                     <div className="flex items-center gap-1 mt-1 text-xs text-text-secondary">
// // // // // //                                         <Clock size={10}/> {new Date(relJob.posted_date).toLocaleDateString()}
// // // // // //                                     </div>
// // // // // //                                 </div>
// // // // // //                             </Link>
// // // // // //                             <div className="mt-3 border-b border-gray-100"></div>
// // // // // //                         </div>
// // // // // //                     ))}
// // // // // //                 </div>
// // // // // //             </div>

// // // // // //         </div>

// // // // // //       </div>
// // // // // //     </div>
// // // // // //   );
// // // // // // }

// // // // // import React, { useEffect, useState } from 'react';
// // // // // import { useParams, Link, useNavigate } from 'react-router-dom';
// // // // // import axios from 'axios';
// // // // // import { 
// // // // //   ArrowLeft, MapPin, Building2, Clock, DollarSign, 
// // // // //   Globe, BarChart, Calendar, Briefcase, Share2 
// // // // // } from 'lucide-react';

// // // // // export default function JobDetails() {
// // // // //   const { id } = useParams(); 
// // // // //   const navigate = useNavigate();
  
// // // // //   const [job, setJob] = useState(null);
// // // // //   const [relatedJobs, setRelatedJobs] = useState([]);
// // // // //   const [loading, setLoading] = useState(true);
  
// // // // //   // Apply Logic State
// // // // //   const [applying, setApplying] = useState(false);
// // // // //   const [hasApplied, setHasApplied] = useState(false);
// // // // //   const [matchScore, setMatchScore] = useState(null); // NEW: To store the calculated score

// // // // //   // Get current user from storage
// // // // //   const user = JSON.parse(localStorage.getItem('user'));

// // // // //   useEffect(() => {
// // // // //     window.scrollTo(0, 0);

// // // // //     const fetchData = async () => {
// // // // //       try {
// // // // //         setLoading(true);
// // // // //         setHasApplied(false); 
// // // // //         setMatchScore(null);

// // // // //         const jobRes = await axios.get(`http://localhost:3001/api/jobs/${id}`);
// // // // //         setJob(jobRes.data);

// // // // //         const relatedRes = await axios.get(`http://localhost:3001/api/jobs/${id}/related`);
// // // // //         setRelatedJobs(relatedRes.data);
// // // // //       } catch (err) {
// // // // //         console.error("Error:", err);
// // // // //       } finally {
// // // // //         setLoading(false);
// // // // //       }
// // // // //     };
    
// // // // //     if (id) fetchData();
// // // // //   }, [id]);

// // // // //   const handleApply = async () => {
// // // // //     if (!user) {
// // // // //       alert("Please sign in to apply!");
// // // // //       navigate('/login');
// // // // //       return;
// // // // //     }

// // // // //     setApplying(true);
// // // // //     try {
// // // // //       const res = await axios.post('http://localhost:3001/api/apply', {
// // // // //         userId: user.user_id,
// // // // //         jobId: id
// // // // //       });

// // // // //       if (res.data.success) {
// // // // //         setHasApplied(true);
// // // // //         setMatchScore(res.data.score); // Save the score returned from PostgreSQL
// // // // //         alert(res.data.message); // Will show the "Match Score: X%" message
// // // // //       } else {
// // // // //         alert(res.data.message);
// // // // //       }
// // // // //     } catch (err) {
// // // // //       console.error("Apply Error:", err);
// // // // //       // Catch the specific PostgreSQL Trigger Error
// // // // //       if (err.response && err.response.data && err.response.data.message) {
// // // // //          alert(err.response.data.message); 
// // // // //       } else {
// // // // //          alert("Failed to submit application.");
// // // // //       }
// // // // //     } finally {
// // // // //       setApplying(false);
// // // // //     }
// // // // //   };

// // // // //   if (loading) return <div className="p-10 text-center text-text-secondary">Loading job details...</div>;
// // // // //   if (!job) return <div className="p-10 text-center text-text-main">Job not found</div>;

// // // // //   // NEW: Check if job is closed based on status
// // // // //   const isClosed = job.status === 'closed';

// // // // //   return (
// // // // //     <div className="min-h-screen pb-10 font-sans bg-ui-bg">
// // // // //       {/* NAVBAR */}
// // // // //       <nav className="sticky top-0 z-10 px-4 mb-6 border-b bg-ui-card border-ui-border">
// // // // //         <div className="flex items-center justify-between max-w-6xl mx-auto h-14">
// // // // //           <Link to="/" className="flex items-center gap-1">
// // // // //             <div className="bg-brand-primary rounded-sm p-0.5">
// // // // //                 <span className="px-1 text-lg font-bold text-white">ts</span>
// // // // //             </div>
// // // // //             <span className="hidden text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
// // // // //           </Link>
// // // // //           <div className="flex items-center gap-4 text-sm font-semibold text-text-secondary">
// // // // //              <Link to="/jobs" className="flex items-center gap-1 hover:text-text-main"><Briefcase size={18}/> Jobs</Link>
// // // // //           </div>
// // // // //         </div>
// // // // //       </nav>

// // // // //       <div className="grid max-w-6xl grid-cols-1 gap-6 px-4 mx-auto lg:grid-cols-3">
        
// // // // //         {/* LEFT COLUMN (Job Description) */}
// // // // //         <div className="space-y-4 lg:col-span-2">
            
// // // // //             {/* HERO CARD */}
// // // // //             <div className="p-6 border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // // //                 <div className="flex items-start justify-between mb-4">
// // // // //                     <Link to="/jobs" className="inline-flex items-center mb-4 text-sm font-semibold text-text-secondary hover:text-text-main">
// // // // //                        <ArrowLeft size={16} className="mr-1"/> Back to search
// // // // //                     </Link>
// // // // //                 </div>

// // // // //                 <div className="flex items-start gap-4">
// // // // //                     {/* Logo */}
// // // // //                     <div className="flex items-center justify-center w-16 h-16 text-2xl font-bold bg-gray-100 rounded-sm text-brand-primary shrink-0">
// // // // //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// // // // //                     </div>
                    
// // // // //                     <div className="flex-1">
// // // // //                         <h1 className="text-2xl font-bold leading-tight text-text-main">{job.job_title}</h1>
// // // // //                         <div className="mt-1 text-sm text-text-main">
// // // // //                             {job.company_name} · <span className="text-text-secondary">{job.location} ({job.remote_type})</span>
// // // // //                         </div>
// // // // //                         <div className="flex items-center gap-2 mt-3 text-xs font-medium text-text-secondary">
// // // // //                             <span className="flex items-center gap-1"><Briefcase size={14}/> {job.employment_type?.replace('_', ' ')}</span>
// // // // //                             <span>•</span>
// // // // //                             <span className="flex items-center gap-1"><Clock size={14}/> Posted {new Date(job.posted_date).toLocaleDateString()}</span>
// // // // //                             <span>•</span>
// // // // //                             <span className="text-green-700">{job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L - ₹${(job.salary_max/100000).toFixed(1)}L` : 'Salary N/A'}</span>
// // // // //                         </div>

// // // // //                         <div className="flex items-center gap-3 mt-6">
// // // // //                             <button 
// // // // //                                 onClick={handleApply}
// // // // //                                 disabled={applying || hasApplied || isClosed}
// // // // //                                 className={`px-6 py-1.5 rounded-full font-bold transition-all text-base flex items-center gap-2
// // // // //                                 ${hasApplied 
// // // // //                                     ? 'bg-green-600 text-white cursor-default hover:bg-green-700' 
// // // // //                                     : isClosed
// // // // //                                     ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
// // // // //                                     : 'bg-brand-primary hover:bg-brand-hover text-white'
// // // // //                                 }`}
// // // // //                             >
// // // // //                                 {isClosed ? 'Closed' : applying ? 'Applying...' : hasApplied ? 'Applied' : 'Easy Apply'}
// // // // //                             </button>
// // // // //                             <button className="px-4 py-1.5 rounded-full border border-brand-primary text-brand-primary font-bold hover:bg-blue-50 transition">
// // // // //                                 Save
// // // // //                             </button>
                            
// // // // //                             {/* NEW: Display the match score if applied successfully */}
// // // // //                             {matchScore !== null && (
// // // // //                                 <span className="px-3 py-1 text-sm font-bold text-green-700 bg-green-100 rounded-full">
// // // // //                                    Match Score: {matchScore}%
// // // // //                                 </span>
// // // // //                             )}
// // // // //                         </div>
// // // // //                     </div>
// // // // //                 </div>
// // // // //             </div>

// // // // //             {/* DESCRIPTION CARD */}
// // // // //             <div className="p-6 border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // // //                 <h3 className="mb-4 text-lg font-bold text-text-main">About the job</h3>
// // // // //                 <div className="text-sm leading-relaxed prose whitespace-pre-line text-text-main">
// // // // //                     {job.job_description}
// // // // //                 </div>
                
// // // // //                 <div className="pt-6 mt-8 border-t border-ui-border">
// // // // //                     <h3 className="mb-3 text-base font-bold text-text-main">Skills you'll need</h3>
// // // // //                     <div className="flex flex-wrap gap-2">
// // // // //                         {job.skills && job.skills.map((skill, index) => (
// // // // //                             <span key={index} className="px-3 py-1 text-sm font-semibold bg-gray-100 border border-gray-200 rounded-full text-text-main">
// // // // //                                 {skill.skill_name}
// // // // //                             </span>
// // // // //                         ))}
// // // // //                     </div>
// // // // //                 </div>
// // // // //             </div>
// // // // //         </div>

// // // // //         {/* RIGHT COLUMN (Widgets) */}
// // // // //         <div className="space-y-4">
// // // // //             {/* COMPANY CARD */}
// // // // //             <div className="p-4 border rounded-lg shadow-sm bg-ui-card border-ui-border">
// // // // //                 <h3 className="mb-4 text-base font-bold text-text-main">About the company</h3>
// // // // //                 <div className="flex items-center gap-3 mb-4">
// // // // //                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold bg-gray-100 rounded-sm text-brand-primary">
// // // // //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// // // // //                     </div>
// // // // //                     <div>
// // // // //                         <div className="text-sm font-bold text-text-main">{job.company_name}</div>
// // // // //                         <div className="text-xs text-text-secondary">{job.industry} · {job.company_size} employees</div>
// // // // //                     </div>
// // // // //                 </div>
// // // // //                 <div className="mb-4 text-sm text-text-secondary line-clamp-3">
// // // // //                     Leading the industry in tech solutions and innovation. We are committed to building scalable products.
// // // // //                 </div>
// // // // //                 {job.website && (
// // // // //                     <a href={job.website} target="_blank" rel="noreferrer" className="block text-center w-full py-1.5 border border-text-main rounded-full font-bold text-text-main hover:bg-gray-100 transition">
// // // // //                         Visit website
// // // // //                     </a>
// // // // //                 )}
// // // // //             </div>
// // // // //         </div>

// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }
// // // // import React, { useEffect, useState } from 'react';
// // // // import { useParams, Link, useNavigate } from 'react-router-dom';
// // // // import axios from 'axios';
// // // // import { 
// // // //   ArrowLeft, MapPin, Building2, Clock, DollarSign, 
// // // //   Globe, BarChart, Calendar, Briefcase, Share2 
// // // // } from 'lucide-react';

// // // // export default function JobDetails() {
// // // //   const { id } = useParams(); 
// // // //   const navigate = useNavigate();
  
// // // //   const [job, setJob] = useState(null);
// // // //   const [relatedJobs, setRelatedJobs] = useState([]);
// // // //   const [loading, setLoading] = useState(true);
  
// // // //   // Apply Logic State
// // // //   const [applying, setApplying] = useState(false);
// // // //   const [hasApplied, setHasApplied] = useState(false);
// // // //   const [matchScore, setMatchScore] = useState(null);

// // // //   const user = JSON.parse(localStorage.getItem('user'));

// // // //   useEffect(() => {
// // // //     window.scrollTo(0, 0);

// // // //     const fetchData = async () => {
// // // //       try {
// // // //         setLoading(true);
// // // //         setHasApplied(false); 
// // // //         setMatchScore(null);

// // // //         const jobRes = await axios.get(`http://localhost:3001/api/jobs/${id}`);
// // // //         setJob(jobRes.data);

// // // //         const relatedRes = await axios.get(`http://localhost:3001/api/jobs/${id}/related`);
// // // //         setRelatedJobs(relatedRes.data);
// // // //       } catch (err) {
// // // //         console.error("Error:", err);
// // // //       } finally {
// // // //         setLoading(false);
// // // //       }
// // // //     };
    
// // // //     if (id) fetchData();
// // // //   }, [id]);

// // // //   const handleApply = async () => {
// // // //     if (!user) {
// // // //       alert("Please sign in to apply!");
// // // //       navigate('/login');
// // // //       return;
// // // //     }

// // // //     setApplying(true);
// // // //     try {
// // // //       const res = await axios.post('http://localhost:3001/api/apply', {
// // // //         userId: user.user_id,
// // // //         jobId: id
// // // //       });

// // // //       if (res.data.success) {
// // // //         setHasApplied(true);
// // // //         setMatchScore(res.data.score);
// // // //         alert(res.data.message);
// // // //       } else {
// // // //         alert(res.data.message);
// // // //       }
// // // //     } catch (err) {
// // // //       console.error("Apply Error:", err);
// // // //       if (err.response && err.response.data && err.response.data.message) {
// // // //          alert(err.response.data.message); 
// // // //       } else {
// // // //          alert("Failed to submit application.");
// // // //       }
// // // //     } finally {
// // // //       setApplying(false);
// // // //     }
// // // //   };

// // // //   if (loading) return <div className="p-10 font-semibold text-center text-gray-500">Loading job details...</div>;
// // // //   if (!job) return <div className="p-10 font-bold text-center text-gray-900">Job not found</div>;

// // // //   const isClosed = job.status === 'closed';

// // // //   return (
// // // //     <div className="min-h-screen pb-10 font-sans bg-[#F3F2EF]">
// // // //       {/* NAVBAR */}
// // // //       <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
// // // //         <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
// // // //           <Link to="/" className="flex items-center gap-2">
// // // //             <div className="p-1 rounded bg-brand-primary">
// // // //                 <span className="px-1 text-xl font-bold text-white">ts</span>
// // // //             </div>
// // // //             <span className="hidden text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
// // // //           </Link>
// // // //           <div className="flex items-center gap-4 text-sm font-semibold text-gray-500">
// // // //              <Link to="/jobs" className="flex flex-col items-center pt-1 transition-colors border-b-2 border-transparent hover:text-brand-primary">
// // // //                <Briefcase size={22} /> <span className="hidden mt-1 md:inline">Jobs</span>
// // // //              </Link>
// // // //           </div>
// // // //         </div>
// // // //       </nav>

// // // //       <div className="grid w-full max-w-[1200px] grid-cols-1 gap-6 px-4 mx-auto lg:grid-cols-3 mt-6">
        
// // // //         {/* LEFT COLUMN (Job Description) */}
// // // //         <div className="space-y-4 lg:col-span-2">
            
// // // //             {/* HERO CARD */}
// // // //             <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
// // // //                 <div className="flex items-start justify-between mb-4">
// // // //                     <Link to="/jobs" className="inline-flex items-center mb-4 text-sm font-semibold text-gray-500 hover:text-gray-900">
// // // //                        <ArrowLeft size={16} className="mr-1"/> Back to search
// // // //                     </Link>
// // // //                 </div>

// // // //                 <div className="flex items-start gap-4">
// // // //                     {/* Logo */}
// // // //                     <div className="flex items-center justify-center w-16 h-16 text-2xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
// // // //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// // // //                     </div>
                    
// // // //                     <div className="flex-1">
// // // //                         <h1 className="text-2xl font-bold leading-tight text-gray-900">{job.job_title}</h1>
// // // //                         <div className="mt-1 text-sm font-medium text-gray-900">
// // // //                             {job.company_name} · <span className="font-normal text-gray-500">{job.location} ({job.remote_type})</span>
// // // //                         </div>
// // // //                         <div className="flex items-center gap-2 mt-3 text-xs font-semibold text-gray-500">
// // // //                             <span className="flex items-center gap-1 px-2 py-0.5 text-gray-700 rounded bg-gray-100"><Briefcase size={12}/> {job.employment_type?.replace('_', ' ')}</span>
// // // //                             <span>•</span>
// // // //                             <span className="flex items-center gap-1"><Clock size={14}/> Posted {new Date(job.posted_date).toLocaleDateString()}</span>
// // // //                             <span>•</span>
// // // //                             <span className="text-green-700">{job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L - ₹${(job.salary_max/100000).toFixed(1)}L` : 'Salary N/A'}</span>
// // // //                         </div>

// // // //                         <div className="flex items-center gap-3 mt-6">
// // // //                             <button 
// // // //                                 onClick={handleApply}
// // // //                                 disabled={applying || hasApplied || isClosed}
// // // //                                 className={`px-6 py-1.5 rounded-full font-bold transition-all text-base flex items-center gap-2
// // // //                                 ${hasApplied 
// // // //                                     ? 'bg-green-600 text-white cursor-default hover:bg-green-700' 
// // // //                                     : isClosed
// // // //                                     ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
// // // //                                     : 'bg-brand-primary hover:bg-brand-hover text-white'
// // // //                                 }`}
// // // //                             >
// // // //                                 {isClosed ? 'Closed' : applying ? 'Applying...' : hasApplied ? 'Applied' : 'Easy Apply'}
// // // //                             </button>
// // // //                             <button className="px-4 py-1.5 rounded-full border-2 border-brand-primary text-brand-primary font-bold hover:bg-blue-50 transition">
// // // //                                 Save
// // // //                             </button>
                            
// // // //                             {matchScore !== null && (
// // // //                                 <span className="px-3 py-1.5 text-sm font-bold text-green-700 bg-green-50 border border-green-200 rounded-full">
// // // //                                    Match Score: {matchScore}%
// // // //                                 </span>
// // // //                             )}
// // // //                         </div>
// // // //                     </div>
// // // //                 </div>
// // // //             </div>

// // // //             {/* DESCRIPTION CARD */}
// // // //             <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
// // // //                 <h3 className="mb-4 text-lg font-bold text-gray-900">About the job</h3>
// // // //                 <div className="text-sm leading-relaxed prose text-gray-800 whitespace-pre-line">
// // // //                     {job.job_description}
// // // //                 </div>
                
// // // //                 <div className="pt-6 mt-8 border-t border-gray-200">
// // // //                     <h3 className="mb-3 text-base font-bold text-gray-900">Skills you'll need</h3>
// // // //                     <div className="flex flex-wrap gap-2">
// // // //                         {job.skills && job.skills.map((skill, index) => (
// // // //                             <span key={index} className="px-3 py-1 text-sm font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-full">
// // // //                                 {skill.skill_name}
// // // //                             </span>
// // // //                         ))}
// // // //                     </div>
// // // //                 </div>
// // // //             </div>
// // // //         </div>

// // // //         {/* RIGHT COLUMN (Widgets) */}
// // // //         <div className="space-y-4">
            
// // // //             {/* COMPANY CARD */}
// // // //             <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
// // // //                 <h3 className="mb-4 text-base font-bold text-gray-900">About the company</h3>
// // // //                 <div className="flex items-center gap-3 mb-4">
// // // //                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
// // // //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// // // //                     </div>
// // // //                     <div>
// // // //                         <div className="text-sm font-bold text-gray-900">{job.company_name}</div>
// // // //                         <div className="text-xs text-gray-500">{job.industry} · {job.company_size} employees</div>
// // // //                     </div>
// // // //                 </div>
// // // //                 <div className="mb-4 text-sm leading-relaxed text-gray-600 line-clamp-3">
// // // //                     Leading the industry in tech solutions and innovation. We are committed to building scalable products.
// // // //                 </div>
// // // //                 {job.website && (
// // // //                     <a href={job.website} target="_blank" rel="noreferrer" className="block text-center w-full py-1.5 border border-gray-400 rounded-full font-bold text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition">
// // // //                         Visit website
// // // //                     </a>
// // // //                 )}
// // // //             </div>
// // // //         </div>

// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }
// // // import React, { useEffect, useState } from 'react';
// // // import { useParams, Link, useNavigate } from 'react-router-dom';
// // // import axios from 'axios';
// // // import { 
// // //   ArrowLeft, MapPin, Building2, Clock, DollarSign, 
// // //   Globe, BarChart, Calendar, Briefcase, Share2 
// // // } from 'lucide-react';

// // // export default function JobDetails() {
// // //   const { id } = useParams(); 
// // //   const navigate = useNavigate();
  
// // //   const [job, setJob] = useState(null);
// // //   const [loading, setLoading] = useState(true);
  
// // //   // Apply Logic State
// // //   const [applying, setApplying] = useState(false);
// // //   const [hasApplied, setHasApplied] = useState(false);
// // //   const [matchScore, setMatchScore] = useState(null);

// // //   const user = JSON.parse(localStorage.getItem('user'));

// // //   useEffect(() => {
// // //     window.scrollTo(0, 0);

// // //     const fetchData = async () => {
// // //       try {
// // //         setLoading(true);
// // //         setHasApplied(false); 
// // //         setMatchScore(null);

// // //         // 🌟 FIX: Pointing to the new Neo4j route!
// // //         const jobRes = await axios.get(`http://localhost:3001/api/graph-jobs/${id}`);
// // //         setJob(jobRes.data);

// // //       } catch (err) {
// // //         console.error("Error fetching Graph Job:", err);
// // //       } finally {
// // //         setLoading(false);
// // //       }
// // //     };
    
// // //     if (id) fetchData();
// // //   }, [id]);

// // //   const handleApply = async () => {
// // //     if (!user) {
// // //       alert("Please sign in to apply!");
// // //       navigate('/login');
// // //       return;
// // //     }

// // //     setApplying(true);
// // //     try {
// // //       // This is successfully hitting your Neo4j Apply route!
// // //       const res = await axios.post('http://localhost:3001/api/apply', {
// // //         userId: user.user_id,
// // //         jobId: id
// // //       });

// // //       if (res.data.success) {
// // //         setHasApplied(true);
// // //         setMatchScore(res.data.score);
// // //         alert(res.data.message);
// // //       } else {
// // //         alert(res.data.message);
// // //       }
// // //     } catch (err) {
// // //       console.error("Apply Error:", err);
// // //       alert("Failed to submit application to Graph.");
// // //     } finally {
// // //       setApplying(false);
// // //     }
// // //   };

// // //   if (loading) return <div className="p-10 font-semibold text-center text-gray-500">Loading job details from Graph...</div>;
// // //   if (!job) return <div className="p-10 font-bold text-center text-gray-900">Job not found in Graph Database</div>;

// // //   const isClosed = job.status === 'closed';

// // //   return (
// // //     <div className="min-h-screen pb-10 font-sans bg-[#F3F2EF]">
// // //       {/* NAVBAR */}
// // //       <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
// // //         <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
// // //           <Link to="/" className="flex items-center gap-2">
// // //             <div className="p-1 rounded bg-brand-primary">
// // //                 <span className="px-1 text-xl font-bold text-white">ts</span>
// // //             </div>
// // //             <span className="hidden text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
// // //           </Link>
// // //           <div className="flex items-center gap-4 text-sm font-semibold text-gray-500">
// // //              <Link to="/jobs" className="flex flex-col items-center pt-1 transition-colors border-b-2 border-transparent hover:text-brand-primary">
// // //                <Briefcase size={22} /> <span className="hidden mt-1 md:inline">Jobs</span>
// // //              </Link>
// // //           </div>
// // //         </div>
// // //       </nav>

// // //       <div className="grid w-full max-w-[1200px] grid-cols-1 gap-6 px-4 mx-auto lg:grid-cols-3 mt-6">
        
// // //         {/* LEFT COLUMN (Job Description) */}
// // //         <div className="space-y-4 lg:col-span-2">
            
// // //             {/* HERO CARD */}
// // //             <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
// // //                 <div className="flex items-start justify-between mb-4">
// // //                     <Link to="/jobs" className="inline-flex items-center mb-4 text-sm font-semibold text-gray-500 hover:text-gray-900">
// // //                        <ArrowLeft size={16} className="mr-1"/> Back to search
// // //                     </Link>
// // //                 </div>

// // //                 <div className="flex items-start gap-4">
// // //                     <div className="flex items-center justify-center w-16 h-16 text-2xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
// // //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// // //                     </div>
                    
// // //                     <div className="flex-1">
// // //                         <h1 className="text-2xl font-bold leading-tight text-gray-900">{job.job_title}</h1>
// // //                         <div className="mt-1 text-sm font-medium text-gray-900">
// // //                             {job.company_name || 'TechCorp'} · <span className="font-normal text-gray-500">{job.location} ({job.remote_type})</span>
// // //                         </div>
// // //                         <div className="flex items-center gap-2 mt-3 text-xs font-semibold text-gray-500">
// // //                             <span className="flex items-center gap-1 px-2 py-0.5 text-gray-700 rounded bg-gray-100"><Briefcase size={12}/> {job.employment_type?.replace('_', ' ')}</span>
// // //                             <span>•</span>
// // //                             <span className="flex items-center gap-1"><Clock size={14}/> Posted {new Date(job.posted_date).toLocaleDateString()}</span>
// // //                             <span>•</span>
// // //                             <span className="text-green-700">{job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L - ₹${(job.salary_max/100000).toFixed(1)}L` : 'Salary N/A'}</span>
// // //                         </div>

// // //                         <div className="flex items-center gap-3 mt-6">
// // //                             <button 
// // //                                 onClick={handleApply}
// // //                                 disabled={applying || hasApplied || isClosed}
// // //                                 className={`px-6 py-1.5 rounded-full font-bold transition-all text-base flex items-center gap-2
// // //                                 ${hasApplied 
// // //                                     ? 'bg-green-600 text-white cursor-default hover:bg-green-700' 
// // //                                     : isClosed
// // //                                     ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
// // //                                     : 'bg-brand-primary hover:bg-brand-hover text-white'
// // //                                 }`}
// // //                             >
// // //                                 {isClosed ? 'Closed' : applying ? 'Applying...' : hasApplied ? 'Applied' : 'Easy Apply'}
// // //                             </button>
// // //                             <button className="px-4 py-1.5 rounded-full border-2 border-brand-primary text-brand-primary font-bold hover:bg-blue-50 transition">
// // //                                 Save
// // //                             </button>
                            
// // //                             {matchScore !== null && (
// // //                                 <span className="px-3 py-1.5 text-sm font-bold text-green-700 bg-green-50 border border-green-200 rounded-full">
// // //                                    Match Score: {matchScore}%
// // //                                 </span>
// // //                             )}
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </div>

// // //             {/* DESCRIPTION CARD */}
// // //             <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
// // //                 <h3 className="mb-4 text-lg font-bold text-gray-900">About the job</h3>
// // //                 <div className="text-sm leading-relaxed prose text-gray-800 whitespace-pre-line">
// // //                     {job.job_description}
// // //                 </div>
                
// // //                 {job.skills && job.skills.length > 0 && (
// // //                   <div className="pt-6 mt-8 border-t border-gray-200">
// // //                       <h3 className="mb-3 text-base font-bold text-gray-900">Skills requested (Neo4j Graph)</h3>
// // //                       <div className="flex flex-wrap gap-2">
// // //                           {job.skills.map((skill, index) => (
// // //                               <span key={index} className="px-3 py-1 text-sm font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-full">
// // //                                   {skill.skill_name}
// // //                               </span>
// // //                           ))}
// // //                       </div>
// // //                   </div>
// // //                 )}
// // //             </div>
// // //         </div>

// // //         {/* RIGHT COLUMN (Widgets) */}
// // //         <div className="space-y-4">
// // //             <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
// // //                 <h3 className="mb-4 text-base font-bold text-gray-900">About the company</h3>
// // //                 <div className="flex items-center gap-3 mb-4">
// // //                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
// // //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// // //                     </div>
// // //                     <div>
// // //                         <div className="text-sm font-bold text-gray-900">{job.company_name || 'TechCorp'}</div>
// // //                         <div className="text-xs text-gray-500">Technology · 500+ employees</div>
// // //                     </div>
// // //                 </div>
// // //                 <div className="mb-4 text-sm leading-relaxed text-gray-600 line-clamp-3">
// // //                     Leading the industry in tech solutions and innovation. We are committed to building scalable products powered by Polyglot Data architectures.
// // //                 </div>
// // //             </div>
// // //         </div>

// // //       </div>
// // //     </div>
// // //   );
// // // }
// // import React, { useEffect, useState } from 'react';
// // import { useParams, Link, useNavigate } from 'react-router-dom';
// // import axios from 'axios';
// // import { 
// //   ArrowLeft, MapPin, Building2, Clock, DollarSign, 
// //   Globe, BarChart, Calendar, Briefcase, Share2, Users
// // } from 'lucide-react';

// // export default function JobDetails() {
// //   const { id } = useParams(); 
// //   const navigate = useNavigate();
  
// //   const [job, setJob] = useState(null);
// //   const [loading, setLoading] = useState(true);
  
// //   const [applying, setApplying] = useState(false);
// //   const [hasApplied, setHasApplied] = useState(false);
// //   const [matchScore, setMatchScore] = useState(null);

// //   const user = JSON.parse(localStorage.getItem('user'));

// //   useEffect(() => {
// //     window.scrollTo(0, 0);

// //     const fetchData = async () => {
// //       try {
// //         setLoading(true);
// //         setHasApplied(false); 
// //         setMatchScore(null);

// //         const jobRes = await axios.get(`http://localhost:3001/api/graph-jobs/${id}`);
// //         setJob(jobRes.data);

// //       } catch (err) {
// //         console.error("Error fetching Graph Job:", err);
// //       } finally {
// //         setLoading(false);
// //       }
// //     };
    
// //     if (id) fetchData();
// //   }, [id]);

// //   const handleApply = async () => {
// //     if (!user) {
// //       alert("Please sign in to apply!");
// //       navigate('/login');
// //       return;
// //     }

// //     setApplying(true);
// //     try {
// //       const res = await axios.post('http://localhost:3001/api/apply', {
// //         userId: user.user_id,
// //         jobId: id
// //       });

// //       if (res.data.success) {
// //         setHasApplied(true);
// //         setMatchScore(res.data.score);
// //         alert(res.data.message);
// //       } else {
// //         alert(res.data.message);
// //       }
// //     } catch (err) {
// //       console.error("Apply Error:", err);
// //       alert("Failed to submit application to Graph.");
// //     } finally {
// //       setApplying(false);
// //     }
// //   };

// //   if (loading) return <div className="p-10 font-semibold text-center text-gray-500">Loading job details from Graph...</div>;
// //   if (!job) return <div className="p-10 font-bold text-center text-gray-900">Job not found in Graph Database</div>;

// //   const isClosed = job.status === 'closed';

// //   return (
// //     <div className="min-h-screen pb-10 font-sans bg-[#F3F2EF]">
// //       {/* NAVBAR */}
// //       <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
// //         <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
// //           <Link to="/" className="flex items-center gap-2">
// //             <div className="p-1 rounded bg-brand-primary">
// //                 <span className="px-1 text-xl font-bold text-white">ts</span>
// //             </div>
// //             <span className="hidden text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
// //           </Link>
// //           <div className="flex items-center gap-4 text-sm font-semibold text-gray-500">
// //              <Link to="/jobs" className="flex flex-col items-center pt-1 transition-colors border-b-2 border-brand-primary text-brand-primary">
// //                <Briefcase size={22} /> <span className="hidden mt-1 md:inline">Jobs</span>
// //              </Link>
// //           </div>
// //         </div>
// //       </nav>

// //       <div className="grid w-full max-w-[1200px] grid-cols-1 gap-6 px-4 mx-auto lg:grid-cols-3 mt-6">
        
// //         {/* LEFT COLUMN (Job Description) */}
// //         <div className="space-y-4 lg:col-span-2">
            
// //             {/* HERO CARD */}
// //             <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
// //                 <div className="flex items-start justify-between mb-4">
// //                     <Link to="/jobs" className="inline-flex items-center mb-4 text-sm font-semibold text-gray-500 hover:text-gray-900">
// //                        <ArrowLeft size={16} className="mr-1"/> Back to search
// //                     </Link>
// //                 </div>

// //                 <div className="flex items-start gap-4">
// //                     <div className="flex items-center justify-center w-16 h-16 text-2xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
// //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// //                     </div>
                    
// //                     <div className="flex-1">
// //                         <h1 className="text-2xl font-bold leading-tight text-gray-900">{job.job_title}</h1>
// //                         <div className="mt-1 text-sm font-medium text-gray-900">
// //                             {job.company_name || 'TechCorp'} · <span className="font-normal text-gray-500">{job.location || 'Anywhere'} {job.remote_type ? `(${job.remote_type})` : ''}</span>
// //                         </div>
// //                         <div className="flex flex-wrap items-center gap-2 mt-3 text-xs font-semibold text-gray-500">
// //                             <span className="flex items-center gap-1 px-2 py-0.5 text-gray-700 rounded bg-gray-100"><Briefcase size={12}/> {job.employment_type?.replace('_', ' ') || 'Full-time'}</span>
// //                             <span>•</span>
// //                             <span className="flex items-center gap-1"><Clock size={14}/> Posted {new Date(job.posted_date).toLocaleDateString()}</span>
// //                             <span>•</span>
// //                             <span className="text-green-700">{job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L - ₹${(job.salary_max/100000).toFixed(1)}L` : 'Salary N/A'}</span>
                            
// //                             {/* 🌟 NEW REQUIREMENTS DATA */}
// //                             {job.max_applications > 0 && (
// //                                 <>
// //                                   <span>•</span>
// //                                   <span className="flex items-center gap-1 text-blue-700"><Users size={14}/> {job.max_applications} Openings</span>
// //                                 </>
// //                             )}
// //                             {job.last_date_to_apply && (
// //                                 <>
// //                                   <span>•</span>
// //                                   <span className="flex items-center gap-1 text-red-600"><Calendar size={14}/> Closes {new Date(job.last_date_to_apply).toLocaleDateString()}</span>
// //                                 </>
// //                             )}
// //                         </div>

// //                         <div className="flex items-center gap-3 mt-6">
// //                             <button 
// //                                 onClick={handleApply}
// //                                 disabled={applying || hasApplied || isClosed}
// //                                 className={`px-6 py-1.5 rounded-full font-bold transition-all text-base flex items-center gap-2
// //                                 ${hasApplied 
// //                                     ? 'bg-green-600 text-white cursor-default hover:bg-green-700' 
// //                                     : isClosed
// //                                     ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
// //                                     : 'bg-brand-primary hover:bg-brand-hover text-white'
// //                                 }`}
// //                             >
// //                                 {isClosed ? 'Closed' : applying ? 'Applying...' : hasApplied ? 'Applied' : 'Easy Apply'}
// //                             </button>
// //                             <button className="px-4 py-1.5 rounded-full border-2 border-brand-primary text-brand-primary font-bold hover:bg-blue-50 transition">
// //                                 Save
// //                             </button>
                            
// //                             {matchScore !== null && (
// //                                 <span className="px-3 py-1.5 text-sm font-bold text-green-700 bg-green-50 border border-green-200 rounded-full">
// //                                    Match Score: {matchScore}%
// //                                 </span>
// //                             )}
// //                         </div>
// //                     </div>
// //                 </div>
// //             </div>

// //             {/* DESCRIPTION CARD */}
// //             <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
// //                 <h3 className="mb-4 text-lg font-bold text-gray-900">About the job</h3>
// //                 <div className="text-sm leading-relaxed prose text-gray-800 whitespace-pre-line">
// //                     {job.job_description}
// //                 </div>
                
// //                 {job.skills && job.skills.length > 0 && (
// //                   <div className="pt-6 mt-8 border-t border-gray-200">
// //                       <h3 className="mb-3 text-base font-bold text-gray-900">Skills requested (Neo4j Graph)</h3>
// //                       <div className="flex flex-wrap gap-2">
// //                           {job.skills.map((skill, index) => (
// //                               <span key={index} className="px-3 py-1 text-sm font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-full">
// //                                   {skill.skill_name}
// //                               </span>
// //                           ))}
// //                       </div>
// //                   </div>
// //                 )}
// //             </div>
// //         </div>

// //         {/* RIGHT COLUMN (Widgets) */}
// //         <div className="space-y-4">
// //             <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
// //                 <h3 className="mb-4 text-base font-bold text-gray-900">About the company</h3>
// //                 <div className="flex items-center gap-3 mb-4">
// //                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
// //                         {job.company_name ? job.company_name.charAt(0) : 'C'}
// //                     </div>
// //                     <div>
// //                         <div className="text-sm font-bold text-gray-900">{job.company_name || 'TechCorp'}</div>
// //                         <div className="text-xs text-gray-500">Technology · 500+ employees</div>
// //                     </div>
// //                 </div>
// //                 <div className="mb-4 text-sm leading-relaxed text-gray-600 line-clamp-3">
// //                     Leading the industry in tech solutions and innovation. We are committed to building scalable products powered by Polyglot Data architectures.
// //                 </div>
// //             </div>
// //         </div>

// //       </div>
// //     </div>
// //   );
// // }
// import React, { useEffect, useState } from 'react';
// import { useParams, Link, useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import { 
//   ArrowLeft, MapPin, Building2, Clock, DollarSign, 
//   Globe, BarChart, Calendar, Briefcase, Share2, Users, AlertCircle 
// } from 'lucide-react';

// export default function JobDetails() {
//   const { id } = useParams(); 
//   const navigate = useNavigate();
  
//   const [job, setJob] = useState(null);
//   const [loading, setLoading] = useState(true);
  
//   const [applying, setApplying] = useState(false);
//   const [hasApplied, setHasApplied] = useState(false);
//   const [matchScore, setMatchScore] = useState(null);

//   const user = JSON.parse(localStorage.getItem('user'));

//   useEffect(() => {
//     window.scrollTo(0, 0);
//     const fetchData = async () => {
//       try {
//         setLoading(true);
//         setHasApplied(false); 
//         setMatchScore(null);
//         const jobRes = await axios.get(`http://localhost:3001/api/graph-jobs/${id}`);
//         setJob(jobRes.data);
//       } catch (err) {
//         console.error("Error fetching Graph Job:", err);
//       } finally {
//         setLoading(false);
//       }
//     };
//     if (id) fetchData();
//   }, [id]);

//   const handleApply = async () => {
//     if (!user) {
//       alert("Please sign in to apply!");
//       navigate('/login');
//       return;
//     }
//     setApplying(true);
//     try {
//       const res = await axios.post('http://localhost:3001/api/apply', {
//         userId: user.user_id,
//         jobId: id
//       });
//       if (res.data.success) {
//         setHasApplied(true);
//         setMatchScore(res.data.score);
//         alert(res.data.message);
//       } else {
//         alert(res.data.message);
//       }
//     } catch (err) {
//       console.error("Apply Error:", err);
//       alert("Failed to submit application.");
//     } finally {
//       setApplying(false);
//     }
//   };

//   if (loading) return <div className="p-10 font-semibold text-center text-gray-500">Loading job details...</div>;
//   if (!job) return <div className="p-10 font-bold text-center text-gray-900">Job not found</div>;

//   // 🌟 ENHANCED LOGIC: Job is closed if status is 'closed' OR remaining spots are 0
//   const isFilled = job.remaining_openings <= 0 && job.max_applications > 0;
//   const isClosed = job.status === 'closed' || isFilled;

//   return (
//     <div className="min-h-screen pb-10 font-sans bg-[#F3F2EF]">
//       <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
//         <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
//           <Link to="/" className="flex items-center gap-2">
//             <div className="p-1 rounded bg-brand-primary">
//                 <span className="px-1 text-xl font-bold text-white">ts</span>
//             </div>
//             <span className="hidden text-xl font-bold tracking-tight text-brand-primary sm:block">TalentSolutions</span>
//           </Link>
//           <div className="flex items-center gap-4 text-sm font-semibold text-gray-500">
//              <Link to="/jobs" className="flex flex-col items-center pt-1 transition-colors border-b-2 border-brand-primary text-brand-primary">
//                <Briefcase size={22} /> <span className="hidden mt-1 md:inline">Jobs</span>
//              </Link>
//           </div>
//         </div>
//       </nav>

//       <div className="grid w-full max-w-[1200px] grid-cols-1 gap-6 px-4 mx-auto lg:grid-cols-3 mt-6">
        
//         <div className="space-y-4 lg:col-span-2">

//             {/* 🌟 NEW: JOB CLOSED / FILLED BANNER */}
//             {isClosed && (
//               <div className="flex items-center gap-3 p-4 border border-red-200 rounded-lg shadow-sm bg-red-50">
//                 <AlertCircle className="text-red-600" size={20} />
//                 <div>
//                   <h4 className="text-sm font-bold text-red-800">Application Window Closed</h4>
//                   <p className="text-xs text-red-700">
//                     {isFilled 
//                       ? "This position has been successfully filled and is no longer accepting new applications." 
//                       : "The deadline for this application has passed."}
//                   </p>
//                 </div>
//               </div>
//             )}
            
//             <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
//                 <div className="flex items-start justify-between mb-4">
//                     <Link to="/jobs" className="inline-flex items-center mb-4 text-sm font-semibold text-gray-500 hover:text-gray-900">
//                        <ArrowLeft size={16} className="mr-1"/> Back to search
//                     </Link>
//                 </div>

//                 <div className="flex items-start gap-4">
//                     <div className="flex items-center justify-center w-16 h-16 text-2xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
//                         {job.company_name ? job.company_name.charAt(0) : 'C'}
//                     </div>
                    
//                     <div className="flex-1">
//                         <h1 className="text-2xl font-bold leading-tight text-gray-900">{job.job_title}</h1>
//                         <div className="mt-1 text-sm font-medium text-gray-900">
//                             {job.company_name || 'TechCorp'} · <span className="font-normal text-gray-500">{job.location || 'Anywhere'} {job.remote_type ? `(${job.remote_type})` : ''}</span>
//                         </div>
//                         <div className="flex flex-wrap items-center gap-2 mt-3 text-xs font-semibold text-gray-500">
//                             <span className="flex items-center gap-1 px-2 py-0.5 text-gray-700 rounded bg-gray-100"><Briefcase size={12}/> {job.employment_type?.replace('_', ' ') || 'Full-time'}</span>
//                             <span>•</span>
//                             <span className="flex items-center gap-1"><Clock size={14}/> Posted {new Date(job.posted_date).toLocaleDateString()}</span>
//                             <span>•</span>
//                             <span className="text-green-700">{job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L - ₹${(job.salary_max/100000).toFixed(1)}L` : 'Salary N/A'}</span>
                            
//                             {job.max_applications > 0 && (
//                                 <>
//                                   <span>•</span>
//                                   <span className={`flex items-center gap-1 font-bold ${isFilled ? 'text-red-600' : 'text-blue-700'}`}>
//                                     <Users size={14}/> {isFilled ? "0 Spots Left" : `${job.remaining_openings} Spots Left`}
//                                   </span>
//                                 </>
//                             )}
//                             {job.last_date_to_apply && (
//                                 <>
//                                   <span>•</span>
//                                   <span className="flex items-center gap-1 text-red-600"><Calendar size={14}/> Closes {new Date(job.last_date_to_apply).toLocaleDateString()}</span>
//                                 </>
//                             )}
//                         </div>

//                         <div className="flex items-center gap-3 mt-6">
//                             <button 
//                                 onClick={handleApply}
//                                 disabled={applying || hasApplied || isClosed}
//                                 className={`px-6 py-1.5 rounded-full font-bold transition-all text-base flex items-center gap-2
//                                 ${hasApplied 
//                                     ? 'bg-green-600 text-white cursor-default hover:bg-green-700' 
//                                     : isClosed
//                                     ? 'bg-red-600 text-white cursor-not-allowed opacity-90' // 🌟 RED FILLED STYLE
//                                     : 'bg-brand-primary hover:bg-brand-hover text-white'
//                                 }`}
//                             >
//                                 {applying ? 'Applying...' : hasApplied ? 'Applied' : isClosed ? 'Position Filled' : 'Easy Apply'}
//                             </button>
//                             <button className="px-4 py-1.5 rounded-full border-2 border-brand-primary text-brand-primary font-bold hover:bg-blue-50 transition">
//                                 Save
//                             </button>
                            
//                             {matchScore !== null && (
//                                 <span className="px-3 py-1.5 text-sm font-bold text-green-700 bg-green-50 border border-green-200 rounded-full">
//                                    Match Score: {matchScore}%
//                                 </span>
//                             )}
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
//                 <h3 className="mb-4 text-lg font-bold text-gray-900">About the job</h3>
//                 <div className="text-sm leading-relaxed prose text-gray-800 whitespace-pre-line">
//                     {job.job_description}
//                 </div>
                
//                 {job.skills && job.skills.length > 0 && (
//                   <div className="pt-6 mt-8 border-t border-gray-200">
//                       <h3 className="mb-3 text-base font-bold text-gray-900">Skills requested (Neo4j Graph)</h3>
//                       <div className="flex flex-wrap gap-2">
//                           {job.skills.map((skill, index) => (
//                               <span key={index} className="px-3 py-1 text-sm font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-full">
//                                   {skill.skill_name}
//                               </span>
//                           ))}
//                       </div>
//                   </div>
//                 )}
//             </div>
//         </div>

//         <div className="space-y-4">
//             <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
//                 <h3 className="mb-4 text-base font-bold text-gray-900">About the company</h3>
//                 <div className="flex items-center gap-3 mb-4">
//                     <div className="flex items-center justify-center w-12 h-12 text-xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
//                         {job.company_name ? job.company_name.charAt(0) : 'C'}
//                     </div>
//                     <div>
//                         <div className="text-sm font-bold text-gray-900">{job.company_name || 'TechCorp'}</div>
//                         <div className="text-xs text-gray-500">Technology · 500+ employees</div>
//                     </div>
//                 </div>
//                 <div className="mb-4 text-sm leading-relaxed text-gray-600 line-clamp-3">
//                     Leading the industry in tech solutions and innovation. We are committed to building scalable products powered by Polyglot Data architectures.
//                 </div>
//             </div>
//         </div>

//       </div>
//     </div>
//   );
// }
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, MapPin, Building2, Clock, DollarSign, 
  Globe, BarChart, Calendar, Briefcase, Share2, Users, AlertCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function JobDetails() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [matchScore, setMatchScore] = useState(null);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchData = async () => {
      try {
        setLoading(true);
        setHasApplied(false); 
        setMatchScore(null);
        const jobRes = await axios.get(`http://localhost:3001/api/graph-jobs/${id}`);
        setJob(jobRes.data);
      } catch (err) {
        console.error("Error fetching Graph Job:", err);
        toast.error("Failed to fetch job details");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  const handleApply = async () => {
    if (!user) {
      toast.error("Please sign in to apply!");
      navigate('/login');
      return;
    }
    setApplying(true);
    try {
      const res = await axios.post('http://localhost:3001/api/apply', {
        userId: user.user_id,
        jobId: id
      });
      if (res.data.success) {
        setHasApplied(true);
        setMatchScore(res.data.score);
        toast.success(res.data.message);
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      console.error("Apply Error:", err);
      toast.error("Failed to submit application.");
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="p-10 font-semibold text-center text-gray-500">Loading job details...</div>;
  if (!job) return <div className="p-10 font-bold text-center text-gray-900">Job not found</div>;

  // 🌟 ENHANCED LOGIC: Job is closed if status is 'closed' OR remaining spots are 0
  const isFilled = job.remaining_openings <= 0 && job.max_applications > 0;
  const isClosed = job.status === 'closed' || isFilled;

  return (
    <div className="min-h-screen pb-10 font-sans bg-[#F3F2EF]">

      <div className="grid w-full max-w-[1200px] grid-cols-1 gap-6 px-4 mx-auto lg:grid-cols-3 mt-6">
        
        <div className="space-y-4 lg:col-span-2">

            {/* 🌟 NEW: JOB CLOSED / FILLED BANNER */}
            {isClosed && (
              <div className="flex items-center gap-3 p-4 border border-red-200 rounded-lg shadow-sm bg-red-50">
                <AlertCircle className="text-red-600" size={20} />
                <div>
                  <h4 className="text-sm font-bold text-red-800">Application Window Closed</h4>
                  <p className="text-xs text-red-700">
                    {isFilled 
                      ? "This position has been successfully filled and is no longer accepting new applications." 
                      : "The deadline for this application has passed."}
                  </p>
                </div>
              </div>
            )}
            
            <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="flex items-start justify-between mb-4">
                    <Link to="/jobs" className="inline-flex items-center mb-4 text-sm font-semibold text-gray-500 hover:text-gray-900">
                       <ArrowLeft size={16} className="mr-1"/> Back to search
                    </Link>
                </div>

                <div className="flex items-start gap-4">
                    <div className="flex items-center justify-center w-16 h-16 text-2xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
                        {job.company_name ? job.company_name.charAt(0) : 'C'}
                    </div>
                    
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold leading-tight text-gray-900">{job.job_title}</h1>
                        <div className="mt-1 text-sm font-medium text-gray-900">
                            {job.company_name || 'TechCorp'} · <span className="font-normal text-gray-500">{job.location || 'Anywhere'} {job.remote_type ? `(${job.remote_type})` : ''}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-3 text-xs font-semibold text-gray-500">
                            <span className="flex items-center gap-1 px-2 py-0.5 text-gray-700 rounded bg-gray-100"><Briefcase size={12}/> {job.employment_type?.replace('_', ' ') || 'Full-time'}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><Clock size={14}/> Posted {new Date(job.posted_date).toLocaleDateString()}</span>
                            <span>•</span>
                            <span className="text-green-700">{job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L - ₹${(job.salary_max/100000).toFixed(1)}L` : 'Salary N/A'}</span>
                            
                            {job.max_applications > 0 && (
                                <>
                                  <span>•</span>
                                  <span className={`flex items-center gap-1 font-bold ${isFilled ? 'text-red-600' : 'text-blue-700'}`}>
                                    <Users size={14}/> {isFilled ? "0 Spots Left" : `${job.remaining_openings} Spots Left`}
                                  </span>
                                </>
                            )}
                            {job.last_date_to_apply && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-1 text-red-600"><Calendar size={14}/> Closes {new Date(job.last_date_to_apply).toLocaleDateString()}</span>
                                </>
                            )}
                        </div>

                        <div className="flex items-center gap-3 mt-6">
                            <button 
                                onClick={handleApply}
                                disabled={applying || hasApplied || isClosed}
                                className={`px-6 py-1.5 rounded-full font-bold transition-all text-base flex items-center gap-2
                                ${hasApplied 
                                    ? 'bg-green-600 text-white cursor-default hover:bg-green-700' 
                                    : isClosed
                                    ? 'bg-red-600 text-white cursor-not-allowed opacity-90' // 🌟 RED FILLED STYLE
                                    : 'bg-brand-primary hover:bg-brand-hover text-white'
                                }`}
                            >
                                {applying ? 'Applying...' : hasApplied ? 'Applied' : isClosed ? 'Position Filled' : 'Easy Apply'}
                            </button>
                            <button className="px-4 py-1.5 rounded-full border-2 border-brand-primary text-brand-primary font-bold hover:bg-blue-50 transition">
                                Save
                            </button>
                            
                            {matchScore !== null && (
                                <span className="px-3 py-1.5 text-sm font-bold text-green-700 bg-green-50 border border-green-200 rounded-full">
                                   Match Score: {matchScore}%
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                <h3 className="mb-4 text-lg font-bold text-gray-900">About the job</h3>
                <div className="text-sm leading-relaxed prose text-gray-800 whitespace-pre-line">
                    {job.job_description}
                </div>
                
                {job.skills && job.skills.length > 0 && (
                  <div className="pt-6 mt-8 border-t border-gray-200">
                      <h3 className="mb-3 text-base font-bold text-gray-900">Skills requested</h3>
                      <div className="flex flex-wrap gap-2">
                          {job.skills.map((skill, index) => (
                              <span key={index} className="px-3 py-1 text-sm font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-full">
                                  {skill.skill_name}
                              </span>
                          ))}
                      </div>
                  </div>
                )}
            </div>
        </div>

        <div className="space-y-4">
            <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                <h3 className="mb-4 text-base font-bold text-gray-900">About the company</h3>
                <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center justify-center w-12 h-12 text-xl font-bold text-gray-700 bg-gray-100 border border-gray-200 shrink-0">
                        {job.company_name ? job.company_name.charAt(0) : 'C'}
                    </div>
                    <div>
                        <div className="text-sm font-bold text-gray-900">{job.company_name || 'TechCorp'}</div>
                        <div className="text-xs text-gray-500">Technology · 500+ employees</div>
                    </div>
                </div>
                <div className="mb-4 text-sm leading-relaxed text-gray-600 line-clamp-3">
                    Leading the industry in tech solutions and innovation. We are committed to building scalable products and expanding our passionate team globally.
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}