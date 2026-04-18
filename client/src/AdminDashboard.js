import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck, Activity, LogOut,
  Clock, RefreshCw, Users, MessageSquare, Trash2,
  Database, HardDrive, BarChart, Search
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [activeTab,  setActiveTab]  = useState('logs');
  const [logs,       setLogs]       = useState([]);
  const [users,      setUsers]      = useState([]);
  const [posts,      setPosts]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const navigate = useNavigate();

  const storedStr = localStorage.getItem('user');
  const authRef   = useRef(storedStr ? JSON.parse(storedStr) : null);
  const auth      = authRef.current;
  const userId    = auth?.user_id;

  useEffect(() => {
    if (!auth) { navigate('/login'); return; }

    if (auth.user_type !== 'admin') {
      toast.error('Access Denied: Administrative privileges required.');
      navigate('/');
      return;
    }

    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const headers = { userid: userId };
      if (activeTab === 'logs') {
        const res = await axios.get('http://localhost:3001/api/admin/logs', { headers });
        setLogs(res.data);
      } else if (activeTab === 'users') {
        const res = await axios.get('http://localhost:3001/api/admin/users', { headers });
        setUsers(res.data);
      } else if (activeTab === 'posts') {
        const res = await axios.get('http://localhost:3001/api/admin/posts', { headers });
        setPosts(res.data);
      }
    } catch (err) {
      console.error('Admin fetch error:', err);
      toast.error('Access Denied or Server Error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure? This will permanently delete the user account.")) return;
    try {
      await axios.delete(`http://localhost:3001/api/admin/users/${id}`, { headers: { userid: userId } });
      toast.success("User deleted");
      setUsers(users.filter(u => u.user_id !== id));
    } catch (err) { toast.error("Failed to delete user"); }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axios.delete(`http://localhost:3001/api/admin/posts/${id}`, { headers: { userid: userId } });
      toast.success("Post removed");
      setPosts(posts.filter(p => p._id !== id));
    } catch (err) { toast.error("Failed to delete post"); }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const filteredUsers = users.filter(u => 
    `${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && logs.length === 0 && users.length === 0 && posts.length === 0) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-emerald-500 font-mono text-sm tracking-widest animate-pulse">
      [ SYSTEM AUTHENTICATING... ]
    </div>
  );

  return (
    <div className="min-h-screen font-sans bg-[#0a0a0a] text-zinc-300 selection:bg-emerald-500 selection:text-white">

      {/* ── TOP NAV ─────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-8 py-4 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-zinc-800/50">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
            <ShieldCheck size={24} className="text-emerald-400"/>
          </div>
          <div>
            <h1 className="text-sm font-black text-white uppercase tracking-[0.2em]">Cortex Control</h1>
            <div className="flex items-center gap-2 mt-0.5">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
               <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">Root: <span className="text-emerald-400">{auth?.first_name}</span></p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center bg-zinc-900 border border-zinc-800 rounded-full px-3 py-1.5 mr-4 focus-within:border-emerald-500/50 transition-colors">
            <Search size={14} className="text-zinc-500 mr-2"/>
            <input 
              type="text" 
              placeholder="Query system..." 
              className="bg-transparent text-xs outline-none w-40"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={fetchAll}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 hover:text-white transition-all shadow-sm"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""}/> Sync
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase text-red-400 bg-red-400/5 border border-red-400/10 rounded-lg hover:bg-red-400/10 transition-all"
          >
            <LogOut size={12}/> Kill Session
          </button>
        </div>
      </nav>

      {/* ── SIDEBAR TABS ─────────────────────────────────────────────────── */}
      <div className="flex min-h-[calc(100vh-73px)]">
        <aside className="w-64 border-r border-zinc-800/50 p-6 space-y-8 hidden lg:block">
            <div>
                <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em] mb-4">Core Modules</p>
                <nav className="space-y-1">
                    {[
                        { id: 'logs',  label: 'Audit Engine', icon: Activity,  color: 'emerald' },
                        { id: 'users', label: 'User Directory', icon: Users,     color: 'blue' },
                        { id: 'posts', label: 'Feed Content',  icon: MessageSquare, color: 'indigo' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === tab.id ? 'bg-zinc-900 text-white shadow-lg border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'}`}
                        >
                            <tab.icon size={18} className={activeTab === tab.id ? `text-${tab.color}-400` : "group-hover:text-zinc-400"} />
                            <span className="text-xs font-bold uppercase tracking-wider">{tab.label}</span>
                        </button>
                    ))}
                </nav>
            </div>

            <div className="pt-6 border-t border-zinc-800/50">
                <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em] mb-4">System Status</p>
                <div className="space-y-4">
                    <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-zinc-500 uppercase">SQL Latency</span>
                            <span className="text-[10px] font-bold text-emerald-400">12ms</span>
                        </div>
                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 w-1/4"></div>
                        </div>
                    </div>
                </div>
            </div>
        </aside>

        {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
        <main className="flex-1 p-8 overflow-y-auto">
            
            {activeTab === 'logs' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-4xl font-black text-white tracking-tighter">System Audit</h2>
                            <p className="mt-1 text-sm text-zinc-500">Real-time PostgreSQL database triggers tracking platform activity.</p>
                        </div>
                        <div className="text-right">
                             <div className="text-2xl font-black text-white leading-none">{logs.length}</div>
                             <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mt-1">Events Captured</div>
                        </div>
                    </div>

                    <div className="border border-zinc-800/50 rounded-2xl bg-zinc-900/20 overflow-hidden shadow-2xl backdrop-blur-sm">
                        <table className="w-full text-left text-sm border-collapse">
                            <thead>
                                <tr className="bg-zinc-900/60 border-b border-zinc-800">
                                    <th className="px-8 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Timestamp</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Type</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Context</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/50">
                                {logs.map(log => (
                                    <tr key={log.log_id} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-5 font-mono text-[11px] text-zinc-500 whitespace-nowrap">
                                            {new Date(log.created_at).toLocaleString()}
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">{log.action_type}</span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <pre className="text-[10px] text-zinc-400 font-mono overflow-x-auto max-w-sm">{JSON.stringify(log.details)}</pre>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-4xl font-black text-white tracking-tighter">User Directory</h2>
                            <p className="mt-1 text-sm text-zinc-500">Manage platform access and account health for all roles.</p>
                        </div>
                        <div className="text-right">
                             <div className="text-2xl font-black text-white leading-none">{users.length}</div>
                             <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mt-1">Total Identities</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredUsers.map(u => (
                            <div key={u.user_id} className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl group transition-all hover:border-emerald-500/30 hover:shadow-[0_0_20px_rgba(16,185,129,0.05)]">
                                <div className="flex items-start justify-between">
                                    <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-emerald-400 font-black">
                                        {u.first_name?.[0]}
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${u.user_type === 'admin' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                                        {u.user_type}
                                    </span>
                                </div>
                                <div className="mt-4">
                                    <h3 className="text-sm font-black text-white tracking-tight">{u.first_name} {u.last_name}</h3>
                                    <p className="text-[11px] text-zinc-500 truncate">{u.email}</p>
                                </div>
                                <div className="mt-6 flex items-center justify-between pt-4 border-t border-zinc-800/50">
                                    <span className="text-[10px] text-zinc-600 font-bold uppercase">Member Since: {new Date(u.created_at).toLocaleDateString()}</span>
                                    {u.user_type !== 'admin' && (
                                        <button 
                                            onClick={() => handleDeleteUser(u.user_id)}
                                            className="p-1.5 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-400/5 rounded-lg"
                                        >
                                            <Trash2 size={16}/>
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'posts' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-4xl font-black text-white tracking-tighter">Content Feed</h2>
                            <p className="mt-1 text-sm text-zinc-500">Moderating global MongoDB persistent posts and community updates.</p>
                        </div>
                        <div className="text-right">
                             <div className="text-2xl font-black text-white leading-none">{posts.length}</div>
                             <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mt-1">Total Fragments</div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {posts.map(p => (
                            <div key={p._id} className="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-between group transition-all hover:border-emerald-500/20">
                                <div className="flex items-start gap-4 flex-1">
                                    <div className="w-12 h-12 bg-zinc-800 border border-zinc-700 rounded-xl flex items-center justify-center shrink-0">
                                        <MessageSquare size={20} className="text-zinc-600"/>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-black text-white tracking-tight">{p.authorName}</span>
                                            <span className="text-[10px] text-zinc-600 tracking-tighter uppercase font-bold">{new Date(p.createdAt).toLocaleString()}</span>
                                        </div>
                                        <p className="mt-1 text-sm text-zinc-400 leading-relaxed max-w-2xl">{p.content}</p>
                                        <div className="flex items-center gap-4 mt-3">
                                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{p.likes?.length || 0} Likes</span>
                                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{p.comments?.length || 0} Comments</span>
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleDeletePost(p._id)}
                                    className="p-3 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-400/5 rounded-xl border border-transparent hover:border-red-400/10"
                                >
                                    <Trash2 size={20}/>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </main>
      </div>

    </div>
  );
}