import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Briefcase, Search, X, Globe, ThumbsUp, MessageSquare, 
  Image as ImageIcon, Network, BarChart2, Info, ArrowUpRight, 
  Plus, Bookmark, ChevronRight, LayoutDashboard, Database, Zap, Sparkles, Filter
} from 'lucide-react';
import PostCard from './components/PostCard';
import toast from 'react-hot-toast';

// --- COMPONENT: Premium Job Card ---
const JobCard = ({ job, isRecommended }) => (
  <div className="group relative flex flex-col p-6 transition-all bg-white border-b border-ui-border hover:bg-gradient-to-r hover:from-white hover:to-blue-50/30 last:border-0 first:rounded-t-xl last:rounded-b-xl">
    {isRecommended && (
      <div className="flex items-center gap-1.5 mb-4 text-[10px] font-black uppercase tracking-widest text-brand-primary bg-blue-50 w-fit px-2 py-0.5 rounded shadow-sm">
        <Database size={12} className="animate-pulse" /> Neo4j Graph Match
      </div>
    )}
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center text-xl font-black border border-blue-100 rounded-xl w-14 h-14 bg-blue-50/50 text-brand-primary shrink-0 shadow-inner">
          {job.company_name ? job.company_name.charAt(0) : 'C'}
        </div>
        <div>
          <h3 className="text-[17px] font-extrabold leading-tight cursor-pointer text-gray-900 group-hover:text-brand-primary group-hover:underline transition-colors">
            {job.job_title}
          </h3>
          <div className="mt-1.5 text-sm font-bold text-gray-700">{job.company_name}</div>
          <div className="flex items-center gap-2 mt-1 text-xs font-semibold text-gray-400">
             {job.location || 'Remote'} • {job.remote_type || 'Hybrid'}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-4">
             <span className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-black uppercase tracking-tighter text-emerald-700 rounded-full bg-emerald-50 border border-emerald-100 shadow-sm"><Zap size={10} fill="currentColor"/> Actively hiring</span>
             <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-tighter text-gray-500 bg-gray-50 border border-gray-100 rounded-full">{job.employment_type || 'Full-time'}</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end gap-3 self-center">
          <Link to={`/job/${job.job_id}`}>
            <button className="px-6 py-2.5 text-sm font-black transition-all bg-brand-primary text-white rounded-full hover:bg-brand-hover shadow-lg shadow-brand-primary/20 hover:shadow-brand-hover/30 hover:-translate-y-0.5 active:translate-y-0">
              Details
            </button>
          </Link>
          {isRecommended && (
             <div className="flex items-center gap-1 text-[10px] font-bold text-brand-primary uppercase opacity-60">
                <span>94% Fit</span>
             </div>
          )}
      </div>
    </div>
  </div>
);

// --- MAIN HOME COMPONENT ---
export default function Home({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(location.pathname === '/jobs' ? 'jobs' : 'feed');
  const [showInfoPopover, setShowInfoPopover] = useState(false);

  useEffect(() => {
    setActiveTab(location.pathname === '/jobs' ? 'jobs' : 'feed');
  }, [location.pathname]);

  const [jobs, setJobs] = useState([]); 
  const [graphRecommendations, setGraphRecommendations] = useState([]); 
  const [news, setNews] = useState([]);
  const [recommendedNews, setRecommendedNews] = useState([]);
  const [savedItemIds, setSavedItemIds] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [isPollActive, setIsPollActive] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']); 
  const fileInputRef = useRef(null);

  // Unified Fetching
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [postsRes, jobsRes, newsRes] = await Promise.all([
          axios.get('http://localhost:3001/api/posts'),
          axios.get('http://localhost:3001/api/graph-jobs'),
          axios.get('http://localhost:3001/api/news')
        ]);
        
        setPosts(postsRes.data);
        setJobs(jobsRes.data);
        setNews(newsRes.data);

        if (user?.user_id) {
          const [savedRes, recNewsRes, recJobsRes] = await Promise.all([
             axios.get(`http://localhost:3001/api/saved/${user.user_id}`),
             axios.get(`http://localhost:3001/api/news/recommendations/${user.user_id}`),
             axios.get(`http://localhost:3001/api/graph-recommendations/${user.user_id}`)
          ]);

          setSavedItemIds(savedRes.data.map(i => i.targetId));
          setRecommendedNews(recNewsRes.data);
          if (recJobsRes.data.success) setGraphRecommendations(recJobsRes.data.data);
        }
      } catch (err) {
        console.error("Data Fetch Error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.user_id]);

  const handleCreatePost = async () => {
    const isPolled = isPollActive && pollQuestion.trim() !== '';
    if (!newPostContent.trim() && !imagePreview && !isPolled) return;
    
    let pollData = null;
    if (isPolled) {
      const validOptions = pollOptions.filter(opt => opt.trim() !== '');
      if (validOptions.length < 2) {
        toast.error("Add at least 2 options for the poll");
        return;
      }
      pollData = {
        question: pollQuestion,
        options: validOptions.map(opt => ({ text: opt, votes: [] }))
      };
      console.log("Creating post with poll:", pollData);
    }

    try {
      const payload = {
        userId: user.user_id,
        authorName: `${user.first_name} ${user.last_name}`,
        authorHeadline: user.user_type === 'employer' ? "Employer" : "Professional",
        content: newPostContent,
        media: imagePreview ? [imagePreview] : [],
        poll: pollData
      };

      const res = await axios.post('http://localhost:3001/api/posts', payload);
      
      if (res.data.success) {
        setPosts([res.data.post, ...posts]);
        setNewPostContent('');
        setImagePreview(null);
        setIsPollActive(false);
        setPollQuestion('');
        setPollOptions(['', '']);
        toast.success("Spread the word!", { icon: '🚀' });
      }
    } catch (err) {
      console.error("Post Creation Error:", err);
      toast.error("Failed to share your post");
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  if (!user) {
    return (
      <div className="flex-1 bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-50 to-transparent opacity-50 z-0"></div>
        <div className="max-w-[1200px] mx-auto px-6 py-24 lg:py-32 grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-10 animate-in fade-in slide-in-from-left-8 duration-700">
             <div className="inline-block px-4 py-1.5 bg-blue-50 text-brand-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-100">
                Future of Work Powered by AI
             </div>
             <h1 className="text-6xl lg:text-7xl font-black text-gray-900 leading-[1.05] tracking-tighter">
                Connect. Innovate. <br/> <span className="text-brand-primary">Succeed Together.</span>
             </h1>
             <p className="text-xl text-gray-500 max-w-lg leading-relaxed font-medium">
                Experience the next-gen professional network built on a cutting-edge polyglot architecture. MySQL for speed, Neo4j for intelligence.
             </p>
             <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button onClick={() => navigate('/signup')} className="px-10 py-5 bg-brand-primary text-white rounded-full font-black text-lg hover:bg-brand-hover shadow-2xl shadow-brand-primary/30 transition-all hover:-translate-y-1 active:translate-y-0">
                  Get Started Free
                </button>
                <div className="flex items-center gap-3 px-6 py-4">
                   <div className="flex -space-x-3">
                      {[1,2,3,4].map(i => <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-gray-200"></div>)}
                   </div>
                   <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Join 10k+ Pioneers</span>
                </div>
             </div>
          </div>
          
          <div className="relative group animate-in fade-in scale-95 duration-1000 delay-300">
             <div className="absolute inset-0 bg-blue-400 rounded-3xl blur-[120px] opacity-10 group-hover:opacity-20 transition-opacity"></div>
             <div className="bg-white/80 backdrop-blur-xl border border-white/50 p-8 rounded-[40px] shadow-2xl relative z-10">
                <div className="grid grid-cols-2 gap-6">
                   <div className="p-6 bg-gradient-to-br from-gray-900 to-slate-800 rounded-3xl text-white shadow-xl">
                      <BarChart2 className="text-brand-accent mb-4" size={32}/>
                      <h4 className="text-3xl font-black mb-1">500+</h4>
                      <p className="text-xs uppercase font-black text-gray-400 tracking-widest">Active Jobs</p>
                   </div>
                   <div className="p-6 bg-blue-50 border border-blue-100 rounded-3xl text-brand-primary">
                      <LayoutDashboard className="mb-4" size={32}/>
                      <h4 className="text-3xl font-black mb-1">120</h4>
                      <p className="text-xs uppercase font-black opacity-60 tracking-widest">Tech Partners</p>
                   </div>
                   <div className="col-span-2 p-8 bg-gray-50 border border-gray-100 rounded-[32px]">
                      <div className="flex items-center gap-3 mb-6">
                         <div className="p-3 bg-brand-primary rounded-2xl shadow-lg shadow-brand-primary/20">
                            <Database className="text-white" size={24} />
                         </div>
                         <h3 className="text-lg font-black text-gray-900 tracking-tight uppercase">Logic Engine Engaged</h3>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                         {['Neo4j Graph', 'Mongo Elastic', 'PostgreSQL'].map(t => (
                            <div key={t} className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-[10px] font-black text-center text-gray-600 uppercase tracking-tighter">
                               {t}
                            </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8 flex flex-col lg:flex-row gap-8 min-h-screen">
      
      {/* LEFT SIDEBAR: PROFILE & ANALYTICS */}
      <aside className="w-full lg:w-[260px] flex flex-col gap-4 sticky top-24 self-start animate-in fade-in slide-in-from-bottom-4 duration-500">
         <div className="premium-card overflow-hidden group">
            <div className="h-20 bg-gradient-to-br from-brand-primary to-indigo-900 relative">
               <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div className="px-4 pb-6 flex flex-col items-center">
               <div className="w-20 h-20 -mt-10 rounded-2xl bg-white border-4 border-white shadow-xl flex items-center justify-center text-3xl font-black text-white bg-gradient-to-br from-brand-primary to-brand-hover relative z-10 transition-transform group-hover:scale-105 duration-300">
                  {user.first_name[0]}
               </div>
               <h2 className="mt-4 text-lg font-black text-gray-900 flex items-center gap-2 group-hover:text-brand-primary transition-colors">
                  {user.first_name} {user.last_name}
                  <Zap size={14} className="text-yellow-400 fill-current" />
               </h2>
               <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Software Engineer</p>
            </div>
            
            <div className="border-t border-gray-50 bg-gray-50/50 p-2 space-y-1">
               {[
                 { label: 'Profile Views', val: 42, color: 'text-brand-primary' },
                 { label: 'Connections', val: 120, color: 'text-gray-900' },
                 { label: 'Post Impressions', val: '8.4k', color: 'text-indigo-600' }
               ].map((stat, i) => (
                 <div key={i} className="flex justify-between items-center p-2 rounded-lg hover:bg-white transition-all cursor-pointer group">
                    <span className="text-[11px] font-black text-gray-400 tracking-tighter uppercase group-hover:text-gray-600">{stat.label}</span>
                    <span className={`text-xs font-black ${stat.color}`}>{stat.val}</span>
                 </div>
               ))}
            </div>
         </div>

         <div className="premium-card p-5">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Trending Skills</h3>
            <div className="flex flex-wrap gap-2">
               {['React.js', 'Node.js', 'Neo4j', 'FastAPI', 'UI Design'].map(s => (
                  <span key={s} className="px-3 py-1 bg-white border border-gray-100 shadow-sm rounded-full text-[10px] font-bold text-gray-600 hover:border-brand-primary transition-colors cursor-pointer">
                    {s}
                  </span>
               ))}
            </div>
         </div>
      </aside>

      {/* CENTER: FEED & JOBS */}
      <main className="flex-1 flex flex-col gap-6 animate-in fade-in duration-700 delay-100">
         
         {/* POST CREATOR (Global - only in feed) */}
         {activeTab === 'feed' && (
           <div className="premium-card p-5 bg-white shadow-xl shadow-blue-900/[0.03]">
              <div className="flex gap-4">
                 <div className="w-12 h-12 rounded-xl bg-brand-primary flex items-center justify-center text-white font-black shrink-0 shadow-lg shadow-brand-primary/20">
                   {user.first_name[0]}
                 </div>
                 <div className="flex-1 space-y-3">
                    <textarea 
                       value={newPostContent}
                       onChange={(e) => setNewPostContent(e.target.value)}
                       placeholder="What's happening in your startup?"
                       className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-primary/10 transition-all resize-none min-h-[50px] placeholder:text-gray-400"
                    />
                    
                    {imagePreview && (
                       <div className="relative rounded-2xl overflow-hidden border border-gray-100 group">
                          <img src={imagePreview} className="w-full max-h-[300px] object-cover" alt="preview"/>
                          <button 
                            onClick={() => setImagePreview(null)}
                            className="absolute top-3 right-3 p-2 bg-black/50 text-white rounded-full backdrop-blur-md hover:bg-red-500 transition-colors"
                          >
                             <X size={16} />
                          </button>
                       </div>
                    )}

                    {isPollActive && (
                       <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl animate-in slide-in-from-top-2 duration-300">
                          <input 
                            type="text"
                            placeholder="Ask a question..."
                            value={pollQuestion}
                            onChange={(e) => setPollQuestion(e.target.value)}
                            className="w-full bg-white border border-gray-100 p-3 rounded-xl text-sm font-bold focus:outline-none focus:border-emerald-300 mb-3"
                          />
                          <div className="space-y-2">
                             {pollOptions.map((opt, i) => (
                                <div key={i} className="relative group">
                                   <input 
                                     type="text"
                                     placeholder={`Option ${i+1}`}
                                     value={opt}
                                     onChange={(e) => {
                                        const newOpts = [...pollOptions];
                                        newOpts[i] = e.target.value;
                                        setPollOptions(newOpts);
                                     }}
                                     className="w-full bg-white border border-gray-100 p-2.5 pl-4 pr-10 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-300"
                                   />
                                   {pollOptions.length > 2 && (
                                      <button 
                                        onClick={() => setPollOptions(pollOptions.filter((_, idx) => idx !== i))}
                                        className="absolute right-2 top-2 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                         <X size={14}/>
                                      </button>
                                   )}
                                </div>
                             ))}
                          </div>
                          {pollOptions.length < 4 && (
                             <button 
                               onClick={() => setPollOptions([...pollOptions, ''])}
                               className="mt-3 text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                             >
                                <Plus size={12}/> Add Option
                             </button>
                          )}
                       </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                       <div className="flex gap-2">
                          <button 
                            onClick={() => fileInputRef.current.click()}
                            className="flex items-center gap-2 px-4 py-2 text-gray-500 hover:bg-blue-50 hover:text-brand-primary rounded-full transition-all"
                          >
                             <ImageIcon size={18}/>
                             <span className="text-xs font-black uppercase tracking-widest">Media</span>
                          </button>
                          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload}/>
                          
                          <button 
                            onClick={() => setIsPollActive(!isPollActive)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${isPollActive ? 'bg-emerald-100 text-emerald-600' : 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                          >
                             <BarChart2 size={18}/>
                             <span className="text-xs font-black uppercase tracking-widest">Poll</span>
                          </button>
                       </div>
                       
                       {(newPostContent.trim() || imagePreview) && (
                          <button 
                            onClick={handleCreatePost}
                            className="px-8 py-2 bg-brand-primary text-white text-xs font-black uppercase tracking-widest rounded-full shadow-lg shadow-brand-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                          >
                            Post
                          </button>
                       )}
                    </div>
                 </div>
              </div>
           </div>
         )}

         {/* LIST CONTENT */}
         <div className="flex flex-col gap-4">
            {activeTab === 'feed' ? (
               posts.map(p => <PostCard key={p._id} post={p} currentUser={user} isSavedInitial={savedItemIds.includes(p._id)} />)
            ) : (
               <div className="premium-card">
                  <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                     <h2 className="text-xl font-black text-gray-900 tracking-tight">Open Opportunities</h2>
                     <div className="flex gap-2">
                        <button className="p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:text-brand-primary transition-colors"><Filter size={20}/></button>
                        <button className="p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:text-brand-primary transition-colors"><LayoutDashboard size={20}/></button>
                     </div>
                  </div>
                  <div className="divide-y divide-gray-50">
                     {graphRecommendations.map(j => <JobCard key={j.job_id} job={j} isRecommended={true} />)}
                     {jobs.filter(j => !graphRecommendations.find(gj => gj.job_id === j.job_id)).map(j => <JobCard key={j.job_id} job={j} />)}
                  </div>
               </div>
            )}
         </div>
      </main>

      {/* RIGHT SIDEBAR: NEWS & RECS */}
      <aside className="w-full lg:w-[320px] flex flex-col gap-4 sticky top-24 self-start animate-in fade-in slide-in-from-right-4 duration-500 delay-200">
         
         {/* TECH NEWS SECTION */}
         <div className="premium-card p-6 relative">
            <div className="flex items-center justify-between mb-6">
               <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-[0.1em]">Talent Intelligence</h3>
               <div className="relative group/info">
                  <button 
                    onClick={() => setShowInfoPopover(!showInfoPopover)}
                    className="p-1.5 bg-gray-100 text-gray-500 rounded-lg hover:bg-brand-primary hover:text-white transition-all shadow-sm"
                  >
                     <Info size={14}/>
                  </button>
                  {showInfoPopover && (
                     <div className="absolute top-fully right-0 mt-3 w-56 p-4 bg-gray-900 text-white rounded-2xl shadow-2xl z-20 animate-in fade-in zoom-in-95 duration-200">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-brand-accent mb-2">How it works</p>
                        <p className="text-xs leading-relaxed opacity-80">Our intelligence engine curates real-time startup news specifically tailored to your skill graph.</p>
                        <button onClick={() => setShowInfoPopover(false)} className="mt-4 text-[9px] font-black uppercase text-brand-accent">Got it</button>
                     </div>
                  )}
               </div>
            </div>

            <div className="space-y-6">
               {news.slice(0, 4).map((item, i) => (
                  <div key={i} onClick={() => navigate(`/news/${item._id}`)} className="group cursor-pointer">
                     <div className="flex justify-between items-start gap-3">
                        <h4 className="text-[13px] font-extrabold leading-snug text-gray-800 group-hover:text-brand-primary transition-colors underline-offset-4 decoration-brand-accent/20">
                           {item.title}
                        </h4>
                        <ArrowUpRight size={14} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-all pointer-events-none" />
                     </div>
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">
                        {item.date} • {item.readers || 'n/a'} Visionaries
                     </p>
                  </div>
               ))}
            </div>

            <button 
               onClick={() => navigate('/news/all')} 
               className="w-full mt-8 py-3 text-[11px] font-black text-brand-primary bg-blue-50/50 rounded-xl hover:bg-brand-primary hover:text-white transition-all uppercase tracking-[0.2em]"
            >
               View Big Picture
            </button>
         </div>

         {/* RECOMMENDED FOR YOU (Dynamic) */}
         {recommendedNews.length > 0 && (
           <div className="premium-card p-6 bg-gradient-to-br from-indigo-900 to-slate-900 text-white overflow-hidden relative">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-brand-accent/20 blur-3xl"></div>
              <h3 className="text-[11px] font-black uppercase tracking-widest text-brand-accent mb-6 flex items-center gap-2">
                 <Sparkles size={14} className="animate-bounce" /> Personalized for you
              </h3>
              
              <div className="space-y-4 relative z-10">
                 {recommendedNews.slice(0, 2).map((item, i) => (
                    <div key={i} onClick={() => navigate(`/news/${item._id}`)} className="p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                       <h4 className="text-xs font-bold leading-relaxed">{item.title}</h4>
                       <div className="flex items-center gap-2 mt-2 opacity-60">
                          <span className="text-[9px] font-black uppercase">{item.author}</span>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
         )}

         {/* FOOTER MINI */}
         <div className="flex flex-wrap gap-x-4 gap-y-2 p-2 px-4 opacity-50 transition-opacity hover:opacity-100">
            {['About', 'Privacy', 'Legal', 'Help'].map(f => (
               <span key={f} className="text-[10px] font-black uppercase tracking-widest cursor-pointer hover:text-brand-primary">{f}</span>
            ))}
            <p className="w-full text-[9px] font-bold text-gray-400 mt-2">TalentSolutions © 2026</p>
         </div>
      </aside>

    </div>
  );
}
