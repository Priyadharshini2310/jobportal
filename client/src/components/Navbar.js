import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Briefcase, Search, X, 
  Building2, Globe, LogOut, 
  MessageSquare, Network, Users, Server, Bell, Settings
} from 'lucide-react';

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => { 
      e.preventDefault(); 
      if (searchTerm.trim()) {
         navigate(`/jobs?q=${encodeURIComponent(searchTerm)}`);
      } else {
         navigate('/jobs');
      }
  };

  const clearSearch = () => { 
      setSearchTerm(''); 
      if (location.pathname === '/jobs') {
         navigate('/jobs');
      }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    if (setUser) setUser(null);
    navigate("/login");
  };

  const isEmployer = user?.user_type === 'employer';
  const isAdmin = user?.user_type === 'admin' || user?.is_admin == 1;

  const isActive = (path, tab = null) => {
    if (path === '/') return location.pathname === '/' || (location.pathname === '/jobs' && !user);
    if (path === '/employer-dashboard' && tab) {
      if (location.pathname === '/employer-dashboard') {
         const currentTab = location.state?.activeTab || 'applicants';
         return currentTab === tab;
      }
      return false;
    }
    return location.pathname === path;
  };

  const navItemClass = (active) => `flex flex-col items-center pt-1 transition-all border-b-2 h-full justify-center px-3 relative group ${active ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-400 hover:text-gray-900'}`;

  if (['/login', '/signup', '/admin'].includes(location.pathname)) {
      return null;
  }

  return (
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-ui-border shadow-sm shrink-0">
        <div className="flex items-center justify-between h-16 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2 mr-6 cursor-pointer group">
              <div className="p-1.5 rounded-xl bg-brand-primary shadow-lg shadow-brand-primary/20 group-hover:scale-110 transition-transform">
                <span className="px-1 text-xl font-black text-white">ts</span>
              </div>
              <span className="hidden text-xl font-black tracking-tighter text-gray-900 sm:block group-hover:text-brand-primary transition-colors">
                TalentSolutions
              </span>
            </Link>
            
            {user && (
                <form onSubmit={handleSearch} className="relative items-center hidden lg:flex">
                   <Search className="absolute w-4 h-4 text-gray-400 left-4" />
                   <input 
                      type="text" 
                      value={searchTerm} 
                      onChange={(e) => setSearchTerm(e.target.value)} 
                      placeholder="Search for everything..." 
                      className="w-[280px] bg-gray-50 py-2.5 pl-11 pr-10 text-xs font-bold transition-all border border-gray-100 rounded-full outline-none hover:bg-white hover:border-brand-primary/30 focus:bg-white focus:border-brand-primary focus:w-[420px] focus:shadow-xl focus:shadow-brand-primary/5" 
                   />
                   {searchTerm && <button type="button" onClick={clearSearch} className="absolute right-4 top-3"><X size={14} className="text-gray-400 hover:text-gray-800"/></button>}
                </form>
            )}
          </div>
            
          <div className="flex items-center gap-1 h-full text-[10px] font-black uppercase tracking-[0.1em]">
            {user ? (
              <>
                 {isEmployer ? (
                    <>
                         <Link to="/" className={navItemClass(isActive('/'))}>
                           <Globe size={20} className={isActive('/') ? "fill-blue-50" : ""} /> <span className="hidden mt-1 lg:inline">Feed</span>
                         </Link>
                         <Link to="/network" className={navItemClass(isActive('/network'))}>
                           <Network size={20} /> <span className="hidden mt-1 lg:inline">Network</span>
                         </Link>
                         
                         <button onClick={() => navigate("/employer-dashboard", { state: { activeTab: 'applicants' } })} className={navItemClass(isActive('/employer-dashboard', 'applicants'))}>
                           <Users size={20} /> <span className="hidden mt-1 lg:inline">Candidates</span>
                         </button>
                         <button onClick={() => navigate("/employer-dashboard", { state: { activeTab: 'jobs' } })} className={navItemClass(isActive('/employer-dashboard', 'jobs'))}>
                           <Briefcase size={20} /> <span className="hidden mt-1 lg:inline">Jobs</span>
                         </button>
            
                         <Link to="/messages" className={navItemClass(isActive('/messages'))}>
                           <MessageSquare size={20} /> <span className="hidden mt-1 lg:inline">Messaging</span>
                         </Link>
                    </>
                 ) : (
                    <>
                         <Link to="/" className={navItemClass(isActive('/'))}>
                           <Globe size={20} className={isActive('/') ? "fill-blue-50" : ""} /> <span className="hidden mt-1 lg:inline">Feed</span>
                         </Link>
                         
                         <Link to="/network" className={navItemClass(isActive('/network'))}>
                           <Network size={20} /> <span className="hidden mt-1 lg:inline">Network</span>
                         </Link>
        
                         <Link to="/jobs" className={navItemClass(isActive('/jobs'))}>
                           <Briefcase size={20} /> <span className="hidden mt-1 lg:inline">Jobs</span>
                         </Link>
        
                         <Link to="/messages" className={navItemClass(isActive('/messages'))}>
                           <MessageSquare size={20} /> <span className="hidden mt-1 lg:inline">Messaging</span>
                         </Link>
                         
                         <Link to="/applications" className={navItemClass(isActive('/applications'))}>
                           <Building2 size={20} /> <span className="hidden mt-1 lg:inline">Apps</span>
                         </Link>
                    </>
                 )}

                 {isAdmin && (
                    <Link to="/admin" className="flex flex-col items-center justify-center pt-1 text-emerald-600 transition-all border-b-2 border-transparent hover:bg-emerald-50 px-3 rounded-t-xl group">
                      <Server size={20} className="group-hover:scale-110 transition-transform" /> <span className="hidden mt-1 lg:inline font-black">Cortex</span>
                    </Link>
                 )}
                 
                 <div className="hidden lg:block w-px h-8 mx-2 bg-gray-100"></div>
                 
                 <div className="flex items-center gap-2 pl-2">
                    <button onClick={() => navigate('/notifications')} className="p-2 text-gray-400 hover:text-brand-primary transition-colors hover:bg-blue-50 rounded-xl">
                       <Bell size={20} />
                    </button>
                    
                    <div className="group relative">
                        <button onClick={() => navigate('/profile')} className="flex flex-col items-center justify-center h-16 px-2 hover:bg-gray-50 transition-colors">
                           <div className={`flex items-center justify-center w-8 h-8 text-[11px] font-black text-white transition-all rounded-xl bg-gradient-to-br from-brand-primary to-brand-hover shadow-lg shadow-brand-primary/20 ${isActive('/profile') ? 'ring-2 ring-brand-primary/30 ring-offset-2' : ''}`}>
                              {user?.first_name?.charAt(0) || 'U'}
                           </div>
                           <span className="items-center hidden gap-1 mt-1 lg:flex text-gray-900 group-hover:text-brand-primary">Me</span>
                        </button>
                        
                        <div className="absolute right-0 top-[90%] pt-3 w-48 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all translate-y-2 group-hover:translate-y-0 z-[100]">
                            <div className="bg-white border border-gray-100 rounded-2xl shadow-2xl overflow-hidden p-2">
                                <button onClick={() => navigate('/profile')} className="flex items-center gap-3 w-full px-4 py-2.5 text-[11px] font-black text-gray-700 hover:bg-gray-50 rounded-xl transition-colors">
                                    <Settings size={14} /> Settings
                                </button>
                                <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2.5 text-[11px] font-black text-red-600 hover:bg-red-50 rounded-xl transition-colors border-t border-gray-50">
                                    <LogOut size={14} /> Exit Platform
                                </button>
                            </div>
                        </div>
                    </div>
                 </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="px-6 py-2 text-sm font-black text-gray-600 transition-all rounded-full hover:bg-gray-100">Sign in</Link>
                <Link to="/signup" className="px-8 py-2.5 text-sm font-black text-white bg-brand-primary rounded-full hover:bg-brand-hover shadow-lg shadow-brand-primary/20 transition-all hover:-translate-y-0.5">Join Now</Link>
              </div>
            )}
          </div>
        </div>
      </nav>
  );
}
