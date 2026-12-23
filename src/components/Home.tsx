/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Newspaper, Bell, ExternalLink, MapPin, Users, Zap, Droplets } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Home({ onStartSimulation }: { onStartSimulation: () => void }) {
  const { language, t } = useLanguage();
  const [showScript, setShowScript] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [copiedOffline, setCopiedOffline] = React.useState(false);

  const getCustomScript = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-dxqsnbo25ys557uumcpr55-344945863484.asia-east1.run.app';
    return `const fs = require('fs');
const path = require('path');

const url = '${origin}/api/project-files';

console.log('Downloading all project files directly from current cloud application...');

fetch(url)
  .then(res => {
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return res.json();
  })
  .then(files => {
    Object.entries(files).forEach(([filepath, content]) => {
      const parentDir = path.dirname(filepath);
      if (parentDir !== '.') {
        fs.mkdirSync(parentDir, { recursive: true });
      }
      fs.writeFileSync(filepath, content, 'utf-8');
      console.log(\`✓ Synchronized: \${filepath}\`);
    });
    console.log('\\n🎉 Success! All files successfully pulled into your local copy!');
  })
  .catch(err => {
    console.error('❌ Synchronize failed:', err.message);
  });`;
  };

  const getOfflineScript = () => {
    return `const fs = require('fs');
const path = require('path');

try {
  const content = fs.readFileSync('project.json', 'utf8');
  const files = JSON.parse(content);
  
  Object.entries(files).forEach(([filepath, fileContent]) => {
    const parentDir = path.dirname(filepath);
    if (parentDir !== '.') {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    fs.writeFileSync(filepath, fileContent, 'utf-8');
    console.log(\`✓ Synchronized: \${filepath}\`);
  });
  console.log('\\n🎉 Success! All files successfully pulled and extracted!');
} catch (err) {
  console.error('❌ Synchronize failed:', err.message);
  console.log('\\nMake sure you have saved the page (Ctrl+S or Cmd+S) as "project.json" inside this exact folder.');
}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCustomScript());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyOffline = () => {
    navigator.clipboard.writeText(getOfflineScript());
    setCopiedOffline(true);
    setTimeout(() => setCopiedOffline(false), 2000);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Hero Welcome Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1a3a5a] to-[#0d2a4a] text-white rounded-2xl shadow-xl">

        <div className="relative p-8 md:p-12 md:max-w-3xl space-y-6">
          <div className="bg-yellow-400/20 text-yellow-200 px-3 py-1 rounded-full text-xs font-bold w-fit border border-yellow-400/30">
            {t.officialPortalTag}
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
            {t.heroTitle} <span className="text-blue-300">{t.heroHighlight}</span>
          </h1>
          <p className="text-lg text-blue-100 font-light leading-relaxed">
            {t.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button 
              onClick={onStartSimulation}
              className="bg-white text-[#1a3a5a] px-8 py-3 rounded-full font-bold shadow-lg hover:bg-blue-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {t.startSimBtn} <ArrowRight className="w-4 h-4" />
            </button>
            <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-3 rounded-full font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer">
              {t.viewGuidelinesBtn} <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* High-Level Impact Metrics (Karnataka State Level - Simulated) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <GlobalStatCard 
          icon={<MapPin className="w-6 h-6 text-orange-500" />}
          label={t.totalVillages}
          value="29,000+"
          sub={t.totalVillagesSub}
        />
        <GlobalStatCard 
          icon={<Users className="w-6 h-6 text-blue-500" />}
          label={t.sroiBaseline}
          value="3.24:1"
          sub={t.sroiBaselineSub}
        />
        <GlobalStatCard 
          icon={<Zap className="w-6 h-6 text-yellow-500" />}
          label={t.electrification}
          value="98.2%"
          sub={t.electrificationSub}
        />
        <GlobalStatCard 
          icon={<Droplets className="w-6 h-6 text-cyan-500" />}
          label={t.waterCoverage}
          value="74.5%"
          sub={t.waterCoverageSub}
        />
      </div>

      {/* Featured Sectors Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#1a3a5a]">{t.simulationFocusTitle}</h2>
          <div className="h-0.5 flex-1 mx-6 bg-gray-200 hidden md:block"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <SectorFeatureCard 
            title={t.sectorRoadsTitle}
            desc={t.sectorRoadsDesc}
            analyzeText={t.analyzeSectorBtn}
          />
          <SectorFeatureCard 
            title={t.sectorWaterTitle}
            desc={t.sectorWaterDesc}
            analyzeText={t.analyzeSectorBtn}
          />
          <SectorFeatureCard 
            title={t.sectorEnergyTitle}
            desc={t.sectorEnergyDesc}
            analyzeText={t.analyzeSectorBtn}
          />
        </div>
      </div>

      {/* Trending News Section */}
      <div className="space-y-6 pt-10 border-t">
        <div className="flex items-center gap-3">
          <div className="bg-red-100 p-2 rounded-lg">
            <Newspaper className="w-6 h-6 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-[#1a3a5a]">{t.trendingNewsTitle}</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <NewsItem 
            date={language === 'kn' ? "ಮೇ 14, 2026" : "May 14, 2026"}
            title={t.news1Title}
            summary={t.news1Summary}
            tag={language === 'kn' ? "ನೀತಿ" : "Policy"}
            readMoreText={t.readFullArticle}
          />
          <NewsItem 
            date={language === 'kn' ? "ಮೇ 12, 2026" : "May 12, 2026"}
            title={t.news2Title}
            summary={t.news2Summary}
            tag={language === 'kn' ? "ಯಶಸ್ಸಿನ ಕಥೆ" : "Success Story"}
            readMoreText={t.readFullArticle}
          />
          <NewsItem 
            date={language === 'kn' ? "ಮೇ 10, 2026" : "May 10, 2026"}
            title={t.news3Title}
            summary={t.news3Summary}
            tag={language === 'kn' ? "ವ್ಯವಸ್ಥೆ ಎಚ್ಚರಿಕೆ" : "System Alert"}
            readMoreText={t.readFullArticle}
          />
        </div>
      </div>

      {/* Bottom Local Development Center */}
      <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
        <div className="bg-[#1a3a5a]/5 border-b border-gray-100 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 text-left">
              <div className="flex items-center gap-2">
                <span className="bg-yellow-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                  {language === 'kn' ? 'ಸ್ಥಳೀಯ ಅಭಿವೃದ್ಧಿ' : 'Local Dev Tool'}
                </span>
                <span className="text-xs text-blue-800 font-bold">{language === 'kn' ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಪರಿಹಾರ' : 'Recommended Solution'}</span>
              </div>
              <h3 className="text-xl font-extrabold text-[#1a3a5a] flex items-center gap-2">
                💻 {language === 'kn' ? 'VS Code ನಲ್ಲಿ ಅಪ್ಲಿಕೇಶನ್ ಅನ್ನು ಸ್ಥಳೀಯವಾಗಿ ಚಲಾಯಿಸಿ' : 'Execute Application Locally inside VS Code'}
              </h3>
              <p className="text-gray-650 text-sm">
                {language === 'kn' ? 'MS-DSP ಪೋರ್ಟಲ್ ಅನ್ನು ಸ್ಥಳೀಯವಾಗಿ ಚಲಾಯಿಸಲು ಮತ್ತು ಪರೀಕ್ಷಿಸಲು ಎಲ್ಲಾ ಪ್ರಾಜೆಕ್ಟ್ ಫೈಲ್‌ಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.' : 'Easily download all project files to instantly run, test, and adapt the MS-DSP portal locally.'}
              </p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowScript(false)}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${!showScript ? 'bg-[#1a3a5a] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                📥 {language === 'kn' ? 'ವಿಧಾನ A: ಬ್ರೌಸರ್ ZIP ಡೌನ್‌ಲೋಡ್' : 'Method A: Browser ZIP Download'}
              </button>
              <button 
                onClick={() => setShowScript(true)}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${showScript ? 'bg-[#1a3a5a] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                ⚡ {language === 'kn' ? 'ವಿಧಾನ B: ಆಫ್‌ಲೈನ್ ಎಕ್ಸ್‌ಟ್ರಾಕ್ಟರ್' : 'Method B: Local Offline Extractor'}
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {!showScript ? (
            <div className="space-y-6 animate-in fade-in duration-350 text-left">
              <div className="space-y-2">
                <h4 className="font-extrabold text-[#1a3a5a] text-lg">
                  {language === 'kn' ? 'ವಿಧಾನ A: ನೇರ ಬ್ರೌಸರ್ ಡೌನ್‌ಲೋಡ್ (ಅತ್ಯಂತ ಸುಲಭ)' : 'Method A: Direct Browser Download (Easiest)'}
                </h4>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {language === 'kn' ? 'AI Studio ತೆರೆದಿರುವ ಬ್ರೌಸರ್ ವಿಂಡೋದಲ್ಲಿ ಹೊಸ ಟ್ಯಾಬ್‌ಗೆ ಈ URL ಅನ್ನು ನಕಲಿಸಿ ಮತ್ತು ಅಂಟಿಸಿ:' : 'Copy and paste this URL into a new tab in the same browser window/profile where you have AI Studio open:'}
                </p>
              </div>

              {/* URL Box */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="font-mono text-xs text-blue-700 bg-blue-50/50 px-3 py-2 rounded border border-blue-100 break-all select-all flex-1 text-left">
                  👉 {typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-dxqsnbo25ys557uumcpr55-344945863484.asia-east1.run.app'}/api/download-zip
                </div>
                <button 
                  onClick={() => {
                    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-dxqsnbo25ys557uumcpr55-344945863484.asia-east1.run.app';
                    navigator.clipboard.writeText(`${origin}/api/download-zip`);
                    alert(language === 'kn' ? 'URL ನಕಲಿಸಲಾಗಿದೆ!' : 'Copied Method A link to clipboard!');
                  }}
                  className="bg-[#1a3a5a] hover:bg-[#0d2a4a] text-white px-5 py-2.5 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer"
                >
                  {language === 'kn' ? 'URL ಲಿಂಕ್ ನಕಲಿಸಿ' : 'Copy URL Link'}
                </button>
              </div>

              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100/60 text-slate-700 text-xs leading-relaxed space-y-2">
                <p>
                  💡 <strong>{language === 'kn' ? 'ಇದು ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ:' : 'How it works:'}</strong> {language === 'kn' ? 'ಈ URL ಅನ್ನು ಭೇಟಿ ಮಾಡಿದಾಗ ಸಂಪೂರ್ಣ ಕೋಡ್‌ಬೇಸ್ .zip ಆರ್ಕೈವ್ ಆಗಿ ನೇರವಾಗಿ ನಿಮ್ಮ ಡೌನ್‌ಲೋಡ್ ಫೋಲ್ಡರ್‌ಗೆ ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತದೆ!' : 'Visiting this URL in a new browser tab will instantly trigger a clean download of the entire codebase as a pre-configured .zip archive directly into your Downloads folder!'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1 text-xs">
                  <div className="bg-white p-3 rounded-lg border border-slate-100">
                    <span className="font-extrabold text-[#a52a2a] block">{language === 'kn' ? 'ಹಂತ 1: ಜಿಪ್ ಅನ್ಜಿಪ್ ಮಾಡಿ' : 'Step 1: Extract Zip'}</span>
                    <span className="text-gray-500 font-medium font-sans">{language === 'kn' ? 'ಖಾಲಿ ಫೋಲ್ಡರ್‌ನಲ್ಲಿ ಆರ್ಕೈವ್ ಅನ್ನು ಅನ್ಜಿಪ್ ಮಾಡಿ.' : 'Extract the archive to an empty project folder.'}</span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-100">
                    <span className="font-extrabold text-[#a52a2a] block">{language === 'kn' ? 'ಹಂತ 2: ಸ್ಥಾಪಿಸಿ' : 'Step 2: Install'}</span>
                    <span className="text-gray-500 font-mono">npm install</span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-100">
                    <span className="font-extrabold text-[#a52a2a] block">{language === 'kn' ? 'ಹಂತ 3: ಚಾಲನೆ ಮಾಡಿ' : 'Step 3: Run Dev'}</span>
                    <span className="text-gray-500 font-mono">npm run dev</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-350 text-left">
              <div className="space-y-2">
                <h4 className="font-extrabold text-[#1a3a5a] text-lg">{language === 'kn' ? 'ವಿಧಾನ B: ಸ್ಥಳೀಯ ಎಕ್ಸ್‌ಟ್ರಾಕ್ಟರ್' : 'Method B: Local Extractor'}</h4>
                <p className="text-gray-600 text-sm">
                  {language === 'kn' ? 'JSON ಮೆಟಾಡೇಟಾ ಇಂಡೆಕ್ಸ್ ಫೈಲ್ ಅನ್ನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಿಕೊಳ್ಳಿ:' : 'If you prefer not to download the ZIP, you can download/index a local JSON metadata index file offline:'}
                </p>
              </div>

              <div className="space-y-4 text-xs text-slate-650">
                <div className="space-y-1.5 border-l-2 border-orange-500 pl-4">
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider block">{language === 'kn' ? '1. ಪ್ರಾಜೆಕ್ಟ್ JSON ಲಿಂಕ್ ತೆರೆಯಿರಿ' : '1. Open the project JSON link in your browser'}</span>
                  <div className="flex flex-col sm:flex-row items-center gap-3 mt-1.5">
                    <div className="font-mono text-xs text-orange-700 bg-orange-50/50 px-3 py-2 rounded border border-orange-100 select-all break-all flex-1 text-left">
                      👉 {typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-dxqsnbo25ys557uumcpr55-344945863484.asia-east1.run.app'}/api/project-files
                    </div>
                    <button 
                      onClick={() => {
                        const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-dxqsnbo25ys557uumcpr55-344945863484.asia-east1.run.app';
                        navigator.clipboard.writeText(`${origin}/api/project-files`);
                        alert(language === 'kn' ? 'ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ!' : 'Copied Method B link to clipboard!');
                      }}
                      className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded text-xs font-bold transition-all cursor-pointer"
                    >
                      {language === 'kn' ? 'ಲಿಂಕ್ ನಕಲಿಸಿ' : 'Copy Link'}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 border-l-2 border-orange-500 pl-4">
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider block">{language === 'kn' ? '2. "project.json" ಆಗಿ ಉಳಿಸಿ' : '2. Save as "project.json"'}</span>
                  <p>
                    {language === 'kn' ? 'ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ Ctrl + S ಒತ್ತಿ project.json ಆಗಿ ಉಳಿಸಿ.' : 'Press Ctrl + S and save it as project.json inside your local folder.'}
                  </p>
                </div>

                <div className="space-y-1.5 border-l-2 border-orange-500 pl-4">
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider block">{language === 'kn' ? '3. ಎಕ್ಸ್‌ಟ್ರಾಕ್ಟರ್ ಸ್ಕ್ರಿಪ್ಟ್ ಚಾಲನೆ ಮಾಡಿ' : '3. Run the extractor script locally'}</span>
                  <p>
                    {language === 'kn' ? 'setup.js ರಚಿಸಿ ಕೆಳಗಿನ ಕೋಡ್ ಅಂಟಿಸಿ:' : 'Create setup.js and paste the code block below:'}
                  </p>
                </div>
              </div>

              {/* Offline Script Code Display */}
              <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-md">
                <div className="bg-slate-800 px-4 py-2.5 border-b border-slate-700 flex justify-between items-center text-xs text-slate-300">
                  <span className="font-mono">setup.js (Offline extractor script)</span>
                  <button 
                    onClick={handleCopyOffline}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    {copiedOffline ? (language === 'kn' ? '✓ ನಕಲಿಸಲಾಗಿದೆ!' : '✓ Copied!') : (language === 'kn' ? 'ಸ್ಕ್ರಿಪ್ಟ್ ನಕಲಿಸಿ' : 'Copy Script')}
                  </button>
                </div>
                <div className="p-4 overflow-x-auto max-h-[250px] font-mono text-xs text-slate-200 bg-slate-950 leading-relaxed text-left select-all">
                  <pre>{getOfflineScript()}</pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GlobalStatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub: string }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
      <div className="mb-4">{icon}</div>
      <div className="h-0.5 w-8 bg-gray-200 mb-4"></div>
      <h4 className="text-gray-500 text-xs font-bold uppercase tracking-widest">{label}</h4>
      <div className="text-2xl font-black text-[#1a3a5a] mt-1">{value}</div>
      <p className="text-[10px] text-gray-400 mt-1">{sub}</p>
    </div>
  );
}

function SectorFeatureCard({ title, desc, analyzeText }: { title: string; desc: string; analyzeText: string }) {
  return (
    <div className="group p-6 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer">
      <h4 className="font-bold text-gray-800 group-hover:text-blue-800 transition-colors">{title}</h4>
      <p className="text-xs text-gray-500 mt-2 leading-relaxed">{desc}</p>
      <div className="mt-4 flex justify-end">
        <div className="text-blue-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
          {analyzeText}
        </div>
      </div>
    </div>
  );
}

function NewsItem({ date, title, summary, tag, readMoreText }: { date: string; title: string; summary: string; tag: string; readMoreText: string }) {
  return (
    <div className="space-y-3 p-4 bg-gray-50/50 rounded-xl border border-transparent hover:border-gray-200 transition-all">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{date}</span>
        <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-700 rounded uppercase">{tag}</span>
      </div>
      <h4 className="font-bold text-gray-800 text-sm hover:text-blue-700 transition-all cursor-pointer">{title}</h4>
      <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">{summary}</p>
      <button className="text-[10px] font-bold text-[#1a3a5a] flex items-center gap-1 hover:underline">{readMoreText}</button>
    </div>
  );
}

