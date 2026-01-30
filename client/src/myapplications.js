import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin, Calendar, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchApps = async () => {
      try {
        const res = await axios.get(`http://localhost:3001/api/my-applications/${user.user_id}`);
        setApps(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, [navigate]);

  // Helper to get badge color based on status
  const getStatusBadge = (status) => {
    switch(status) {
      case 'accepted': return <span className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase"><CheckCircle size={12}/> Offer Accepted</span>;
      case 'rejected': return <span className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold uppercase"><XCircle size={12}/> Rejected</span>;
      case 'interview': return <span className="flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold uppercase"><Calendar size={12}/> Interview</span>;
      default: return <span className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold uppercase"><Clock size={12}/> {status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-8">
          <Link to="/" className="mr-4 p-2 bg-white rounded-full hover:bg-gray-100 transition shadow-sm">
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading history...</div>
        ) : apps.length === 0 ? (
          <div className="bg-white p-10 rounded-xl shadow-sm text-center">
            <h3 className="text-xl font-medium text-gray-900 mb-2">No applications yet</h3>
            <p className="text-gray-500 mb-6">Start applying to jobs to see them here!</p>
            <Link to="/">
              <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700">Browse Jobs</button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {apps.map((app) => (
              <div key={app.application_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                
                <div className="flex gap-4">
                  <div className="w-16 h-16 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-2xl">
                    {app.company_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{app.job_title}</h3>
                    <p className="text-gray-600 text-sm mb-2">{app.company_name}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><MapPin size={12}/> {app.location}</span>
                      <span className="flex items-center gap-1"><Calendar size={12}/> Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                   {getStatusBadge(app.status)}
                   <Link to={`/job/${app.job_id}`} className="text-indigo-600 font-medium text-sm hover:underline">
                     View Job
                   </Link>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}