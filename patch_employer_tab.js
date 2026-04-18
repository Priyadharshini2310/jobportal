// patch_employer_tab.js — Adds Company Profile tab to EmployeerDashboard.js
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'client/src/EmployeerDashboard.js');
let code = fs.readFileSync(filePath, 'utf8');
const hasCRLF = code.includes('\r\n');
code = code.replace(/\r\n/g, '\n');

// ── 1. Add CompanyProfile import after the last existing import ────────────
const lastImportMatch = code.match(/import[^\n]+\n(?!import)/);
if (!lastImportMatch) { console.log('ERROR: could not find last import'); process.exit(1); }
const lastImportIdx = code.lastIndexOf('\nimport ');
const afterLastImport = code.indexOf('\n', lastImportIdx + 1) + 1;

const importLine = "import CompanyProfile from './components/CompanyProfile';\n";
if (!code.includes("import CompanyProfile")) {
  code = code.slice(0, afterLastImport) + importLine + code.slice(afterLastImport);
  console.log('Added CompanyProfile import');
} else {
  console.log('CompanyProfile import already present');
}

// ── 2. Find the tab buttons section and add a "Company Profile" tab ────────
// Look for the jobs tab button (any button that calls setActiveTab('jobs'))
const jobsTabPattern = "setActiveTab('jobs')";
const jobsIdx = code.indexOf(jobsTabPattern);
if (jobsIdx === -1) { console.log('ERROR: jobs tab button not found'); process.exit(1); }

// Find the end of the jobs button element
const endOfJobsBtn = code.indexOf('</button>', jobsIdx) + '</button>'.length;

// Check we haven't already added it
if (!code.includes("setActiveTab('company')")) {
  const companyTabBtn = '\n            <button\n              onClick={() => setActiveTab(\'company\')}\n              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl transition-all duration-200 ${activeTab === \'company\' ? \'bg-white text-brand-primary shadow-sm border border-gray-200\' : \'text-gray-500 hover:text-gray-900 hover:bg-white/50\'}`}\n            >\n              <Building2 size={16} />\n              Company Profile\n            </button>';

  code = code.slice(0, endOfJobsBtn) + companyTabBtn + code.slice(endOfJobsBtn);
  console.log('Added Company Profile tab button');
} else {
  console.log('Company Profile tab button already present');
}

// ── 3. Add the tab content panel ───────────────────────────────────────────
// Find where the jobs tab content ends — look for the showModal conditional
// which appears after the tab panels
const showModalRef = code.indexOf('{showModal && (');
if (showModalRef === -1) { console.log('ERROR: showModal not found'); process.exit(1); }

if (!code.includes("activeTab === 'company'")) {
  const companyTabContent = '\n      {/* Company Profile Tab */}\n      {activeTab === \'company\' && (\n        <div className="w-full max-w-3xl mx-auto">\n          <CompanyProfile userId={userId} companyData={companyData} />\n        </div>\n      )}\n\n';
  code = code.slice(0, showModalRef) + companyTabContent + code.slice(showModalRef);
  console.log('Added Company Profile tab content');
} else {
  console.log('Company Profile tab content already present');
}

// ── 4. Make sure Building2 is imported ──────────────────────────────────────
if (!code.includes('Building2')) {
  code = code.replace('} from "lucide-react"', '  Building2,\n} from "lucide-react"');
  console.log('Added Building2 to imports');
} else {
  console.log('Building2 already imported');
}

if (hasCRLF) code = code.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, code, 'utf8');

// ── Verify ──────────────────────────────────────────────────────────────────
const final = fs.readFileSync(filePath, 'utf8');
console.log('\n--- Verification ---');
console.log('Has CompanyProfile import:', final.includes("import CompanyProfile"));
console.log("Has company tab button:", final.includes("setActiveTab('company')"));
console.log("Has company tab content:", final.includes("activeTab === 'company'"));
console.log('Has Building2:', final.includes('Building2'));
console.log('Lines:', final.split('\n').length);
console.log('Done!');
