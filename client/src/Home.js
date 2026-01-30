import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Search,
  Filter,
  Building2,
  Globe,
  Clock,
  LogOut,
  Star,
  X,
} from "lucide-react";

// --- COMPONENT: Job Card ---
const JobCard = ({ job, isRecommended }) => (
  <div
    className={`group bg-white p-6 rounded-xl shadow-sm border transition-all duration-200 hover:-translate-y-1 mb-4 
    ${isRecommended ? "border-indigo-200 ring-1 ring-indigo-50 shadow-indigo-100" : "border-gray-100"}`}
  >
    <div className="flex justify-between items-start">
      <div className="flex gap-4">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-xl
          ${isRecommended ? "bg-indigo-100 text-indigo-700" : "bg-indigo-50 text-indigo-600"}`}
        >
          {job.company_name ? job.company_name.charAt(0) : "C"}
        </div>
        <div>
          <h3 className="font-bold text-lg text-gray-900 group-hover:text-indigo-600 transition-colors">
            {job.job_title}
          </h3>
          <div className="flex items-center text-gray-500 text-sm mt-1 space-x-3">
            <span className="flex items-center gap-1">
              <Building2 size={14} /> {job.company_name}
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={14} /> {job.location} ({job.remote_type})
            </span>
          </div>
        </div>
      </div>

      {isRecommended ? (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white flex items-center gap-1">
          <Star size={12} fill="white" /> {job.matching_skill_count} Matches
        </span>
      ) : (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-100">
          {job.employment_type
            ? job.employment_type.replace("_", " ").toUpperCase()
            : "JOB"}
        </span>
      )}
    </div>

    <div className="mt-4 flex items-center justify-between">
      <div className="flex items-center gap-4 text-sm font-medium text-gray-600">
        <span className="flex items-center gap-1 bg-gray-50 px-3 py-1.5 rounded-md">
          <DollarSign size={16} className="text-gray-400" />
          {job.salary_min ? `${job.salary_min / 1000}k` : "N/A"} -
          {job.salary_max ? `${job.salary_max / 1000}k` : "N/A"}
        </span>
        <span className="flex items-center gap-1 text-gray-400 text-xs">
          <Clock size={14} /> Posted{" "}
          {new Date(job.posted_date || Date.now()).toLocaleDateString()}
        </span>
      </div>

      <Link to={`/job/${job.job_id}`}>
        <button
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors
          ${isRecommended ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "bg-black hover:bg-gray-800 text-white"}`}
        >
          View Details
        </button>
      </Link>
    </div>
  </div>
);

// --- COMPONENT: Stat Card ---
const StatCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
    <div
      className={`p-4 rounded-full bg-opacity-10 ${colorClass.replace("text-", "bg-")}`}
    >
      <Icon className={`w-8 h-8 ${colorClass}`} />
    </div>
    <div>
      <p className="text-gray-500 text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
    </div>
  </div>
);

// --- MAIN HOME COMPONENT ---
export default function Home({ user, setUser }) {
  const [jobs, setJobs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [stats, setStats] = useState({ activeJobs: 0, companies: 0 });
  const [searchTerm, setSearchTerm] = useState(""); // NEW STATE
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch Jobs (with optional search query)
  const fetchJobs = async (query = "") => {
    try {
      const url = query
        ? `http://localhost:3001/api/jobs?q=${query}`
        : "http://localhost:3001/api/jobs";

      const jobsRes = await axios.get(url);
      setJobs(jobsRes.data);
    } catch (error) {
      console.error("Jobs Error:", error);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await fetchJobs(); // Load all jobs initially

      try {
        const statsRes = await axios.get("http://localhost:3001/api/stats");
        setStats(statsRes.data);

        if (user && user.user_id) {
          const recRes = await axios.get(
            `http://localhost:3001/api/recommendations/${user.user_id}`,
          );
          setRecommendations(recRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [user]);

  // Handle Search Input
  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs(searchTerm);
  };

  const clearSearch = () => {
    setSearchTerm("");
    fetchJobs("");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setRecommendations([]);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <Globe className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                JobPortal<span className="text-indigo-600">DB</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              {user ? (
                <div className="flex items-center gap-4">
                  {/* --- NEW PROFILE LINK --- */}
                  <button
                    onClick={() => navigate("/profile")}
                    className="text-gray-600 hover:text-indigo-600 font-medium text-sm mr-2"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => navigate("/applications")}
                    className="text-gray-600 hover:text-indigo-600 font-medium text-sm mr-2"
                  >
                    My Applications
                  </button>
                  <span className="text-sm font-medium text-gray-700 hidden sm:block">
                    Welcome, {user.first_name}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-4">
                  <button className="text-gray-500 hover:text-gray-900 font-medium">
                    For Employers
                  </button>
                  <button
                    onClick={() => navigate("/login")}
                    className="bg-black text-white px-5 py-2 rounded-full font-medium text-sm hover:bg-gray-800 transition"
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-white border-b border-gray-200 pb-12 pt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
            Find your <span className="text-indigo-600">next dream job</span>
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl">
            Browse active job listings directly from our live SQL Database.
          </p>

          {/* --- ACTIVE SEARCH BAR --- */}
          <form
            onSubmit={handleSearch}
            className="flex gap-2 max-w-3xl bg-white p-2 rounded-xl shadow-lg border border-gray-100 relative"
          >
            <div className="flex-1 flex items-center px-4 bg-gray-50 rounded-lg">
              <Search className="text-gray-400 w-5 h-5 mr-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Title, Company, or Skill (e.g. React)..."
                className="bg-transparent w-full py-3 outline-none text-gray-700 placeholder-gray-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 rounded-lg font-semibold transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard
            title="Active Jobs"
            value={stats.activeJobs}
            icon={Briefcase}
            colorClass="text-blue-600"
          />
          <StatCard
            title="Companies Hiring"
            value={stats.companies}
            icon={Building2}
            colorClass="text-purple-600"
          />
          <StatCard
            title="New Candidates"
            value="120+"
            icon={Globe}
            colorClass="text-green-600"
          />
        </div>

        {user && recommendations.length > 0 && !searchTerm && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Star className="text-yellow-500 fill-yellow-500" /> Recommended
              for You
            </h2>
            <div className="grid gap-4">
              {recommendations.map((job) => (
                <JobCard key={job.job_id} job={job} isRecommended={true} />
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {searchTerm ? `Results for "${searchTerm}"` : "Latest Openings"}
          </h2>
          <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900 border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium bg-white">
            <Filter size={16} /> Filter
          </button>
        </div>

        <div className="grid gap-4">
          {loading ? (
            <div className="text-center py-20 text-gray-500">
              Loading Database...
            </div>
          ) : jobs.length > 0 ? (
            jobs.map((job) => <JobCard key={job.job_id} job={job} />)
          ) : (
            <div className="text-center py-10 text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
              No jobs found matching your search.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
