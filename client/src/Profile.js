import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin, Plus, Briefcase, Globe, LogOut, Building2,
  Pencil, X, FileText, Download, Upload, Award,
  BookOpen, FolderOpen, Star, Mail, Phone, ExternalLink,
  GraduationCap, ChevronDown, ChevronUp
} from 'lucide-react';
import toast from 'react-hot-toast';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const inputCls    = "w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all text-sm";
const textareaCls = inputCls + " resize-none";

const Field = ({ label, children }) => (
  <div>
    <label className="block mb-1.5 text-sm font-bold text-gray-700">{label}</label>
    {children}
  </div>
);

const LevelBadge = ({ level }) => {
  const map = {
    Expert:       'bg-blue-100 text-blue-800',
    Advanced:     'bg-purple-100 text-purple-800',
    Intermediate: 'bg-yellow-100 text-yellow-800',
    Beginner:     'bg-gray-100 text-gray-700',
  };
  return <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${map[level] || map.Beginner}`}>{level}</span>;
};

const ProfileSection = ({ title, icon: Icon, onAdd, children }) => (
  <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={20} className="text-blue-600" />}
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      </div>
      {onAdd && (
        <button onClick={onAdd} title={`Add ${title}`} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-blue-600 transition-colors">
          <Plus size={22} />
        </button>
      )}
    </div>
    <div className="px-6 py-5">{children}</div>
  </div>
);

const Modal = ({ title, onClose, onSave, saveLabel = 'Save', children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
    <div className="relative w-full max-w-lg bg-white shadow-2xl rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        <button onClick={onClose} className="p-1 text-gray-400 rounded-full hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <X size={20} />
        </button>
      </div>
      <div className="px-6 py-5 space-y-4 overflow-y-auto max-h-[70vh]">{children}</div>
      {onSave && (
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
          <button onClick={onClose} className="px-5 py-2 text-sm font-bold text-gray-600 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors">Cancel</button>
          <button onClick={onSave} className="px-6 py-2 text-sm font-bold text-white rounded-full bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm">{saveLabel}</button>
        </div>
      )}
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Profile() {
  const navigate  = useNavigate();
  const fileRef   = useRef(null);
  const storedStr = localStorage.getItem('user');
  const user      = storedStr ? JSON.parse(storedStr) : null;
  const userId    = user?.user_id;

  // Core data
  const [profile,   setProfile]   = useState(null);
  const [allSkills, setAllSkills] = useState([]);
  const [mongo,     setMongo]     = useState(null);
  const [loading,   setLoading]   = useState(true);

  // UI state
  const [activeModal,   setActiveModal]   = useState(null);
  const [editTarget,    setEditTarget]    = useState(null);
  const [showAllSkills, setShowAllSkills] = useState(false);

  // Blank form templates
  const blankExp     = { jobTitle: '', company: '', location: '', startDate: '', endDate: '', isCurrent: false, description: '' };
  const blankEdu     = { school: '', degree: '', field: '', startYear: '', endYear: '', grade: '', activities: '' };
  const blankSkill   = { name: '', level: 'Intermediate' };
  const blankCert    = { name: '', issuer: '', issueDate: '', credentialUrl: '' };
  const blankProj    = { title: '', description: '', url: '', techStack: '' };
  const blankAbout   = { bio: '', tagline: '', phone: '', email: '', website: '' };

  // Form states
  const [expForm,      setExpForm]      = useState(blankExp);
  const [eduForm,      setEduForm]      = useState(blankEdu);
  const [skillForm,    setSkillForm]    = useState(blankSkill);
  const [certForm,     setCertForm]     = useState(blankCert);
  const [projForm,     setProjForm]     = useState(blankProj);
  const [aboutForm,    setAboutForm]    = useState(blankAbout);
  const [headlineForm, setHeadlineForm] = useState({ headline: '', location: '' });
  const [resumeFile,   setResumeFile]   = useState(null);
  const [resumeFileName, setResumeFileName] = useState('');

  // ── Data loading ──────────────────────────────────────────────────────────

  const reload = async () => {
    try {
      const [profRes, skillsRes] = await Promise.all([
        axios.get(`http://localhost:3001/api/user-profile/${userId}`),
        axios.get('http://localhost:3001/api/skills'),
      ]);
      setProfile(profRes.data);
      setAllSkills(skillsRes.data);

      try {
        const mongoRes = await axios.get(`http://localhost:3001/api/resume/${userId}`, { timeout: 3000 });
        if (mongoRes.data && Object.keys(mongoRes.data).length > 0) {
          const m = mongoRes.data;
          setMongo(m);
          const pi = m.personalInfo || {};
          setAboutForm({ bio: pi.bio || '', tagline: pi.tagline || '', phone: pi.phone || '', email: pi.email || '', website: pi.website || '' });
          if (m.resumeFile) { setResumeFile(m.resumeFile); setResumeFileName(m.resumeFileName || ''); }
        }
      } catch (e) { /* MongoDB optional, skip silently */ }
    } catch (err) {
      toast.error('Error loading profile');
    }
  };

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    (async () => { setLoading(true); await reload(); setLoading(false); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // ── MongoDB helper ────────────────────────────────────────────────────────

  const saveMongo = async (patch) => {
    const merged = { ...(mongo || {}), ...patch };
    const res = await axios.post('http://localhost:3001/api/resume', { userId, resumeData: merged });
    if (res.data.success) setMongo(res.data.resume);
  };

  // ── Experience handlers ───────────────────────────────────────────────────

  const openExp = (exp = null) => {
    setEditTarget(exp);
    setExpForm(exp ? {
      jobTitle: exp.job_title, company: exp.company_name, location: exp.location || '',
      startDate: exp.start_date?.split('T')[0] || '', endDate: exp.end_date?.split('T')[0] || '',
      isCurrent: !!exp.is_current, description: exp.description || ''
    } : blankExp);
    setActiveModal('exp');
  };
  const saveExp = async () => {
    try {
      if (editTarget) await axios.put(`http://localhost:3001/api/experience/${editTarget.experience_id}`, expForm);
      else await axios.post('http://localhost:3001/api/experience', { ...expForm, seekerId: profile.user.seeker_id });
      setActiveModal(null); await reload();
      toast.success(editTarget ? 'Experience updated' : 'Experience added');
    } catch { toast.error('Failed to save experience'); }
  };
  const deleteExp = async () => {
    if (!window.confirm('Delete this experience?')) return;
    try { await axios.delete(`http://localhost:3001/api/experience/${editTarget.experience_id}`); setActiveModal(null); await reload(); toast.success('Deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  // ── Skill handlers ────────────────────────────────────────────────────────

  const openSkill = (skill = null) => {
    setEditTarget(skill);
    setSkillForm(skill ? { name: skill.skill_name || skill.name, level: skill.proficiency_level || skill.level } : blankSkill);
    setActiveModal('skill');
  };
  const saveSkill = async () => {
    if (!skillForm.name) return;
    try {
      if (editTarget) await axios.put(`http://localhost:3001/api/user-skills/${editTarget.seeker_skill_id}`, { level: skillForm.level });
      else await axios.post('http://localhost:3001/api/user-skills', { seekerId: profile.user.seeker_id, skillName: skillForm.name, level: skillForm.level });
      setActiveModal(null); await reload();
      toast.success(editTarget ? 'Skill updated' : 'Skill added');
    } catch { toast.error('Failed to save skill'); }
  };
  const deleteSkill = async () => {
    if (!window.confirm('Remove this skill?')) return;
    try { await axios.delete(`http://localhost:3001/api/user-skills/${editTarget.seeker_skill_id}`); setActiveModal(null); await reload(); toast.success('Removed'); }
    catch { toast.error('Failed'); }
  };

  // ── Headline handler ──────────────────────────────────────────────────────

  const openHeadline = () => {
    setHeadlineForm({ headline: profile.user.headline || '', location: profile.user.current_location || '' });
    setActiveModal('headline');
  };
  const saveHeadline = async () => {
    try {
      await axios.put(`http://localhost:3001/api/user-profile/${userId}/headline`, headlineForm);
      setActiveModal(null); await reload(); toast.success('Profile updated');
    } catch { toast.error('Failed to update'); }
  };

  // ── About handler ─────────────────────────────────────────────────────────

  const saveAbout = async () => {
    try {
      await saveMongo({ personalInfo: { ...(mongo?.personalInfo || {}), bio: aboutForm.bio, tagline: aboutForm.tagline, phone: aboutForm.phone, email: aboutForm.email, website: aboutForm.website } });
      setActiveModal(null); toast.success('About updated!');
    } catch { toast.error('Failed to save'); }
  };

  // ── Education handlers ────────────────────────────────────────────────────

  const openEdu = (edu = null) => { setEditTarget(edu); setEduForm(edu ? { ...edu } : blankEdu); setActiveModal('edu'); };
  const saveEdu = async () => {
    try {
      const list = [...(mongo?.education || [])];
      if (editTarget) { const i = list.indexOf(editTarget); if (i !== -1) list[i] = eduForm; else list.push(eduForm); } else list.push(eduForm);
      await saveMongo({ education: list });
      setActiveModal(null); toast.success('Education saved!');
    } catch { toast.error('Failed'); }
  };
  const deleteEdu = async (edu) => {
    if (!window.confirm('Remove this education entry?')) return;
    try { await saveMongo({ education: (mongo?.education || []).filter(e => e !== edu) }); toast.success('Removed'); }
    catch { toast.error('Failed'); }
  };

  // ── Certification handlers ────────────────────────────────────────────────

  const openCert = (cert = null) => { setEditTarget(cert); setCertForm(cert ? { ...cert } : blankCert); setActiveModal('cert'); };
  const saveCert = async () => {
    try {
      const list = [...(mongo?.certifications || [])];
      if (editTarget) { const i = list.indexOf(editTarget); if (i !== -1) list[i] = certForm; else list.push(certForm); } else list.push(certForm);
      await saveMongo({ certifications: list });
      setActiveModal(null); toast.success('Certification saved!');
    } catch { toast.error('Failed'); }
  };
  const deleteCert = async (cert) => {
    try { await saveMongo({ certifications: (mongo?.certifications || []).filter(c => c !== cert) }); toast.success('Removed'); }
    catch { toast.error('Failed'); }
  };

  // ── Project handlers ──────────────────────────────────────────────────────

  const openProj = (proj = null) => { setEditTarget(proj); setProjForm(proj ? { ...proj } : blankProj); setActiveModal('proj'); };
  const saveProj = async () => {
    try {
      const list = [...(mongo?.projects || [])];
      if (editTarget) { const i = list.indexOf(editTarget); if (i !== -1) list[i] = projForm; else list.push(projForm); } else list.push(projForm);
      await saveMongo({ projects: list });
      setActiveModal(null); toast.success('Project saved!');
    } catch { toast.error('Failed'); }
  };
  const deleteProj = async (proj) => {
    try { await saveMongo({ projects: (mongo?.projects || []).filter(p => p !== proj) }); toast.success('Removed'); }
    catch { toast.error('Failed'); }
  };

  // ── Resume file upload ────────────────────────────────────────────────────

  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('File too large (max 5MB)'); return; }
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await saveMongo({ resumeFile: reader.result, resumeFileName: file.name });
        setResumeFile(reader.result); setResumeFileName(file.name);
        toast.success('Resume uploaded!');
      } catch { toast.error('Upload failed'); }
    };
    reader.readAsDataURL(file);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Guards
  // ─────────────────────────────────────────────────────────────────────────

  if (loading) return <div className="min-h-screen pt-24 text-center bg-gray-100 text-gray-500 text-base font-semibold">Loading Profile...</div>;
  if (!profile?.user) return <div className="min-h-screen pt-24 text-center bg-gray-100 text-red-600 font-bold">Error loading profile. Please try again.</div>;

  const u          = profile.user;
  const isEmployer = u.user_type === 'employer';
  const company    = profile.company || {};
  const education  = mongo?.education      || [];
  const certs      = mongo?.certifications || [];
  const projects   = mongo?.projects       || [];
  const bio        = mongo?.personalInfo?.bio     || '';
  const tagline    = mongo?.personalInfo?.tagline || '';
  const cPhone     = mongo?.personalInfo?.phone   || '';
  const cEmail     = mongo?.personalInfo?.email   || '';
  const cWeb       = mongo?.personalInfo?.website || '';
  const visSkills  = showAllSkills ? profile.skills : profile.skills.slice(0, 8);

  // Profile strength score
  const strengthItems = [
    ['Bio / About',    !!bio],
    ['Headline',       !!u.headline],
    ['Experience',     profile.experience.length > 0],
    ['Education',      education.length > 0],
    ['Skills',         profile.skills.length > 0],
    ['Certifications', certs.length > 0],
    ['Projects',       projects.length > 0],
    ['Resume upload',  !!resumeFile],
  ];
  const strengthScore = Math.round((strengthItems.filter(([, done]) => done).length / strengthItems.length) * 100);
  const strengthLabel = strengthScore >= 90 ? 'All-Star' : strengthScore >= 70 ? 'Advanced' : strengthScore >= 50 ? 'Intermediate' : 'Beginner';
  const strengthColor = strengthScore >= 70 ? 'bg-green-500' : strengthScore >= 50 ? 'bg-yellow-500' : 'bg-red-400';

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen font-sans bg-gray-100 flex flex-col">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center justify-between h-14 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-1">
            <div className="p-1 rounded bg-blue-600"><span className="px-1 text-xl font-bold text-white">ts</span></div>
          </Link>
          <div className="flex items-center gap-6 text-xs font-medium text-gray-500">
            <button onClick={() => navigate('/')}     className="flex flex-col items-center hover:text-blue-600"><Globe size={22}/><span className="hidden mt-0.5 md:inline">Home</span></button>
            <button onClick={() => navigate('/jobs')} className="flex flex-col items-center hover:text-blue-600"><Briefcase size={22}/><span className="hidden mt-0.5 md:inline">Jobs</span></button>
            <button onClick={() => { localStorage.removeItem('user'); navigate('/login'); }} className="flex flex-col items-center hover:text-red-500"><LogOut size={22}/><span className="hidden mt-0.5 md:inline">Sign Out</span></button>
          </div>
        </div>
      </nav>

      {/* MAIN GRID */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* LEFT COLUMN */}
        <div className="flex flex-col space-y-4 lg:col-span-2">

          {/* 1. HERO CARD */}
          <div className="relative bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden pb-6">
            {/* Banner */}
            <div className="h-36 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 relative">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 30px,rgba(255,255,255,.3) 30px,rgba(255,255,255,.3) 31px),repeating-linear-gradient(90deg,transparent,transparent 30px,rgba(255,255,255,.3) 30px,rgba(255,255,255,.3) 31px)" }}/>
            </div>

            {/* Avatar */}
            <div className="absolute top-[72px] left-6">
              <div className="flex items-center justify-center w-28 h-28 text-4xl font-bold text-white border-4 border-white rounded-full shadow-md bg-blue-600">
                {u.first_name?.charAt(0)}
              </div>
            </div>

            {/* Edit button */}
            <div className="flex justify-end px-6 pt-3 pb-1">
              <button onClick={openHeadline} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-blue-600 transition-colors" title="Edit intro">
                <Pencil size={18}/>
              </button>
            </div>

            {/* Identity */}
            <div className="px-6 pt-8">
              <h1 className="text-2xl font-bold text-gray-900 leading-tight">{u.first_name} {u.last_name}</h1>
              {tagline && <p className="mt-0.5 text-sm font-semibold text-blue-700">{tagline}</p>}
              <p className="mt-1 text-base text-gray-700">{u.headline || <span className="text-gray-400 italic">Add a headline</span>}</p>

              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500 font-medium">
                {u.current_location && <span className="flex items-center gap-1"><MapPin size={13}/>{u.current_location}</span>}
                {cEmail && <span className="flex items-center gap-1 text-blue-600 cursor-pointer hover:underline"><Mail size={13}/>{cEmail}</span>}
                {cPhone && <span className="flex items-center gap-1"><Phone size={13}/>{cPhone}</span>}
                {cWeb   && <a href={cWeb} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline"><ExternalLink size={13}/>{cWeb}</a>}
              </div>

              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  onClick={() => { setAboutForm({ bio, tagline, phone: cPhone, email: cEmail, website: cWeb }); setActiveModal('about'); }}
                  className="px-5 py-1.5 text-sm font-bold text-white rounded-full bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                  Edit profile
                </button>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-1.5 px-5 py-1.5 text-sm font-bold text-blue-600 border border-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                >
                  <Upload size={14}/> Upload resume
                </button>
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload}/>
                {resumeFile && (
                  <a href={resumeFile} download={resumeFileName} className="flex items-center gap-1.5 px-5 py-1.5 text-sm font-bold text-gray-600 border border-gray-400 rounded-full hover:bg-gray-100 transition-colors">
                    <Download size={14}/> {resumeFileName ? resumeFileName.substring(0, 20) : 'Download Resume'}
                  </a>
                )}
              </div>
            </div>
          </div>

          <ProfileSection
            title="About"
            icon={BookOpen}
            onAdd={isEmployer ? null : () => { setAboutForm({ bio, tagline, phone: cPhone, email: cEmail, website: cWeb }); setActiveModal('about'); }}
          >
            {bio
              ? <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-line">{bio}</p>
              : <p className="text-sm text-gray-400 italic">{isEmployer ? "Professional summary not provided." : "Add a summary — who you are, what you do, and what you are looking for."}</p>
            }
          </ProfileSection>

          {isEmployer && company.company_name && (
             <ProfileSection title="Company Verification" icon={Building2}>
                <div className="flex items-start gap-4">
                   <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-xl font-black text-brand-primary shrink-0">
                      {company.company_name[0]}
                   </div>
                   <div className="flex-1">
                      <h3 className="text-lg font-black text-gray-900">{company.company_name}</h3>
                      <p className="text-sm font-bold text-blue-600 uppercase tracking-widest mt-1">{company.industry || 'Tech Solutions'}</p>
                      <div className="flex items-center gap-3 mt-3 text-xs font-semibold text-gray-500">
                         <span className="flex items-center gap-1"><MapPin size={14}/> {company.location || u.current_location || 'Global'}</span>
                         {company.website && <span className="flex items-center gap-1"><ExternalLink size={14}/> {company.website}</span>}
                      </div>
                      <p className="mt-4 text-sm text-gray-700 leading-relaxed italic">"{company.description || 'Verified TalentSolutions Partner'}"</p>
                   </div>
                </div>
             </ProfileSection>
          )}

          {!isEmployer && (
            <>
              {/* 3. EXPERIENCE */}
              <ProfileSection title="Experience" icon={Briefcase} onAdd={() => openExp()}>
                {profile.experience.length === 0
                  ? <p className="text-sm text-gray-400 italic">No experience added yet.</p>
                  : (
                    <div className="divide-y divide-gray-100">
                      {profile.experience.map((exp, idx) => (
                        <div key={exp.experience_id || idx} className="flex gap-4 py-4 first:pt-0 last:pb-0 group">
                          <div className="flex items-center justify-center w-12 h-12 text-xl font-bold text-gray-600 bg-gray-100 border border-gray-200 rounded-lg shrink-0">
                            {exp.company_name?.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-base font-bold text-gray-900">{exp.job_title}</h3>
                                <p className="text-sm font-medium text-gray-700 mt-0.5">{exp.company_name}</p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                  {exp.start_date ? new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                                  {' – '}
                                  {exp.is_current ? 'Present' : exp.end_date ? new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                                  {exp.location ? ` · ${exp.location}` : ''}
                                </p>
                              </div>
                              <button onClick={() => openExp(exp)} className="p-1.5 text-gray-400 rounded-full opacity-0 group-hover:opacity-100 hover:bg-gray-100 hover:text-blue-600 transition-all">
                                <Pencil size={16}/>
                              </button>
                            </div>
                            {exp.description && <p className="mt-2 text-sm text-gray-700 leading-relaxed">{exp.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                }
              </ProfileSection>

              {/* 4. EDUCATION */}
              <ProfileSection title="Education" icon={GraduationCap} onAdd={() => openEdu()}>
                {education.length === 0
                  ? <p className="text-sm text-gray-400 italic">Add your educational background.</p>
                  : (
                    <div className="divide-y divide-gray-100">
                      {education.map((edu, idx) => (
                        <div key={idx} className="flex gap-4 py-4 first:pt-0 last:pb-0 group">
                          <div className="flex items-center justify-center w-12 h-12 text-xl font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg shrink-0">
                            {edu.school?.charAt(0) || 'U'}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-base font-bold text-gray-900">{edu.school}</h3>
                                <p className="text-sm font-medium text-gray-700 mt-0.5">{edu.degree}{edu.field ? `, ${edu.field}` : ''}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{edu.startYear}{edu.endYear ? ` – ${edu.endYear}` : ''}</p>
                                {edu.grade && <p className="text-xs text-gray-500">Grade: {edu.grade}</p>}
                                {edu.activities && <p className="mt-1 text-xs text-gray-600">{edu.activities}</p>}
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button onClick={() => openEdu(edu)} className="p-1.5 text-gray-400 rounded-full hover:bg-gray-100 hover:text-blue-600"><Pencil size={15}/></button>
                                <button onClick={() => deleteEdu(edu)} className="p-1.5 text-gray-400 rounded-full hover:bg-red-50 hover:text-red-500"><X size={15}/></button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                }
              </ProfileSection>

              {/* 5. SKILLS */}
              <ProfileSection title="Skills" icon={Star} onAdd={() => openSkill()}>
                {profile.skills.length === 0
                  ? <p className="text-sm text-gray-400 italic">Add skills to appear in recruiter searches.</p>
                  : (
                    <>
                      <div className="divide-y divide-gray-100">
                        {visSkills.map((skill, idx) => (
                          <div key={skill.seeker_skill_id || idx} className="flex items-center justify-between py-3 first:pt-0 group">
                            <h3 className="text-sm font-bold text-gray-900">{skill.skill_name || skill.name}</h3>
                            <div className="flex items-center gap-2">
                              <LevelBadge level={skill.proficiency_level || skill.level}/>
                              <button onClick={() => openSkill(skill)} className="p-1 text-gray-400 rounded-full opacity-0 group-hover:opacity-100 hover:bg-gray-100 hover:text-blue-600 transition-all">
                                <Pencil size={14}/>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      {profile.skills.length > 8 && (
                        <button onClick={() => setShowAllSkills(v => !v)} className="flex items-center gap-1 mt-3 text-sm font-bold text-blue-600 hover:underline">
                          {showAllSkills ? <><ChevronUp size={15}/> Show less</> : <><ChevronDown size={15}/> Show all {profile.skills.length} skills</>}
                        </button>
                      )}
                    </>
                  )
                }
              </ProfileSection>
            </>
          )}

          {/* 6. CERTIFICATIONS */}
          <ProfileSection title="Licenses & Certifications" icon={Award} onAdd={() => openCert()}>
            {certs.length === 0
              ? <p className="text-sm text-gray-400 italic">Add your certifications and licenses.</p>
              : (
                <div className="divide-y divide-gray-100">
                  {certs.map((cert, idx) => (
                    <div key={idx} className="flex gap-4 py-4 first:pt-0 last:pb-0 group">
                      <div className="flex items-center justify-center w-12 h-12 bg-yellow-50 border border-yellow-100 rounded-lg shrink-0">
                        <Award size={22} className="text-yellow-600"/>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-base font-bold text-gray-900">{cert.name}</h3>
                            {cert.issuer    && <p className="text-sm text-gray-600 mt-0.5">{cert.issuer}</p>}
                            {cert.issueDate && <p className="text-xs text-gray-500 mt-0.5">Issued: {cert.issueDate}</p>}
                            {cert.credentialUrl && (
                              <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 mt-1 text-xs font-bold text-blue-600 hover:underline">
                                <ExternalLink size={11}/> Show credential
                              </a>
                            )}
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                            <button onClick={() => openCert(cert)} className="p-1.5 text-gray-400 rounded-full hover:bg-gray-100 hover:text-blue-600"><Pencil size={15}/></button>
                            <button onClick={() => deleteCert(cert)} className="p-1.5 text-gray-400 rounded-full hover:bg-red-50 hover:text-red-500"><X size={15}/></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            }
          </ProfileSection>

          {/* 7. PROJECTS */}
          <ProfileSection title="Projects" icon={FolderOpen} onAdd={() => openProj()}>
            {projects.length === 0
              ? <p className="text-sm text-gray-400 italic">Showcase your personal or professional projects.</p>
              : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {projects.map((proj, idx) => (
                    <div key={idx} className="flex flex-col p-4 bg-gray-50 border border-gray-200 rounded-xl group hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-sm font-bold text-gray-900 group-hover:text-blue-600">{proj.title}</h3>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => openProj(proj)} className="p-1 text-gray-400 rounded hover:text-blue-600"><Pencil size={13}/></button>
                          <button onClick={() => deleteProj(proj)} className="p-1 text-gray-400 rounded hover:text-red-500"><X size={13}/></button>
                        </div>
                      </div>
                      {proj.description && <p className="text-xs text-gray-600 leading-relaxed mb-2 flex-1">{proj.description}</p>}
                      {proj.techStack && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {proj.techStack.split(',').map(t => (
                            <span key={t} className="px-2 py-0.5 text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 rounded">{t.trim()}</span>
                          ))}
                        </div>
                      )}
                      {proj.url && (
                        <a href={proj.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 mt-2 text-xs font-bold text-blue-600 hover:underline">
                          <ExternalLink size={11}/> Visit project
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )
            }
          </ProfileSection>

        </div>{/* end left column */}

        {/* RIGHT COLUMN */}
        <div className="hidden lg:flex flex-col space-y-4 sticky top-20 self-start">

          {/* Profile Strength */}
          <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-xl">
            <h3 className="mb-3 text-base font-bold text-gray-900">Profile Strength</h3>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-bold text-gray-700">{strengthLabel}</span>
              <span className="text-sm font-bold text-gray-900">{strengthScore}%</span>
            </div>
            <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden mb-4">
              <div className={`h-2.5 rounded-full transition-all duration-500 ${strengthColor}`} style={{ width: `${strengthScore}%` }}/>
            </div>
            <ul className="space-y-1.5">
              {strengthItems.map(([name, done]) => (
                <li key={name} className={`flex items-center gap-2 text-xs font-semibold ${done ? 'text-green-600' : 'text-gray-500'}`}>
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${done ? 'bg-green-500' : 'bg-gray-200'}`}/>
                  {name}
                </li>
              ))}
            </ul>
          </div>

          {/* Public URL */}
          <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-xl">
            <h3 className="mb-2 text-sm font-bold text-gray-900">Public profile URL</h3>
            <p className="text-xs font-medium text-gray-500 break-all">
              talentsolutions.com/in/{u.first_name?.toLowerCase()}-{u.last_name?.toLowerCase()}
            </p>
          </div>

          {/* Resume download widget */}
          {resumeFile && (
            <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-xl">
              <h3 className="mb-3 text-sm font-bold text-gray-900">Resume</h3>
              <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <FileText size={20} className="text-blue-600 shrink-0"/>
                <p className="text-xs font-bold text-gray-900 truncate flex-1">{resumeFileName || 'Resume'}</p>
                <a href={resumeFile} download={resumeFileName} className="text-blue-600 hover:bg-blue-100 p-1 rounded transition-colors">
                  <Download size={16}/>
                </a>
              </div>
              <button onClick={() => fileRef.current?.click()} className="mt-2 w-full text-xs font-bold text-gray-500 hover:text-blue-600 text-center hover:underline">Replace resume</button>
            </div>
          )}

        </div>{/* end right column */}

      </main>

      {/* ═══════════════════════════ MODALS ═════════════════════════════════ */}

      {/* Headline modal */}
      {activeModal === 'headline' && (
        <Modal title="Edit intro" onClose={() => setActiveModal(null)} onSave={saveHeadline}>
          <Field label="Headline">
            <input className={inputCls} value={headlineForm.headline} onChange={e => setHeadlineForm({ ...headlineForm, headline: e.target.value })} placeholder="e.g. Full Stack Developer | Open to Opportunities"/>
          </Field>
          <Field label="Location">
            <input className={inputCls} value={headlineForm.location} onChange={e => setHeadlineForm({ ...headlineForm, location: e.target.value })} placeholder="City, Country"/>
          </Field>
        </Modal>
      )}

      {/* About modal */}
      {activeModal === 'about' && (
        <Modal title="Edit About & Contact" onClose={() => setActiveModal(null)} onSave={saveAbout}>
          <Field label="Tagline (one-liner slogan)">
            <input className={inputCls} value={aboutForm.tagline} onChange={e => setAboutForm({ ...aboutForm, tagline: e.target.value })} placeholder="Passionate developer · Problem solver · Open to remote"/>
          </Field>
          <Field label="Bio / Summary">
            <textarea className={textareaCls} rows={5} value={aboutForm.bio} onChange={e => setAboutForm({ ...aboutForm, bio: e.target.value })} placeholder="Tell your story — who you are, your experience, and what you are looking for..."/>
          </Field>
          <Field label="Contact Email">
            <input type="email" className={inputCls} value={aboutForm.email} onChange={e => setAboutForm({ ...aboutForm, email: e.target.value })} placeholder="yourname@example.com"/>
          </Field>
          <Field label="Phone">
            <input className={inputCls} value={aboutForm.phone} onChange={e => setAboutForm({ ...aboutForm, phone: e.target.value })} placeholder="+91 98765 43210"/>
          </Field>
          <Field label="Website / Portfolio URL">
            <input className={inputCls} value={aboutForm.website} onChange={e => setAboutForm({ ...aboutForm, website: e.target.value })} placeholder="https://yoursite.com"/>
          </Field>
        </Modal>
      )}

      {/* Experience modal */}
      {activeModal === 'exp' && (
        <Modal title={editTarget ? 'Edit Experience' : 'Add Experience'} onClose={() => setActiveModal(null)} onSave={saveExp}>
          <Field label="Job Title">
            <input required className={inputCls} value={expForm.jobTitle} onChange={e => setExpForm({ ...expForm, jobTitle: e.target.value })} placeholder="e.g. Software Engineer"/>
          </Field>
          <Field label="Company">
            <input required className={inputCls} value={expForm.company} onChange={e => setExpForm({ ...expForm, company: e.target.value })} placeholder="Company name"/>
          </Field>
          <Field label="Location">
            <input className={inputCls} value={expForm.location} onChange={e => setExpForm({ ...expForm, location: e.target.value })} placeholder="City, Country · Remote"/>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date">
              <input type="date" className={inputCls} value={expForm.startDate} onChange={e => setExpForm({ ...expForm, startDate: e.target.value })}/>
            </Field>
            <Field label="End Date">
              <input type="date" disabled={expForm.isCurrent} className={`${inputCls} ${expForm.isCurrent ? 'disabled:bg-gray-100 disabled:text-gray-400' : ''}`} value={expForm.endDate} onChange={e => setExpForm({ ...expForm, endDate: e.target.value })}/>
            </Field>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-blue-600" checked={expForm.isCurrent} onChange={e => setExpForm({ ...expForm, isCurrent: e.target.checked })}/>
            <span className="text-sm font-semibold text-gray-700">I currently work here</span>
          </label>
          <Field label="Description">
            <textarea className={textareaCls} rows={4} value={expForm.description} onChange={e => setExpForm({ ...expForm, description: e.target.value })} placeholder="Describe your responsibilities, achievements, and impact..."/>
          </Field>
          {editTarget && (
            <button type="button" onClick={deleteExp} className="text-sm font-bold text-red-500 hover:underline">
              Delete this experience
            </button>
          )}
        </Modal>
      )}

      {/* Education modal */}
      {activeModal === 'edu' && (
        <Modal title={editTarget ? 'Edit Education' : 'Add Education'} onClose={() => setActiveModal(null)} onSave={saveEdu}>
          <Field label="School / University">
            <input required className={inputCls} value={eduForm.school} onChange={e => setEduForm({ ...eduForm, school: e.target.value })} placeholder="e.g. IIT Bombay, MIT"/>
          </Field>
          <Field label="Degree">
            <input className={inputCls} value={eduForm.degree} onChange={e => setEduForm({ ...eduForm, degree: e.target.value })} placeholder="e.g. B.Tech, M.Sc, MBA"/>
          </Field>
          <Field label="Field of Study">
            <input className={inputCls} value={eduForm.field} onChange={e => setEduForm({ ...eduForm, field: e.target.value })} placeholder="e.g. Computer Science, Data Science"/>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Year">
              <input type="number" min="1990" max="2030" className={inputCls} value={eduForm.startYear} onChange={e => setEduForm({ ...eduForm, startYear: e.target.value })} placeholder="2020"/>
            </Field>
            <Field label="End Year (or expected)">
              <input type="number" min="1990" max="2035" className={inputCls} value={eduForm.endYear} onChange={e => setEduForm({ ...eduForm, endYear: e.target.value })} placeholder="2024"/>
            </Field>
          </div>
          <Field label="Grade / CGPA (optional)">
            <input className={inputCls} value={eduForm.grade} onChange={e => setEduForm({ ...eduForm, grade: e.target.value })} placeholder="e.g. 8.9 CGPA, First Class Honours"/>
          </Field>
          <Field label="Activities & Societies (optional)">
            <textarea className={textareaCls} rows={2} value={eduForm.activities} onChange={e => setEduForm({ ...eduForm, activities: e.target.value })} placeholder="Clubs, sports teams, societies..."/>
          </Field>
          {editTarget && (
            <button type="button" onClick={() => { deleteEdu(editTarget); setActiveModal(null); }} className="text-sm font-bold text-red-500 hover:underline">
              Remove this education entry
            </button>
          )}
        </Modal>
      )}

      {/* Skill modal */}
      {activeModal === 'skill' && (
        <Modal title={editTarget ? 'Edit Skill' : 'Add Skill'} onClose={() => setActiveModal(null)} onSave={saveSkill}>
          <Field label="Skill Name">
            {editTarget
              ? <input disabled className={`${inputCls} disabled:bg-gray-100 disabled:text-gray-500`} value={skillForm.name}/>
              : (
                <>
                  <input list="skillList" required className={inputCls} value={skillForm.name} onChange={e => setSkillForm({ ...skillForm, name: e.target.value })} placeholder="e.g. React, Python, Figma"/>
                  <datalist id="skillList">{allSkills.map(s => <option key={s.skill_id} value={s.skill_name}/>)}</datalist>
                </>
              )
            }
          </Field>
          <Field label="Proficiency Level">
            <select className={inputCls} value={skillForm.level} onChange={e => setSkillForm({ ...skillForm, level: e.target.value })}>
              {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map(l => <option key={l}>{l}</option>)}
            </select>
          </Field>
          {editTarget && <button type="button" onClick={deleteSkill} className="text-sm font-bold text-red-500 hover:underline">Remove this skill</button>}
        </Modal>
      )}

      {/* Certification modal */}
      {activeModal === 'cert' && (
        <Modal title={editTarget ? 'Edit Certification' : 'Add Certification'} onClose={() => setActiveModal(null)} onSave={saveCert}>
          <Field label="Certificate Name">
            <input required className={inputCls} value={certForm.name} onChange={e => setCertForm({ ...certForm, name: e.target.value })} placeholder="e.g. AWS Solutions Architect"/>
          </Field>
          <Field label="Issuing Organization">
            <input className={inputCls} value={certForm.issuer} onChange={e => setCertForm({ ...certForm, issuer: e.target.value })} placeholder="e.g. Amazon Web Services"/>
          </Field>
          <Field label="Issue Date">
            <input type="month" className={inputCls} value={certForm.issueDate} onChange={e => setCertForm({ ...certForm, issueDate: e.target.value })}/>
          </Field>
          <Field label="Credential URL (optional)">
            <input type="url" className={inputCls} value={certForm.credentialUrl} onChange={e => setCertForm({ ...certForm, credentialUrl: e.target.value })} placeholder="https://credly.com/badges/..."/>
          </Field>
          {editTarget && (
            <button type="button" onClick={() => { deleteCert(editTarget); setActiveModal(null); }} className="text-sm font-bold text-red-500 hover:underline">
              Remove certification
            </button>
          )}
        </Modal>
      )}

      {/* Project modal */}
      {activeModal === 'proj' && (
        <Modal title={editTarget ? 'Edit Project' : 'Add Project'} onClose={() => setActiveModal(null)} onSave={saveProj}>
          <Field label="Project Title">
            <input required className={inputCls} value={projForm.title} onChange={e => setProjForm({ ...projForm, title: e.target.value })} placeholder="e.g. E-commerce Platform"/>
          </Field>
          <Field label="Description">
            <textarea className={textareaCls} rows={4} value={projForm.description} onChange={e => setProjForm({ ...projForm, description: e.target.value })} placeholder="What does the project do? What impact did it have?"/>
          </Field>
          <Field label="Tech Stack (comma-separated)">
            <input className={inputCls} value={projForm.techStack} onChange={e => setProjForm({ ...projForm, techStack: e.target.value })} placeholder="React, Node.js, MongoDB, Tailwind CSS"/>
          </Field>
          <Field label="Project / GitHub URL (optional)">
            <input type="url" className={inputCls} value={projForm.url} onChange={e => setProjForm({ ...projForm, url: e.target.value })} placeholder="https://github.com/you/project"/>
          </Field>
          {editTarget && (
            <button type="button" onClick={() => { deleteProj(editTarget); setActiveModal(null); }} className="text-sm font-bold text-red-500 hover:underline">
              Remove project
            </button>
          )}
        </Modal>
      )}

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-gray-200">
        <div className="flex flex-col items-center justify-between gap-4 px-4 py-5 mx-auto max-w-[1200px] md:flex-row">
          <div className="flex items-center gap-2">
            <div className="px-1.5 py-0.5 text-lg font-bold text-white rounded bg-blue-600">ts</div>
            <span className="text-sm font-medium text-gray-500">TalentSolutions Corporation © 2026</span>
          </div>
          <div className="flex gap-5 text-sm font-semibold text-gray-500">
            {['About', 'Privacy Policy', 'User Agreement', 'Accessibility'].map(l => (
              <span key={l} className="cursor-pointer hover:text-blue-600 hover:underline transition-colors">{l}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}