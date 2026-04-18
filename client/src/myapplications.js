import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase, Search, MoreHorizontal, Bookmark, X, ChevronDown
} from 'lucide-react';

const STATUS_COLORS = {
  SUBMITTED: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  INTERVIEW:  'bg-purple-100 text-purple-800 border-purple-200',
  ACCEPTED:   'bg-green-100  text-green-800  border-green-200',
  HIRED:      'bg-green-100  text-green-800  border-green-200',
  REJECTED:   'bg-red-100    text-red-800    border-red-200',
};
const STATUS_DOT = {
  SUBMITTED: 'bg-yellow-400',
  INTERVIEW:  'bg-purple-500',
  ACCEPTED:   'bg-green-500',
  HIRED:      'bg-green-500',
  REJECTED:   'bg-red-500',
};

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy]             = useState('DATE');

  const navigate = useNavigate();
  const storedUserStr = localStorage.getItem('user');
  const user   = storedUserStr ? JSON.parse(storedUserStr) : null;
  const userId = user?.user_id;

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:3001/api/graph-applications/${userId}`);
        setApplications(res.data);
      } catch (err) {
        console.error("Failed to fetch applications", err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [userId, navigate]);

  // Dynamic sidebar counts
  const counts = {
    ALL:       applications.length,
    SUBMITTED: applications.filter(a => (a.status||'SUBMITTED').toUpperCase() === 'SUBMITTED').length,
    INTERVIEW: applications.filter(a => a.status?.toUpperCase() === 'INTERVIEW').length,
    ACCEPTED:  applications.filter(a => ['ACCEPTED','HIRED'].includes(a.status?.toUpperCase())).length,
    REJECTED:  applications.filter(a => a.status?.toUpperCase() === 'REJECTED').length,
  };

  // Apply search + status filter + sort
  let filtered = applications.filter(app => {
    const matchSearch = search === '' ||
      app.job_title?.toLowerCase().includes(search.toLowerCase()) ||
      app.company_name?.toLowerCase().includes(search.toLowerCase());

    const s = (app.status || 'SUBMITTED').toUpperCase();
    const matchStatus = statusFilter === 'ALL' ||
      s === statusFilter ||
      (statusFilter === 'ACCEPTED' && s === 'HIRED');

    return matchSearch && matchStatus;
  });

  if (sortBy === 'STATUS') {
    const order = ['INTERVIEW', 'ACCEPTED', 'HIRED', 'SUBMITTED', 'REJECTED'];
    filtered = [...filtered].sort((a, b) =>
      order.indexOf((a.status||'SUBMITTED').toUpperCase()) - order.indexOf((b.status||'SUBMITTED').toUpperCase())
    );
  }

  const SIDEBAR_ITEMS = [
    { key: 'ALL',       label: 'All Applications' },
    { key: 'SUBMITTED', label: 'Applied' },
    { key: 'INTERVIEW', label: 'Interviews' },
    { key: 'ACCEPTED',  label: 'Offers' },
    { key: 'REJECTED',  label: 'Rejected' },
  ];

  return (
    <div className="min-h-screen font-sans bg-[#F3F2EF] flex flex-col">
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-6">

        {/* LEFT SIDEBAR */}
        <div className="w-full md:w-[250px] shrink-0">
          <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-xl">
            <h2 className="px-5 py-4 text-base font-bold text-gray-900 border-b border-gray-100">My Jobs</h2>
            <ul className="py-2">
              {SIDEBAR_ITEMS.map(item => (
                <li
                  key={item.key}
                  onClick={() => setStatusFilter(item.key)}
                  className={`flex items-center justify-between px-5 py-3 text-sm font-bold border-l-4 cursor-pointer transition-colors
                    ${statusFilter === item.key
                      ? 'text-brand-primary border-brand-primary bg-blue-50/50'
                      : 'text-gray-600 border-transparent hover:bg-gray-50 hover:text-gray-900'}`}
                >
                  {item.label}
                  <span className={statusFilter === item.key ? 'text-brand-primary' : 'text-gray-400'}>
                    {counts[item.key]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* CENTER FEED */}
        <div className="flex-1">
          <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-xl">

            {/* Header with search + sort */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h1 className="text-lg font-bold text-gray-900">
                  {SIDEBAR_ITEMS.find(i => i.key === statusFilter)?.label || 'Applications'}
                </h1>
                <span className="text-xs font-bold tracking-wide text-gray-500 uppercase">{filtered.length} results</span>
              </div>

              <div className="flex gap-3">
                {/* 🔍 Search bar */}
                <div className="relative flex-1">
                  <Search size={15} className="absolute left-3 top-2.5 text-gray-400"/>
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by job title or company..."
                    className="w-full py-2 pl-9 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-brand-primary transition"
                  />
                  {search && (
                    <button onClick={() => setSearch('')} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
                      <X size={14}/>
                    </button>
                  )}
                </div>

                {/* Sort dropdown */}
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="appearance-none pl-3 pr-8 py-2 text-sm font-semibold bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-brand-primary cursor-pointer"
                  >
                    <option value="DATE">Sort: Date</option>
                    <option value="STATUS">Sort: Status</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-2 top-3 text-gray-400 pointer-events-none"/>
                </div>
              </div>
            </div>

            {/* Applications List */}
            {loading ? (
              <div className="py-20 font-medium text-center text-gray-500">Loading your applications...</div>
            ) : filtered.length === 0 ? (
              <div className="py-20 text-center">
                <Bookmark size={48} className="mx-auto mb-4 text-gray-300"/>
                <h3 className="text-lg font-bold text-gray-900">
                  {search || statusFilter !== 'ALL' ? 'No matching applications' : 'No applications yet'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {search ? `No results for "${search}"` : 'When you apply for a job, it will show up here.'}
                </p>
                {(search || statusFilter !== 'ALL') ? (
                  <button onClick={() => { setSearch(''); setStatusFilter('ALL'); }} className="px-5 py-2 mt-4 text-sm font-bold text-brand-primary border border-brand-primary rounded-full hover:bg-blue-50 transition">
                    Clear filters
                  </button>
                ) : (
                  <button onClick={() => navigate('/jobs')} className="px-6 py-2 mt-6 text-sm font-bold text-white transition-colors rounded-full bg-brand-primary hover:bg-brand-hover">
                    Search Jobs
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-gray-100">
                {filtered.map((app, idx) => {
                  const statusStr = (app.status || 'SUBMITTED').toUpperCase();
                  const displayStatus = statusStr === 'SUBMITTED' ? 'Applied' : statusStr;
                  const dotColor  = STATUS_DOT[statusStr]  || 'bg-gray-300';
                  const badgeColor = STATUS_COLORS[statusStr] || 'bg-gray-100 text-gray-600 border-gray-200';

                  return (
                    <div key={idx} className="flex items-start justify-between p-6 transition-colors hover:bg-gray-50">
                      <div className="flex gap-4">
                        <div className="flex items-center justify-center text-xl font-bold bg-gray-100 border border-gray-200 rounded-lg w-14 h-14 text-brand-primary shrink-0">
                          {app.company_name?.charAt(0) || 'C'}
                        </div>
                        <div>
                          <h2 className="text-lg font-bold leading-tight text-gray-900 group-hover:text-brand-primary">
                            {app.job_title}
                          </h2>
                          <div className="mt-1 text-sm font-medium text-gray-700">{app.company_name}</div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {app.location} {app.remote_type ? `(${app.remote_type})` : ''} • Applied {new Date(app.applied_at).toLocaleDateString()}
                          </div>

                          <div className="flex items-center gap-3 mt-3">
                            <div className="flex items-center gap-1.5 text-sm font-bold text-gray-700">
                              <div className={`w-2.5 h-2.5 rounded-full ${dotColor}`}></div>
                              {displayStatus}
                            </div>
                            <span className={`px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase border rounded-full ${badgeColor}`}>
                              {displayStatus}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-3">
                        <button className="text-gray-400 transition-colors hover:text-gray-900"><MoreHorizontal size={20}/></button>
                        <button
                          onClick={() => navigate(`/job/${app.job_id}`)}
                          className="text-sm font-bold text-gray-500 hover:text-brand-primary hover:underline"
                        >
                          View details
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}