import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Briefcase, Search, Filter, 
  Building2, Globe, X, 
  Bookmark, Settings, Bell, SlidersHorizontal
} from 'lucide-react';

// --- Job Card Component ---
const JobCard = ({ job }) => (
  <div className="flex flex-col p-5 transition-colors bg-white border-b border-gray-100 group hover:bg-gray-50 last:border-0">
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center text-xl font-bold border border-gray-200 rounded-lg w-14 h-14 bg-gray-50 text-brand-primary shrink-0">
          {job.company_name ? job.company_name.charAt(0) : 'C'}
        </div>
        <div>
          <h3 className="text-lg font-bold leading-tight cursor-pointer text-brand-primary hover:underline">
            {job.job_title}
          </h3>
          <div className="mt-1 text-sm font-medium text-gray-900">{job.company_name}</div>
          <div className="flex items-center gap-1.5 mt-1 text-sm text-gray-500">
            {job.location || 'Remote'} <span className="text-gray-300">•</span> {job.remote_type || 'Hybrid'}
          </div>
          <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-gray-500">
            <span className="flex items-center gap-1 px-2 py-0.5 text-green-700 rounded bg-green-50">
              <Briefcase size={12}/> Actively hiring
            </span>
            <span className="text-gray-400">•</span>
            <span>{job.employment_type || 'Full-time'}</span>
            {job.salary_min && (
              <>
                <span className="text-gray-400">•</span>
                <span className="text-brand-primary font-bold">
                  ₹{(job.salary_min / 100000).toFixed(1)}L
                  {job.salary_max ? `–₹${(job.salary_max / 100000).toFixed(1)}L` : '+'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <Link to={`/job/${job.job_id}`}>
          <button className="px-5 py-2 text-sm font-bold transition-all border-2 rounded-full border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white">
            Apply
          </button>
        </Link>
      </div>
    </div>
  </div>
);

// --- Main Jobs Page ---
export default function Jobs({ user }) {
  const [jobs, setJobs]             = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading]       = useState(true);
  const [showFilter, setShowFilter] = useState(false);

  // Filter & sort state
  const [filterType, setFilterType]     = useState('');
  const [filterRemote, setFilterRemote] = useState('');
  const [sortBy, setSortBy]             = useState('');

  const navigate = useNavigate();

  const fetchJobs = async (query = '') => {
    try {
      setLoading(true);
      const url = query
        ? `http://localhost:3001/api/graph-jobs?q=${encodeURIComponent(query)}`
        : 'http://localhost:3001/api/graph-jobs';
      const res = await axios.get(url);
      setJobs(res.data);
    } catch (err) {
      console.error('Neo4j Jobs Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.user_id]);

  const handleSearch = (e) => { e.preventDefault(); fetchJobs(searchTerm); };
  const clearSearch  = () => { setSearchTerm(''); fetchJobs(''); };
  const clearFilters = () => { setFilterType(''); setFilterRemote(''); setSortBy(''); };
  const hasFilters   = filterType || filterRemote || sortBy;

  // In-memory filter + sort
  let displayJobs = jobs.filter(job => {
    if (filterType   && (job.employment_type || '') !== filterType)   return false;
    if (filterRemote && (job.remote_type     || '') !== filterRemote) return false;
    return true;
  });
  if (sortBy === 'salary_high') displayJobs = [...displayJobs].sort((a, b) => (b.salary_max || 0) - (a.salary_max || 0));
  else if (sortBy === 'salary_low') displayJobs = [...displayJobs].sort((a, b) => (a.salary_min || 0) - (b.salary_min || 0));
  else if (sortBy === 'latest') displayJobs = [...displayJobs].sort((a, b) => new Date(b.posted_date) - new Date(a.posted_date));

  return (
    <div className="flex flex-col min-h-screen font-sans bg-[#F3F2EF]">

      {/* ── NAVBAR ─────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 mr-2 cursor-pointer" onClick={() => navigate('/')}>
              <div className="p-1 rounded bg-brand-primary">
                <span className="px-1 text-xl font-bold text-white">ts</span>
              </div>
            </div>
            <form onSubmit={handleSearch} className="relative items-center hidden md:flex">
              <Search className="absolute w-4 h-4 text-gray-500 left-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search jobs..."
                className="w-[280px] bg-[#EEF3F8] py-1.5 pl-10 pr-8 text-sm font-medium transition-all border border-transparent rounded-md outline-none hover:bg-gray-200 focus:bg-white focus:border-gray-300 focus:w-[320px]"
              />
              {searchTerm && (
                <button type="button" onClick={clearSearch} className="absolute right-3 top-2">
                  <X size={14} className="text-gray-500 hover:text-gray-800"/>
                </button>
              )}
            </form>
          </div>

          <div className="flex items-center gap-6 text-xs font-medium text-gray-500">
            <button onClick={() => navigate('/')} className="flex flex-col items-center pt-1 text-gray-500 transition-colors border-b-2 border-transparent hover:text-brand-primary">
              <Globe size={22}/> <span className="hidden mt-1 md:inline">Feed</span>
            </button>
            <button onClick={() => navigate('/jobs')} className="flex flex-col items-center pt-1 transition-colors border-b-2 text-brand-primary border-brand-primary">
              <Briefcase size={22} className="fill-current"/> <span className="hidden mt-1 md:inline">Jobs</span>
            </button>
            <button onClick={() => navigate('/applications')} className="flex flex-col items-center pt-1 text-gray-500 transition-colors border-b-2 border-transparent hover:text-brand-primary">
              <Building2 size={22}/> <span className="hidden mt-1 md:inline">My Apps</span>
            </button>
            <div className="hidden w-px h-8 mx-1 bg-gray-200 sm:block"></div>
            <button onClick={() => navigate('/profile')} className="flex flex-col items-center pt-1 text-gray-500 transition-all hover:text-brand-primary group">
              <div className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white transition-all rounded-full bg-brand-primary group-hover:ring-2 ring-brand-primary/50 ring-offset-1">
                {user?.first_name?.charAt(0) || 'U'}
              </div>
              <span className="items-center hidden gap-1 mt-1 md:flex">Me</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ── MAIN LAYOUT ────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-center lg:justify-between gap-6">

        {/* LEFT SIDEBAR */}
        <div className="hidden lg:flex flex-col w-[250px] shrink-0 space-y-4 sticky top-20 self-start">
          <div className="w-full overflow-hidden bg-white border border-gray-200 shadow-sm rounded-xl">
            <ul className="flex flex-col py-2">
              <li className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-700 transition-colors cursor-pointer hover:bg-gray-100 hover:text-brand-primary">
                <Bookmark size={18} className="text-gray-500"/> My jobs
              </li>
              <li className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-700 transition-colors cursor-pointer hover:bg-gray-100 hover:text-brand-primary">
                <Bell size={18} className="text-gray-500"/> Job alerts
              </li>
              <li className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-700 transition-colors cursor-pointer hover:bg-gray-100 hover:text-brand-primary">
                <Settings size={18} className="text-gray-500"/> Application settings
              </li>
            </ul>
          </div>

          {/* 🌟 FILTER TOGGLE BUTTON */}
          <button
            onClick={() => setShowFilter(v => !v)}
            className={`flex items-center justify-center w-full gap-2 py-3 text-sm font-bold transition-colors border rounded-full
              ${showFilter || hasFilters
                ? 'bg-brand-primary text-white border-brand-primary shadow-sm'
                : 'text-brand-primary border-blue-200 hover:bg-blue-50 hover:border-brand-primary'}`}
          >
            <SlidersHorizontal size={16}/>
            {hasFilters ? `Filters active (${[filterType, filterRemote, sortBy].filter(Boolean).length})` : 'Filter Results'}
          </button>

          {/* 🌟 FILTER PANEL */}
          {showFilter && (
            <div className="w-full bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden animate-fade-in">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                <h3 className="text-sm font-bold text-gray-900">Filter & Sort</h3>
                {hasFilters && (
                  <button onClick={clearFilters} className="text-xs font-bold text-red-500 hover:underline">Clear all</button>
                )}
              </div>
              <div className="p-4 space-y-5">

                {/* Job Type */}
                <div>
                  <p className="mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">Job Type</p>
                  {['Full-time', 'Part-time', 'Contract', 'Internship'].map(t => (
                    <label key={t} className="flex items-center gap-2.5 py-1.5 cursor-pointer group">
                      <input
                        type="radio" name="jobType"
                        checked={filterType === t}
                        onChange={() => setFilterType(filterType === t ? '' : t)}
                        className="accent-brand-primary w-4 h-4"
                      />
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900">{t}</span>
                    </label>
                  ))}
                </div>

                <hr className="border-gray-100"/>

                {/* Work Mode */}
                <div>
                  <p className="mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">Work Mode</p>
                  {['On-site', 'Remote', 'Hybrid'].map(r => (
                    <label key={r} className="flex items-center gap-2.5 py-1.5 cursor-pointer group">
                      <input
                        type="radio" name="remote"
                        checked={filterRemote === r}
                        onChange={() => setFilterRemote(filterRemote === r ? '' : r)}
                        className="accent-brand-primary w-4 h-4"
                      />
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900">{r}</span>
                    </label>
                  ))}
                </div>

                <hr className="border-gray-100"/>

                {/* Sort By */}
                <div>
                  <p className="mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">Sort By</p>
                  {[
                    { value: 'latest',      label: 'Most Recent' },
                    { value: 'salary_high', label: 'Salary: High → Low' },
                    { value: 'salary_low',  label: 'Salary: Low → High' },
                  ].map(opt => (
                    <label key={opt.value} className="flex items-center gap-2.5 py-1.5 cursor-pointer group">
                      <input
                        type="radio" name="sortBy"
                        checked={sortBy === opt.value}
                        onChange={() => setSortBy(sortBy === opt.value ? '' : opt.value)}
                        className="accent-brand-primary w-4 h-4"
                      />
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CENTER COLUMN */}
        <div className="flex flex-col flex-1 space-y-4">

          {/* Search Hero */}
          <div className="w-full p-6 bg-white border border-gray-200 shadow-sm rounded-xl">
            <h1 className="mb-2 text-xl font-bold text-gray-900">Explore the TalentSolutions Network</h1>
            <p className="mb-5 text-sm text-gray-500">Discover opportunities curated by Neo4j graph matching for your profile.</p>
            <form onSubmit={handleSearch} className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute w-5 h-5 text-gray-400 top-3.5 left-4" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search by title or company..."
                  className="w-full py-3 pl-12 pr-4 text-sm font-medium transition-all border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary"
                />
              </div>
              <button type="submit" className="px-8 py-3 text-sm font-bold text-white transition-all rounded-lg shadow-sm bg-brand-primary hover:bg-brand-hover">
                Search
              </button>
            </form>
          </div>

          {/* Results */}
          <div className="w-full overflow-hidden bg-white border border-gray-200 shadow-sm rounded-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-base font-bold text-gray-900">
                {searchTerm ? `Results for "${searchTerm}"` : 'Smart Graph Recommendations'}
              </h2>
              <div className="flex items-center gap-2">
                {hasFilters && (
                  <span className="px-2 py-0.5 text-xs font-bold text-white bg-brand-primary rounded-full">
                    Filtered
                  </span>
                )}
                <span className="text-xs font-bold tracking-wider text-gray-500 uppercase">{displayJobs.length} Results</span>
              </div>
            </div>

            {loading ? (
              <div className="py-20 font-semibold text-center text-gray-500">Loading jobs...</div>
            ) : displayJobs.length > 0 ? (
              <div className="flex flex-col divide-y divide-gray-100">
                {displayJobs.map(job => <JobCard key={job.job_id} job={job} />)}
              </div>
            ) : (
              <div className="py-20 text-center text-gray-500">
                <Search size={48} className="mx-auto mb-4 text-gray-300" />
                <p className="text-base font-bold text-gray-900">No matching jobs found.</p>
                <p className="text-sm mt-1">Try a different search or adjust your filters.</p>
                {hasFilters && (
                  <button onClick={clearFilters} className="mt-4 px-5 py-2 text-sm font-bold text-brand-primary border border-brand-primary rounded-full hover:bg-blue-50 transition">
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="mt-auto bg-white border-t border-gray-200 shrink-0">
        <div className="flex flex-col items-center justify-between gap-4 px-4 py-6 mx-auto max-w-[1200px] md:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="px-1.5 py-0.5 text-lg font-bold text-white rounded bg-brand-primary">ts</div>
            <span className="text-sm font-medium text-gray-500">TalentSolutions Corporation © 2026</span>
          </div>
          <div className="flex flex-wrap items-center justify-center text-sm font-semibold text-gray-500 gap-x-6 gap-y-2">
            <span className="cursor-pointer hover:text-brand-primary hover:underline transition-colors">About</span>
            <span className="cursor-pointer hover:text-brand-primary hover:underline transition-colors">Privacy Policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}