import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom'; // Added useNavigate
import axios from 'axios';
import { 
  ArrowLeft, MapPin, Building2, Clock, DollarSign, 
  ArrowRight, Globe, BarChart, Eye, Calendar 
} from 'lucide-react';

export default function JobDetails() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [relatedJobs, setRelatedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Apply Logic State
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  // Get current user from storage
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const jobRes = await axios.get(`http://localhost:3001/api/jobs/${id}`);
        setJob(jobRes.data);

        const relatedRes = await axios.get(`http://localhost:3001/api/jobs/${id}/related`);
        setRelatedJobs(relatedRes.data);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleApply = async () => {
    if (!user) {
      alert("Please sign in to apply!");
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
        alert(res.data.message);
      } else {
        alert(res.data.message); // e.g., "Already applied"
      }
    } catch (err) {
      console.error("Apply Error:", err);
      alert("Failed to submit application.");
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Loading Database Data...</div>;
  if (!job) return <div className="p-10 text-center">Job not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        
        {/* --- HERO HEADER --- */}
        <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -mr-16 -mt-16"></div>
          
          <Link to="/" className="inline-flex items-center text-slate-300 hover:text-white mb-6 transition-colors">
            <ArrowLeft size={16} className="mr-2" /> Back to Jobs
          </Link>

          <div className="flex flex-col md:flex-row items-start gap-6 relative z-10">
            <div className="w-20 h-20 bg-white rounded-xl flex items-center justify-center text-3xl font-bold text-slate-900 shadow-lg">
              {job.company_name ? job.company_name.charAt(0) : 'C'}
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{job.job_title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-slate-300 text-sm">
                <span className="flex items-center"><Building2 size={16} className="mr-1.5"/> {job.company_name}</span>
                <span className="flex items-center"><MapPin size={16} className="mr-1.5"/> {job.location} ({job.remote_type})</span>
                <span className="flex items-center"><Eye size={16} className="mr-1.5"/> {job.views_count || 0} Views</span>
              </div>
            </div>

            <div className="flex gap-3">
               <button 
                 onClick={handleApply}
                 disabled={applying || hasApplied}
                 className={`px-6 py-2.5 rounded-lg font-semibold transition-all shadow-lg 
                   ${hasApplied 
                     ? 'bg-green-600 text-white cursor-default' 
                     : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/50'
                   }`}
               >
                 {applying ? 'Sending...' : hasApplied ? 'Applied ✅' : 'Apply Now'}
               </button>
            </div>
          </div>
        </div>

        {/* --- MAIN GRID LAYOUT --- */}
        <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-4 border-l-4 border-indigo-600 pl-3">About the Role</h3>
              <div className="prose text-gray-600 leading-relaxed whitespace-pre-line">
                {job.job_description}
              </div>
            </section>

            {/* Skills */}
            <section className="bg-slate-50 p-6 rounded-xl border border-slate-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <BarChart size={20} className="mr-2 text-indigo-600"/> 
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.skills && job.skills.map((skill, index) => (
                  <div key={index} className={`flex flex-col px-4 py-2 rounded-lg border
                    ${skill.requirement_level === 'required' 
                      ? 'bg-white border-slate-200 shadow-sm' 
                      : 'bg-indigo-50 border-indigo-100 text-indigo-700'}`}>
                    <span className="font-bold text-sm text-gray-800">{skill.skill_name}</span>
                    <span className="text-xs text-gray-500 uppercase tracking-wide font-semibold mt-0.5">
                      {skill.min_proficiency} • {skill.requirement_level.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Job Overview</h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <DollarSign size={20} className="mr-3 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Salary Range</p>
                    <p className="font-semibold text-gray-800">
                      ${job.salary_min ? job.salary_min.toLocaleString() : 'N/A'} - 
                      ${job.salary_max ? job.salary_max.toLocaleString() : 'N/A'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <BarChart size={20} className="mr-3 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Experience Level</p>
                    <p className="font-semibold text-gray-800 capitalize">
                      {job.experience_level || 'Not Specified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <Clock size={20} className="mr-3 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Employment Type</p>
                    <p className="font-semibold text-gray-800 capitalize">
                      {job.employment_type ? job.employment_type.replace('_', ' ') : 'Full Time'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <Calendar size={20} className="mr-3 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Posted On</p>
                    <p className="font-semibold text-gray-800">
                      {new Date(job.posted_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-slate-300 p-6 rounded-xl shadow-lg">
              <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider flex items-center">
                <Building2 size={16} className="mr-2" /> Company Snapshot
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-slate-700 pb-2">
                  <span>Industry</span>
                  <span className="text-white font-medium">{job.industry || 'Tech'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-700 pb-2">
                  <span>Size</span>
                  <span className="text-white font-medium">{job.company_size || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-700 pb-2">
                  <span>Founded</span>
                  <span className="text-white font-medium">{job.founded_year || 'N/A'}</span>
                </div>
              </div>
              {job.website && (
                <a href={job.website} target="_blank" rel="noreferrer" 
                   className="mt-5 flex items-center justify-center w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm font-medium">
                  <Globe size={14} className="mr-2" /> Visit Website
                </a>
              )}
            </div>
          </div>
        </div>

        {/* --- SIMILAR JOBS --- */}
        {relatedJobs.length > 0 && (
          <div className="bg-gray-50 border-t border-gray-200 p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              Similar Opportunities
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedJobs.map((relJob) => (
                <Link to={`/job/${relJob.job_id}`} key={relJob.job_id} className="block group">
                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all">
                    <h4 className="font-bold text-gray-800 group-hover:text-indigo-600 truncate">
                      {relJob.job_title}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">{relJob.company_name}</p>
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                        {relJob.employment_type.replace('_', ' ')}
                      </span>
                      <ArrowRight size={16} className="text-gray-300 group-hover:text-indigo-600" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}