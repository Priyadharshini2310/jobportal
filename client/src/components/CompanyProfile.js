import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Pencil, X, ExternalLink, Building2 } from 'lucide-react';

const inputCls    = "w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all text-sm";
const textareaCls = inputCls + " resize-none";

const EModal = ({ title, onClose, onSave, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
    <div className="w-full max-w-lg bg-white shadow-2xl rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        <button onClick={onClose} className="p-1 text-gray-400 rounded-full hover:bg-gray-100 hover:text-gray-700"><X size={20}/></button>
      </div>
      <div className="px-6 py-5 space-y-4 overflow-y-auto max-h-[60vh]">{children}</div>
      <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
        <button onClick={onClose} className="px-5 py-2 text-sm font-bold text-gray-600 border border-gray-300 rounded-full hover:bg-gray-100">Cancel</button>
        <button onClick={onSave} className="px-6 py-2 text-sm font-bold text-white rounded-full bg-blue-600 hover:bg-blue-700 shadow-sm">{onSave.label || 'Save'}</button>
      </div>
    </div>
  </div>
);

export default function CompanyProfile({ userId, companyData }) {
  const [editing,   setEditing]   = useState(null); // 'main'|'about'|'culture'|'benefits'
  const [mongoData, setMongoData] = useState(null);
  const [loading,   setLoading]   = useState(true);

  const blank = { companyName: '', tagline: '', about: '', culture: '', benefits: '', website: '', linkedin: '', founded: '', size: '', industry: '' };
  const [form, setForm] = useState(blank);

  useEffect(() => {
    if (!userId) return;
    (async () => {
      try {
        const res = await axios.get(`http://localhost:3001/api/resume/employer-${userId}`, { timeout: 3000 });
        if (res.data && Object.keys(res.data).length > 0) {
          const d = res.data;
          setMongoData(d);
          setForm({
            companyName: d.companyName || '',
            tagline:  d.tagline  || '',
            about:    d.about    || '',
            culture:  d.culture  || '',
            benefits: d.benefits || '',
            website:  d.website  || '',
            linkedin: d.linkedin || '',
            founded:  d.founded  || '',
            size:     d.size     || '',
            industry: d.industry || '',
          });
        }
      } catch { /* MongoDB optional */ }
      setLoading(false);
    })();
  }, [userId]);

  const save = async (patch) => {
    try {
      const merged = { ...(mongoData || {}), ...patch };
      const res = await axios.post('http://localhost:3001/api/resume', {
        userId: 'employer-' + userId,
        resumeData: merged,
      });
      if (res.data.success) { setMongoData(res.data.resume); toast.success('Saved!'); }
    } catch { toast.error('Failed to save'); }
  };

  const saveFields = async (fields) => {
    const patch = {};
    fields.forEach(f => { patch[f] = form[f]; });
    await save(patch);
    setEditing(null);
  };

  const name = mongoData?.companyName || companyData?.company_name || companyData?.name || 'Your Company';
  const logo = name.charAt(0).toUpperCase();

  if (loading) return <div className="p-10 text-center text-gray-400 text-sm">Loading company profile...</div>;

  return (
    <div className="space-y-5">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden pb-6">
        <div className="h-36 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 relative">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 25px,rgba(255,255,255,.4) 25px,rgba(255,255,255,.4) 26px),repeating-linear-gradient(90deg,transparent,transparent 25px,rgba(255,255,255,.4) 25px,rgba(255,255,255,.4) 26px)" }}/>
        </div>
        <div className="absolute top-[68px] left-6">
          <div className="flex items-center justify-center w-28 h-28 text-4xl font-black text-white border-4 border-white rounded-2xl shadow-lg bg-gradient-to-br from-indigo-600 to-purple-700">
            {logo}
          </div>
        </div>
        <div className="flex justify-end px-6 pt-3">
          <button onClick={() => setEditing('main')} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-blue-600 transition-colors">
            <Pencil size={18}/>
          </button>
        </div>
        <div className="px-6 pt-8">
          <h1 className="text-2xl font-black text-gray-900">{name}</h1>
          {mongoData?.tagline && <p className="mt-0.5 text-sm font-semibold text-indigo-700">{mongoData.tagline}</p>}
          {(mongoData?.industry || mongoData?.size) && (
            <p className="mt-1 text-sm font-medium text-gray-600">
              {mongoData.industry}
              {mongoData.industry && mongoData.size ? ' · ' : ''}
              {mongoData.size}
              {mongoData.founded ? ` · Founded ${mongoData.founded}` : ''}
            </p>
          )}
          <div className="flex flex-wrap gap-3 mt-1">
            {mongoData?.website  && <a href={mongoData.website}  target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:underline"><ExternalLink size={13}/>{mongoData.website}</a>}
            {mongoData?.linkedin && <a href={mongoData.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:underline"><ExternalLink size={13}/>LinkedIn</a>}
          </div>
          {!mongoData?.tagline && !mongoData?.industry && (
            <button onClick={() => setEditing('main')} className="mt-3 px-5 py-1.5 text-sm font-bold text-white rounded-full bg-blue-600 hover:bg-blue-700 transition-colors">
              Complete company profile
            </button>
          )}
        </div>
      </div>

      {/* ── ABOUT ─────────────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">About the Company</h2>
          <button onClick={() => { setForm(f => ({ ...f, about: mongoData?.about || '' })); setEditing('about'); }} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-blue-600 transition-colors"><Pencil size={18}/></button>
        </div>
        <div className="px-6 py-5">
          {mongoData?.about
            ? <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-line">{mongoData.about}</p>
            : <p className="text-sm text-gray-400 italic">Describe your company — mission, vision, and what you build. This will be shown to job seekers viewing your job posts.</p>
          }
        </div>
      </div>

      {/* ── CULTURE ───────────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Culture & Values</h2>
          <button onClick={() => { setForm(f => ({ ...f, culture: mongoData?.culture || '' })); setEditing('culture'); }} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-blue-600 transition-colors"><Pencil size={18}/></button>
        </div>
        <div className="px-6 py-5">
          {mongoData?.culture
            ? <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-line">{mongoData.culture}</p>
            : <p className="text-sm text-gray-400 italic">Share your company culture, core values, and working environment. Candidates love this!</p>
          }
        </div>
      </div>

      {/* ── BENEFITS ──────────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Benefits & Perks</h2>
          <button onClick={() => { setForm(f => ({ ...f, benefits: mongoData?.benefits || '' })); setEditing('benefits'); }} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-blue-600 transition-colors"><Pencil size={18}/></button>
        </div>
        <div className="px-6 py-5">
          {mongoData?.benefits ? (
            <div className="flex flex-wrap gap-2">
              {mongoData.benefits.split('\n').filter(Boolean).map((b, i) => (
                <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-full">
                  ✦ {b.trim()}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">List employee benefits — health insurance, remote work, stock options, etc. (one per line)</p>
          )}
        </div>
      </div>

      {/* ══ MODALS ══════════════════════════════════════════════════════════ */}

      {editing === 'main' && (
        <EModal title="Edit Company Info" onClose={() => setEditing(null)} onSave={() => saveFields(['companyName', 'tagline', 'industry', 'size', 'founded', 'website', 'linkedin'])}>
          <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Company Name</label><input required className={inputCls} value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="e.g. Infosys, Microsoft, StartupX"/></div>
          <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Tagline</label><input className={inputCls} value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })} placeholder="e.g. Empowering the next generation of talent — one hire at a time"/></div>
          <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Industry</label><input className={inputCls} value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Software Development, FinTech, EdTech"/></div>
          <div>
            <label className="block mb-1.5 text-sm font-bold text-gray-700">Company Size</label>
            <select className={inputCls} value={form.size} onChange={e => setForm({ ...form, size: e.target.value })}>
              <option value="">Select company size</option>
              {['1-10', '11-50', '51-200', '201-500', '501-1000', '1001-5000', '5000+'].map(s => (
                <option key={s} value={s + ' employees'}>{s} employees</option>
              ))}
            </select>
          </div>
          <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Founded Year</label><input type="number" min="1800" max="2025" className={inputCls} value={form.founded} onChange={e => setForm({ ...form, founded: e.target.value })} placeholder="e.g. 2015"/></div>
          <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Website URL</label><input type="url" className={inputCls} value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://yourcompany.com"/></div>
          <div><label className="block mb-1.5 text-sm font-bold text-gray-700">LinkedIn URL</label><input type="url" className={inputCls} value={form.linkedin} onChange={e => setForm({ ...form, linkedin: e.target.value })} placeholder="https://linkedin.com/company/yourcompany"/></div>
        </EModal>
      )}

      {editing === 'about' && (
        <EModal title="Edit About" onClose={() => setEditing(null)} onSave={() => saveFields(['about'])}>
          <textarea className={textareaCls} rows={8} value={form.about} onChange={e => setForm({ ...form, about: e.target.value })} placeholder="Describe your company mission, vision, what you build, and what makes you unique as an employer. This text appears on your job posts."/>
        </EModal>
      )}

      {editing === 'culture' && (
        <EModal title="Culture & Values" onClose={() => setEditing(null)} onSave={() => saveFields(['culture'])}>
          <p className="text-xs font-medium text-gray-400 -mt-1 mb-1">What is it like to work at your company?</p>
          <textarea className={textareaCls} rows={8} value={form.culture} onChange={e => setForm({ ...form, culture: e.target.value })} placeholder="Describe your working culture, core values, growth opportunities, team dynamics, diversity initiatives..."/>
        </EModal>
      )}

      {editing === 'benefits' && (
        <EModal title="Benefits & Perks" onClose={() => setEditing(null)} onSave={() => saveFields(['benefits'])}>
          <p className="text-xs font-medium text-gray-400 -mt-1 mb-1">Enter one benefit per line — they will appear as tags.</p>
          <textarea className={textareaCls} rows={9} value={form.benefits} onChange={e => setForm({ ...form, benefits: e.target.value })} placeholder={`Health insurance (family floater)\nRemote-first / hybrid work\n30 days paid annual leave\nESOPs / stock options\nLearning budget ₹50,000/year\nGym membership\nFlexible working hours\nMental wellness support`}/>
        </EModal>
      )}

    </div>
  );
}
