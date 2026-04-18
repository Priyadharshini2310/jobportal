// patch_employer_profile.js — Adds a "Company Profile" tab to EmployeerDashboard.js
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'client/src/EmployeerDashboard.js');
let code = fs.readFileSync(filePath, 'utf8');
code = code.replace(/\r\n/g, '\n');

// ── 1. Add companyProfile to the activeTab useState initial value ────────────
// Find: useState('applicants') or useState('jobs') and change to 'applicants' 
// but also add companyProfile tab button
// First let's check what init is
const tabIdx = code.indexOf("useState('applicants')");
if (tabIdx === -1) {
  console.log('ERROR: activeTab state not found');
  process.exit(1);
}
console.log('Found activeTab at index', tabIdx);

// ── 2. Find the tab navigation buttons to insert our new tab ─────────────────
// Look for the tab button that says 'Applicants' or similar
const applicantsTabIdx = code.indexOf("'applicants'");
console.log('Found applicants tab ref:', applicantsTabIdx);

// Find the tab nav container - look for the tab buttons container
// Pattern: div with tab buttons, look for 'jobs' tab
const jobsTabBtnIdx = code.indexOf("setActiveTab('jobs')");
if (jobsTabBtnIdx === -1) {
  console.log('ERROR: setActiveTab jobs not found');
  // Check for onClick with jobs
  const alt = code.indexOf("'jobs'");
  console.log('All jobs refs:', alt);
  process.exit(1);
}
console.log('Found jobs tab button at', jobsTabBtnIdx);

// Look backwards for the button opening tag
const beforeJobsBtn = code.lastIndexOf('<button', jobsTabBtnIdx);
const afterJobsEndTag = code.indexOf('</button>', jobsTabBtnIdx) + '</button>'.length;
const jobsTabButton = code.substring(beforeJobsBtn, afterJobsEndTag);
console.log('Jobs tab button:\n', jobsTabButton.substring(0, 200));

// ── 3. Build the new Company Profile tab button ───────────────────────────────
// Duplicate the jobs button style for the company profile tab
const profileTabButton = `
            <button
              onClick={() => setActiveTab('company')}
              className={\`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl transition-all duration-200 \${
                activeTab === 'company'
                  ? 'bg-white text-brand-primary shadow-sm border border-gray-200'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
              }\`}
            >
              <Building2 size={16} />
              Company Profile
            </button>`;

// Insert the company tab button AFTER the jobs tab button
code = code.slice(0, afterJobsEndTag) + profileTabButton + code.slice(afterJobsEndTag);
console.log('✅ Company Profile tab button added');

// ── 4. Find where the tab content renders and add company profile tab content ─
// Look for the closing of the jobs tab section and append after
// Pattern: activeTab === 'jobs' content ends somewhere, then the modal and final closing </div>

// Find the jobs tab content start
const jobsTabContentIdx = code.indexOf("activeTab === 'jobs'");
// Find next big closing after that - the modal start or the final </div>
const showModalIdx = code.indexOf('{showModal && (', jobsTabContentIdx);
if (showModalIdx === -1) {
  console.log('ERROR: showModal not found after jobs content');
  process.exit(1);
}

const companyTabContent = `
      {/* ═══════════════════════════════════════════════════════════════
          COMPANY PROFILE TAB
          ═══════════════════════════════════════════════════════════════ */}
      {activeTab === 'company' && (
        <CompanyProfileSection companyId={companyData?.company_id} companyData={companyData} userId={userId} />
      )}

`;

code = code.slice(0, showModalIdx) + companyTabContent + code.slice(showModalIdx);
console.log('✅ Company Profile tab content inserted');

// ── 5. Inject the CompanyProfileSection component definition before the main export ──
const exportIdx = code.lastIndexOf('export default');
if (exportIdx === -1) {
  console.log('ERROR: export default not found');
  process.exit(1);
}

const companySectionComponent = `
// ════════════════════════════════════════════════════════════════════════════════
// COMPANY PROFILE SECTION — LinkedIn-style editable company profile
// ════════════════════════════════════════════════════════════════════════════════
function CompanyProfileSection({ companyId, companyData, userId }) {
  const [editing, setEditing] = React.useState(null); // 'main'|'about'|'culture'|'benefits'
  const [mongoData, setMongoData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  const blank = { tagline:'', about:'', culture:'', benefits:'', website:'', linkedin:'', founded:'', size:'', industry:'' };
  const [form, setForm] = React.useState(blank);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(\`http://localhost:3001/api/resume/employer-\${userId}\`, { timeout: 3000 });
        if (res.data && Object.keys(res.data).length > 0) {
          setMongoData(res.data);
          const d = res.data;
          setForm({
            tagline: d.tagline||'', about: d.about||'', culture: d.culture||'',
            benefits: d.benefits||'', website: d.website||'', linkedin: d.linkedin||'',
            founded: d.founded||'', size: d.size||'', industry: d.industry||''
          });
        }
      } catch(e) { /* optional */ }
      setLoading(false);
    })();
  }, [userId]);

  const save = async (patch) => {
    try {
      const merged = { ...(mongoData||{}), ...patch };
      const res = await axios.post('http://localhost:3001/api/resume', { userId: 'employer-' + userId, resumeData: merged });
      if (res.data.success) { setMongoData(res.data.resume); toast.success('Saved!'); }
    } catch { toast.error('Failed to save'); }
  };

  const saveSection = async (fields) => {
    const patch = {};
    fields.forEach(f => { patch[f] = form[f]; });
    await save(patch);
    setEditing(null);
  };

  const inputCls = "w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm";
  const textareaCls = inputCls + " resize-none";

  const name = companyData?.company_name || companyData?.name || 'Your Company';
  const logo = name.charAt(0).toUpperCase();

  if (loading) return <div className="p-10 text-center text-gray-400">Loading company profile...</div>;

  return (
    <div className="space-y-5">

      {/* HERO CARD */}
      <div className="relative bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden pb-6">
        <div className="h-36 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 relative">
          <div className="absolute inset-0 opacity-10" style={{backgroundImage:"repeating-linear-gradient(0deg,transparent,transparent 25px,rgba(255,255,255,.4) 25px,rgba(255,255,255,.4) 26px),repeating-linear-gradient(90deg,transparent,transparent 25px,rgba(255,255,255,.4) 25px,rgba(255,255,255,.4) 26px)"}}/>
        </div>
        <div className="absolute top-[68px] left-6">
          <div className="flex items-center justify-center w-28 h-28 text-4xl font-black text-white border-4 border-white rounded-2xl shadow-lg bg-gradient-to-br from-indigo-600 to-purple-700">
            {logo}
          </div>
        </div>
        <div className="flex justify-end px-6 pt-3">
          <button onClick={() => setEditing('main')} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-brand-primary transition-colors">
            <Pencil size={18}/>
          </button>
        </div>
        <div className="px-6 pt-8">
          <h1 className="text-2xl font-black text-gray-900">{name}</h1>
          {(mongoData?.tagline || form.tagline) && <p className="mt-0.5 text-sm font-semibold text-indigo-700">{mongoData?.tagline || form.tagline}</p>}
          {(mongoData?.industry || mongoData?.size) && (
            <p className="mt-1 text-sm text-gray-600 font-medium">
              {mongoData?.industry}{mongoData?.industry && mongoData?.size ? ' · ' : ''}{mongoData?.size}
              {mongoData?.founded ? ` · Founded ${mongoData.founded}` : ''}
            </p>
          )}
          <div className="flex flex-wrap gap-3 mt-1">
            {mongoData?.website && <a href={mongoData.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm text-brand-primary font-bold hover:underline"><ExternalLink size={13}/>{mongoData.website}</a>}
            {mongoData?.linkedin && <a href={mongoData.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm text-brand-primary font-bold hover:underline"><ExternalLink size={13}/>LinkedIn</a>}
          </div>
          {!mongoData?.tagline && !mongoData?.industry && (
            <button onClick={() => setEditing('main')} className="mt-3 px-5 py-1.5 text-sm font-bold text-white rounded-full bg-brand-primary hover:bg-brand-hover transition-colors">
              Complete company profile
            </button>
          )}
        </div>
      </div>

      {/* ABOUT */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">About</h2>
          <button onClick={() => { setForm({...form, about: mongoData?.about||''}); setEditing('about'); }} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-brand-primary transition-colors">
            <Pencil size={18}/>
          </button>
        </div>
        <div className="px-6 py-5">
          {mongoData?.about
            ? <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-line">{mongoData.about}</p>
            : <p className="text-sm text-gray-400 italic">Describe your company — mission, vision, and what makes you unique to candidates.</p>
          }
        </div>
      </div>

      {/* CULTURE */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Culture & Values</h2>
          <button onClick={() => { setForm({...form, culture: mongoData?.culture||''}); setEditing('culture'); }} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-brand-primary transition-colors">
            <Pencil size={18}/>
          </button>
        </div>
        <div className="px-6 py-5">
          {mongoData?.culture
            ? <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-line">{mongoData.culture}</p>
            : <p className="text-sm text-gray-400 italic">Share your company culture, core values, and working environment.</p>
          }
        </div>
      </div>

      {/* BENEFITS */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Benefits & Perks</h2>
          <button onClick={() => { setForm({...form, benefits: mongoData?.benefits||''}); setEditing('benefits'); }} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-brand-primary transition-colors">
            <Pencil size={18}/>
          </button>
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
            <p className="text-sm text-gray-400 italic">List your employee benefits — health insurance, remote work, stock options, etc. (one per line).</p>
          )}
        </div>
      </div>

      {/* ── MODALS ── */}

      {editing === 'main' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white shadow-2xl rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Edit Company Info</h2>
              <button onClick={() => setEditing(null)} className="p-1 text-gray-400 rounded-full hover:bg-gray-100"><X size={20}/></button>
            </div>
            <div className="px-6 py-5 space-y-4 overflow-y-auto max-h-[65vh]">
              <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Tagline</label><input className={inputCls} value={form.tagline} onChange={e=>setForm({...form,tagline:e.target.value})} placeholder="e.g. Empowering the next generation of talent"/></div>
              <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Industry</label><input className={inputCls} value={form.industry} onChange={e=>setForm({...form,industry:e.target.value})} placeholder="e.g. Software & Cloud Technology"/></div>
              <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Company Size</label>
                <select className={inputCls} value={form.size} onChange={e=>setForm({...form,size:e.target.value})}>
                  <option value="">Select size</option>
                  {['1-10','11-50','51-200','201-500','501-1000','1001-5000','5000+'].map(s=><option key={s}>{s} employees</option>)}
                </select>
              </div>
              <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Founded Year</label><input type="number" min="1800" max="2025" className={inputCls} value={form.founded} onChange={e=>setForm({...form,founded:e.target.value})} placeholder="e.g. 2015"/></div>
              <div><label className="block mb-1.5 text-sm font-bold text-gray-700">Website URL</label><input type="url" className={inputCls} value={form.website} onChange={e=>setForm({...form,website:e.target.value})} placeholder="https://yourcompany.com"/></div>
              <div><label className="block mb-1.5 text-sm font-bold text-gray-700">LinkedIn URL</label><input type="url" className={inputCls} value={form.linkedin} onChange={e=>setForm({...form,linkedin:e.target.value})} placeholder="https://linkedin.com/company/..."/></div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button onClick={()=>setEditing(null)} className="px-5 py-2 text-sm font-bold text-gray-600 border border-gray-300 rounded-full hover:bg-gray-100">Cancel</button>
              <button onClick={()=>saveSection(['tagline','industry','size','founded','website','linkedin'])} className="px-6 py-2 text-sm font-bold text-white rounded-full bg-brand-primary hover:bg-brand-hover shadow-sm">Save</button>
            </div>
          </div>
        </div>
      )}

      {editing === 'about' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white shadow-2xl rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Edit About</h2>
              <button onClick={() => setEditing(null)} className="p-1 text-gray-400 rounded-full hover:bg-gray-100"><X size={20}/></button>
            </div>
            <div className="px-6 py-5">
              <textarea className={textareaCls} rows={7} value={form.about} onChange={e=>setForm({...form,about:e.target.value})} placeholder="Describe your company mission, vision, what you build, and what makes you unique as an employer..."/>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button onClick={()=>setEditing(null)} className="px-5 py-2 text-sm font-bold text-gray-600 border border-gray-300 rounded-full hover:bg-gray-100">Cancel</button>
              <button onClick={()=>saveSection(['about'])} className="px-6 py-2 text-sm font-bold text-white rounded-full bg-brand-primary hover:bg-brand-hover shadow-sm">Save</button>
            </div>
          </div>
        </div>
      )}

      {editing === 'culture' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white shadow-2xl rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Culture & Values</h2>
              <button onClick={() => setEditing(null)} className="p-1 text-gray-400 rounded-full hover:bg-gray-100"><X size={20}/></button>
            </div>
            <div className="px-6 py-5">
              <textarea className={textareaCls} rows={7} value={form.culture} onChange={e=>setForm({...form,culture:e.target.value})} placeholder="Describe your culture: team dynamics, work-life balance, growth mindset, diversity initiatives..."/>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button onClick={()=>setEditing(null)} className="px-5 py-2 text-sm font-bold text-gray-600 border border-gray-300 rounded-full hover:bg-gray-100">Cancel</button>
              <button onClick={()=>saveSection(['culture'])} className="px-6 py-2 text-sm font-bold text-white rounded-full bg-brand-primary hover:bg-brand-hover shadow-sm">Save</button>
            </div>
          </div>
        </div>
      )}

      {editing === 'benefits' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white shadow-2xl rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Benefits & Perks</h2>
              <button onClick={() => setEditing(null)} className="p-1 text-gray-400 rounded-full hover:bg-gray-100"><X size={20}/></button>
            </div>
            <div className="px-6 py-5">
              <p className="mb-2 text-xs font-medium text-gray-500">Enter one benefit per line. They'll appear as tags.</p>
              <textarea className={textareaCls} rows={7} value={form.benefits} onChange={e=>setForm({...form,benefits:e.target.value})} placeholder="Health insurance&#10;Remote-first work&#10;Annual leave 30 days&#10;Stock options&#10;Learning budget ₹50,000/year&#10;Gym membership"/>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button onClick={()=>setEditing(null)} className="px-5 py-2 text-sm font-bold text-gray-600 border border-gray-300 rounded-full hover:bg-gray-100">Cancel</button>
              <button onClick={()=>saveSection(['benefits'])} className="px-6 py-2 text-sm font-bold text-white rounded-full bg-brand-primary hover:bg-brand-hover shadow-sm">Save</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

`;

code = code.slice(0, exportIdx) + companySectionComponent + code.slice(exportIdx);
console.log('✅ CompanyProfileSection component injected');

// ── 6. Make sure Pencil, ExternalLink, X are imported (they should be already) ─
const hasBuilding2  = code.includes('Building2');
const hasPencil     = code.includes('Pencil');
const hasExternalLink = code.includes('ExternalLink');
const hasX          = code.includes(', X,') || code.includes(', X }') || code.includes('{X,') || code.includes('X }');

console.log('Building2:', hasBuilding2, '| Pencil:', hasPencil, '| ExternalLink:', hasExternalLink, '| X:', hasX);

if (!hasExternalLink) {
  // Add ExternalLink to imports
  code = code.replace('} from "lucide-react"', 'ExternalLink,\n} from "lucide-react"');
  console.log('✅ ExternalLink import added');
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('\n✅ EmployeerDashboard.js patched with Company Profile tab!');
console.log('Final lines:', code.split('\n').length);
