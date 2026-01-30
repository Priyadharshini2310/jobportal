import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Users, CheckCircle, XCircle, Clock, Star, Briefcase, LogOut } from 'lucide-react';

export default function EmployerDashboard({ setUser }) {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Get current user
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    // Security Check: Kick out if not an employer
    if (!user || user.user_type !== 'employer') {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const res = await axios.get(`http://localhost:3001/api/employer/applications/${user.user_id}`);
        setApplicants(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, navigate]);

  const handleStatusUpdate = async (appId, newStatus) => {
    try {
      await axios.post('http://localhost:3001/api/employer/update-status', {
        applicationId: appId,
        status: newStatus
      });
      
      // Optimistic UI Update: Update the list instantly without reloading
      setApplicants(applicants.map(app => 
        app.application_id === appId ? { ...app, status: newStatus } : app
      ));
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <nav className="bg-slate-900 text-white px-8 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-500 p-1.5 rounded-lg"><Briefcase size={20} className="text-white"/></div>
          <span className="text-xl font-bold">Employer<span className="text-indigo-400">Portal</span></span>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-slate-300">Welcome, {user?.first_name}</span>
          <button onClick={handleLogout} className="flex items-center gap-2 text-red-400 hover:text-red-300 transition">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Candidate Overview</h1>
        <p className="text-gray-500 mb-8">Review and manage incoming applications.</p>

        {loading ? (
          <div className="text-center py-20">Loading candidates...</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-gray-700">Candidate</th>
                  <th className="px-6 py-4 font-semibold text-gray-700">Role Applied For</th>
                  <th className="px-6 py-4 font-semibold text-gray-700">Match Score</th>
                  <th className="px-6 py-4 font-semibold text-gray-700">Experience</th>
                  <th className="px-6 py-4 font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-4 font-semibold text-gray-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {applicants.map((app) => (
                  <tr key={app.application_id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{app.first_name} {app.last_name}</div>
                      <div className="text-sm text-gray-500">{app.email}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{app.job_title}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                        <Star size={12} className="mr-1 fill-indigo-800" /> {app.match_score || 0}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{app.years_of_experience} Years</td>
                    <td className="px-6 py-4">
                      {/* Dynamic Status Badge */}
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase
                        ${app.status === 'accepted' ? 'bg-green-100 text-green-800' : 
                          app.status === 'rejected' ? 'bg-red-100 text-red-800' : 
                          app.status === 'interview' ? 'bg-purple-100 text-purple-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button 
                        onClick={() => handleStatusUpdate(app.application_id, 'interview')}
                        className="text-purple-600 hover:bg-purple-50 p-2 rounded transition" title="Schedule Interview">
                        <Clock size={18} />
                      </button>
                      <button 
                        onClick={() => handleStatusUpdate(app.application_id, 'accepted')}
                        className="text-green-600 hover:bg-green-50 p-2 rounded transition" title="Hire">
                        <CheckCircle size={18} />
                      </button>
                      <button 
                        onClick={() => handleStatusUpdate(app.application_id, 'rejected')}
                        className="text-red-600 hover:bg-red-50 p-2 rounded transition" title="Reject">
                        <XCircle size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {applicants.length === 0 && (
              <div className="p-10 text-center text-gray-500">No applications received yet.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}