import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, Network as NetworkIcon, Search, Share2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Network() {
  const [recommendations, setRecommendations] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [myConnections, setMyConnections] = useState([]);
  const [connectionsCount, setConnectionsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // 🔍 Search states
  const [recSearch, setRecSearch] = useState('');
  const [connSearch, setConnSearch] = useState('');

  const navigate = useNavigate();
  const storedUserStr = localStorage.getItem('user');
  const user = storedUserStr ? JSON.parse(storedUserStr) : null;
  const userId = user?.user_id;

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }

    const fetchNetwork = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:3001/api/network/recommendations/${userId}`);
        setRecommendations(res.data);

        const pendRes = await axios.get(`http://localhost:3001/api/network/pending/${userId}`);
        setPendingRequests(pendRes.data);

        const countRes = await axios.get(`http://localhost:3001/api/network/connections/count/${userId}`);
        if (countRes.data.success) setConnectionsCount(countRes.data.count);

        const myConnsRes = await axios.get(`http://localhost:3001/api/network/connections/${userId}`);
        if (Array.isArray(myConnsRes.data)) setMyConnections(myConnsRes.data);
      } catch (err) {
        toast.error("Network services currently unavailable");
      } finally {
        setLoading(false);
      }
    };

    fetchNetwork();
  }, [userId, navigate]);

  const handleConnect = async (receiverId) => {
    try {
      await axios.post('http://localhost:3001/api/network/connect', { senderId: userId, receiverId });
      toast.success("Connection request sent!");
      setRecommendations(prev => prev.filter(r => r.user_id !== receiverId));
    } catch (err) {
      toast.error("Failed to connect");
    }
  };

  const handleAccept = async (senderId) => {
    try {
      await axios.put('http://localhost:3001/api/network/accept', { senderId, receiverId: userId });
      toast.success("Connection accepted!");
      setPendingRequests(prev => prev.filter(p => p.user_id !== senderId));
    } catch (err) {
      toast.error("Failed to accept connection");
    }
  };

  const handleIgnore = async (senderId) => {
    try {
      await axios.put('http://localhost:3001/api/network/ignore', { senderId, receiverId: userId });
      toast.success("Connection ignored.");
      setPendingRequests(prev => prev.filter(p => p.user_id !== senderId));
    } catch (err) {
      toast.error("Failed to ignore connection");
    }
  };

  // Filtered lists
  const filteredRecs = recommendations.filter(r =>
    `${r.first_name} ${r.last_name}`.toLowerCase().includes(recSearch.toLowerCase())
  );
  const filteredConns = myConnections.filter(c =>
    `${c.first_name} ${c.last_name}`.toLowerCase().includes(connSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen font-sans bg-[#F3F2EF]">
      <div className="flex justify-center max-w-[1200px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 gap-6">

        {/* LEFT SIDEBAR */}
        <div className="hidden lg:block w-[280px] shrink-0">
          <div className="mb-4 bg-white border border-gray-200 shadow-sm rounded-xl">
            <h2 className="px-4 py-3 text-base font-semibold text-gray-900 border-b border-gray-100">Manage my network</h2>
            <ul className="py-2 text-sm font-semibold text-gray-500">
              <li className="flex items-center justify-between px-4 py-2 transition cursor-pointer hover:bg-gray-100">
                <span className="flex items-center gap-3"><Users size={20}/> Connections</span>
                <span className="text-gray-900">{connectionsCount}</span>
              </li>
              <li className="flex items-center justify-between px-4 py-2 transition cursor-pointer hover:bg-gray-100">
                <span className="flex items-center gap-3"><UserPlus size={20}/> Contacts</span>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-primary mb-2">
              <NetworkIcon size={14}/> Smart Recommendations
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed font-medium">
              Curated based on mutual connections using Neo4j Triadic Closure algorithm.
            </p>
          </div>
        </div>

        {/* MAIN FEED */}
        <div className="flex-1 max-w-[800px] space-y-4">

          {/* INVITATIONS */}
          {pendingRequests.length === 0 ? (
            <div className="flex items-center justify-between p-4 bg-white border border-gray-200 shadow-sm rounded-xl">
              <h2 className="text-base font-semibold text-gray-900">No pending invitations</h2>
              <button className="text-sm font-semibold text-gray-500 transition hover:text-gray-900">Manage</button>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 shadow-sm rounded-xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <h2 className="text-base font-semibold text-gray-900">Invitations ({pendingRequests.length})</h2>
                <button className="text-sm font-semibold text-gray-500 transition hover:text-gray-900">Manage</button>
              </div>
              <div className="divide-y divide-gray-100">
                {pendingRequests.map(req => (
                  <div key={req.user_id} className="flex items-center justify-between p-4 transition hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 text-lg font-bold text-white rounded-full bg-brand-primary">
                        {req.first_name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900">{req.first_name} {req.last_name}</h3>
                        <p className="text-xs text-gray-500">{req.user_type === 'employer' ? 'Recruiter' : 'Job Seeker'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleIgnore(req.user_id)} className="px-4 py-1.5 text-sm font-bold text-gray-600 transition rounded-full hover:bg-gray-200">Ignore</button>
                      <button onClick={() => handleAccept(req.user_id)} className="px-4 py-1.5 text-sm font-bold text-brand-primary transition border rounded-full border-brand-primary hover:bg-blue-50">Accept</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MY CONNECTIONS with Search */}
          {myConnections.length > 0 && (
            <div className="bg-white border border-gray-200 shadow-sm rounded-xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <h2 className="text-base font-semibold text-gray-900">My Connections ({myConnections.length})</h2>
              </div>
              {/* 🔍 Connections Search */}
              <div className="px-4 py-2 border-b border-gray-100">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-2.5 text-gray-400"/>
                  <input
                    type="text"
                    value={connSearch}
                    onChange={e => setConnSearch(e.target.value)}
                    placeholder="Search connections..."
                    className="w-full py-1.5 pl-9 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-brand-primary transition"
                  />
                  {connSearch && <button onClick={() => setConnSearch('')} className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"><X size={13}/></button>}
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {filteredConns.length === 0 ? (
                  <div className="py-6 text-center text-sm text-gray-400 font-semibold">No connections match "{connSearch}"</div>
                ) : filteredConns.map(conn => (
                  <div key={conn.user_id} className="flex items-center justify-between p-4 transition hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 text-lg font-bold text-white rounded-full bg-brand-primary">
                        {conn.first_name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900">{conn.first_name} {conn.last_name}</h3>
                        <p className="text-xs text-gray-500">{conn.user_type === 'employer' ? 'Recruiter' : 'Job Seeker'}</p>
                      </div>
                    </div>
                    <span className="px-4 py-1.5 text-sm font-bold text-brand-primary rounded-full bg-blue-50">Connected</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RECOMMENDATIONS with Search */}
          <div className="bg-white border border-gray-200 shadow-sm rounded-xl">
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-gray-900">People you may know</h2>
                <span className="text-xs font-bold text-gray-400">{filteredRecs.length} suggestions</span>
              </div>
              {/* 🔍 Recommendations Search */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-gray-400"/>
                <input
                  type="text"
                  value={recSearch}
                  onChange={e => setRecSearch(e.target.value)}
                  placeholder="Search people..."
                  className="w-full py-1.5 pl-9 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-brand-primary transition"
                />
                {recSearch && <button onClick={() => setRecSearch('')} className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"><X size={13}/></button>}
              </div>
            </div>

            {loading ? (
              <div className="py-10 text-center text-gray-500 font-bold">Loading recommendations...</div>
            ) : filteredRecs.length === 0 ? (
              <div className="py-10 text-center text-gray-500">
                {recSearch ? `No people found matching "${recSearch}"` : 'No recommendations right now. Connect with more people!'}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredRecs.map(req => (
                  <div key={req.user_id} className="relative flex flex-col items-center p-4 transition border border-gray-200 shadow-sm rounded-xl hover:shadow-md group">
                    <div className="absolute top-0 left-0 right-0 h-16 bg-gray-200 rounded-t-xl group-hover:bg-gradient-to-br from-blue-100 to-gray-200"></div>
                    <div className="relative z-10 flex flex-col items-center w-full mt-4">
                      <div className="flex items-center justify-center w-24 h-24 mb-3 text-4xl font-bold text-white border-4 border-white shadow-sm rounded-full bg-brand-primary">
                        {req.first_name?.charAt(0) || 'U'}
                      </div>
                      <h3 className="text-base font-bold text-center text-gray-900 leading-tight">
                        {req.first_name} {req.last_name}
                      </h3>
                      <p className="mt-1 text-xs text-center text-gray-500">
                        {req.user_type === 'employer' ? 'Recruiter' : 'Job Seeker'}
                      </p>
                      <div className="flex items-center justify-center w-full gap-1 mt-2 text-xs text-gray-400">
                        <Share2 size={12}/> Based on mutual connections
                      </div>
                      <button
                        onClick={() => handleConnect(req.user_id)}
                        className="w-full py-1.5 mt-4 text-sm font-bold transition border rounded-full text-brand-primary border-brand-primary hover:bg-blue-50 hover:border-brand-hover focus:ring-2 focus:ring-brand-primary/20"
                      >
                        Connect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
