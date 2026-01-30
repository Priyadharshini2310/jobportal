import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { User, MapPin, Plus, Trash2, Briefcase, Award, ArrowLeft } from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [selectedSkill, setSelectedSkill] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('intermediate');

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user) { navigate('/login'); return; }

    const fetchData = async () => {
      try {
        // 1. Get Profile Data
        const res = await axios.get(`http://localhost:3001/api/user-profile/${user.user_id}`);
        setProfile(res.data);

        // 2. Get All Skills for dropdown
        const skillsRes = await axios.get('http://localhost:3001/api/skills');
        setAllSkills(skillsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, navigate]);

  const handleAddSkill = async () => {
    if (!selectedSkill) return;
    try {
      await axios.post('http://localhost:3001/api/user-skills', {
        seekerId: profile.user.seeker_id,
        skillId: selectedSkill,
        level: selectedLevel
      });
      // Refresh Page Data
      const res = await axios.get(`http://localhost:3001/api/user-profile/${user.user_id}`);
      setProfile(res.data);
      setSelectedSkill('');
    } catch (err) {
      alert("Could not add skill (maybe duplicate?)");
    }
  };

  const handleDeleteSkill = async (id) => {
    if(!window.confirm("Remove this skill?")) return;
    try {
      await axios.delete(`http://localhost:3001/api/user-skills/${id}`);
      // Optimistic update
      setProfile({
        ...profile,
        skills: profile.skills.filter(s => s.seeker_skill_id !== id)
      });
    } catch (err) {
      alert("Failed to delete");
    }
  };

  if (loading) return <div className="p-10 text-center">Loading Profile...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center mb-8">
            <Link to="/" className="mr-4 p-2 bg-white rounded-full hover:bg-gray-100 transition shadow-sm">
                <ArrowLeft size={20} className="text-gray-600" />
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Left: User Card */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-3xl font-bold mx-auto mb-4">
                    {profile.user.first_name.charAt(0)}
                </div>
                <h2 className="text-xl font-bold">{profile.user.first_name} {profile.user.last_name}</h2>
                <p className="text-gray-500 text-sm mb-4">{profile.user.headline || 'Job Seeker'}</p>
                <div className="flex items-center justify-center text-gray-400 text-sm gap-1">
                    <MapPin size={14}/> {profile.user.current_location}
                </div>
            </div>
          </div>

          {/* Right: Skills & Exp */}
          <div className="md:col-span-2 space-y-6">
            
            {/* SKILLS SECTION */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                    <Award className="mr-2 text-indigo-600" size={20}/> Skills & Expertise
                </h3>
                
                {/* Add Skill Form */}
                <div className="flex gap-2 mb-6 p-4 bg-gray-50 rounded-lg">
                    <select 
                        className="flex-1 p-2 border rounded text-sm"
                        value={selectedSkill}
                        onChange={(e) => setSelectedSkill(e.target.value)}
                    >
                        <option value="">Select a skill...</option>
                        {allSkills.map(s => <option key={s.skill_id} value={s.skill_id}>{s.skill_name}</option>)}
                    </select>
                    <select 
                        className="p-2 border rounded text-sm"
                        value={selectedLevel}
                        onChange={(e) => setSelectedLevel(e.target.value)}
                    >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                        <option value="expert">Expert</option>
                    </select>
                    <button onClick={handleAddSkill} className="bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700">
                        <Plus size={20}/>
                    </button>
                </div>

                {/* Skill List */}
                <div className="flex flex-wrap gap-2">
                    {profile.skills.map(skill => (
                        <span key={skill.seeker_skill_id} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-50 text-indigo-700 border border-indigo-100">
                            <span className="font-medium mr-2">{skill.skill_name}</span>
                            <span className="text-xs opacity-75 mr-2">({skill.proficiency_level})</span>
                            <button onClick={() => handleDeleteSkill(skill.seeker_skill_id)} className="text-indigo-400 hover:text-red-500">
                                <Trash2 size={14}/>
                            </button>
                        </span>
                    ))}
                </div>
            </div>

            {/* EXPERIENCE SECTION */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                    <Briefcase className="mr-2 text-indigo-600" size={20}/> Work Experience
                </h3>
                <div className="space-y-6">
                    {profile.experience.map(exp => (
                        <div key={exp.experience_id} className="border-l-2 border-gray-200 pl-4">
                            <h4 className="font-bold text-gray-800">{exp.job_title}</h4>
                            <p className="text-sm text-indigo-600 font-medium">{exp.company_name}</p>
                            <p className="text-xs text-gray-400 mb-2">
                                {new Date(exp.start_date).toLocaleDateString()} - 
                                {exp.is_current ? ' Present' : new Date(exp.end_date).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-600">{exp.description}</p>
                        </div>
                    ))}
                    {profile.experience.length === 0 && <p className="text-gray-500 text-sm">No experience added yet.</p>}
                </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}