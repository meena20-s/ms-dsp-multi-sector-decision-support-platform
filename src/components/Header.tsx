/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Languages, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Header({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  const { language, setLanguage, t } = useLanguage();
  const [fontSizeMode, setFontSizeMode] = React.useState<'normal' | 'large' | 'small'>('normal');

  React.useEffect(() => {
    const saved = localStorage.getItem('gov-karnataka-font-size');
    if (saved === 'large') {
      document.documentElement.style.fontSize = '18.5px';
      setFontSizeMode('large');
    } else if (saved === 'small') {
      document.documentElement.style.fontSize = '13.5px';
      setFontSizeMode('small');
    } else {
      document.documentElement.style.removeProperty('font-size');
      setFontSizeMode('normal');
    }
  }, []);

  const handleFontSizeChange = (mode: 'normal' | 'large' | 'small') => {
    if (mode === 'large') {
      document.documentElement.style.fontSize = '18.5px';
      localStorage.setItem('gov-karnataka-font-size', 'large');
    } else if (mode === 'small') {
      document.documentElement.style.fontSize = '13.5px';
      localStorage.setItem('gov-karnataka-font-size', 'small');
    } else {
      document.documentElement.style.removeProperty('font-size');
      localStorage.setItem('gov-karnataka-font-size', 'normal');
    }
    setFontSizeMode(mode);
  };

  return (
    <div className="w-full">
      {/* App Bar */}
      <div className="bg-[#800000] text-white px-4 py-3.5 md:px-8 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col">
            <h1 className="font-bold flex items-center gap-2 text-base md:text-lg">
              <span className="text-white text-xl" aria-hidden="true">◆</span>
              <span>{t.msDspTitle}</span>
            </h1>
            <p className="text-[11px] md:text-xs text-gray-200">
              {t.msDspSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
            {/* Accessibility Font Resizer */}
            <div className="flex items-center space-x-1 bg-black/20 p-0.5 rounded-lg border border-white/15">
              <button
                type="button"
                onClick={() => handleFontSizeChange('large')}
                aria-label="Increase Text Size"
                title="Increase Text Size (A+)"
                className={`w-7 h-7 flex items-center justify-center text-xs font-bold transition-colors rounded ${
                  fontSizeMode === 'large'
                    ? 'bg-white text-[#800000] shadow-sm'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => handleFontSizeChange('normal')}
                aria-label="Normal Text Size"
                title="Reset Text Size (A)"
                className={`w-7 h-7 flex items-center justify-center text-xs font-bold transition-colors rounded ${
                  fontSizeMode === 'normal'
                    ? 'bg-white text-[#800000] shadow-sm'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => handleFontSizeChange('small')}
                aria-label="Decrease Text Size"
                title="Decrease Text Size (A-)"
                className={`w-7 h-7 flex items-center justify-center text-xs font-bold transition-colors rounded ${
                  fontSizeMode === 'small'
                    ? 'bg-white text-[#800000] shadow-sm'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                A-
              </button>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center bg-white rounded-md border border-white/30 shadow-sm overflow-hidden p-0.5">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 flex items-center gap-1 text-xs font-bold rounded transition-colors whitespace-nowrap shrink-0 ${
                  language === 'en'
                    ? 'bg-[#1a3a5a] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="Switch to English"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>English</span>
              </button>
              <button
                type="button"
                onClick={() => setLanguage('kn')}
                className={`px-2.5 py-1 flex items-center gap-1 text-xs font-bold rounded transition-colors whitespace-nowrap shrink-0 ${
                  language === 'kn'
                    ? 'bg-[#800000] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>ಕನ್ನಡ</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="bg-[#1a3a5a] text-white overflow-x-auto whitespace-nowrap scrollbar-hide">
        <div className="flex px-4 md:px-8">
          <NavLink label={t.navHome} active={activeTab === 'Home'} onClick={() => onTabChange('Home')} />
          <NavLink label={t.navSimulation} active={activeTab === 'Simulation'} onClick={() => onTabChange('Simulation')} />
          <NavLink label={t.navBundle} active={activeTab === 'Bundle SROI'} onClick={() => onTabChange('Bundle SROI')} />
          <NavLink label={t.navVillageDatabase} active={activeTab === 'Village Database'} onClick={() => onTabChange('Village Database')} />
          <NavLink label={t.navGpdfReports} active={activeTab === 'GPDP Reports'} onClick={() => onTabChange('GPDP Reports')} />
          <NavLink label={t.navMethodology} active={activeTab === 'Methodology'} onClick={() => onTabChange('Methodology')} />
          <NavLink label={t.navAboutMsDsp} active={activeTab === 'About MS-DSP'} onClick={() => onTabChange('About MS-DSP')} />
          <NavLink label={t.navContact} active={activeTab === 'Contact'} onClick={() => onTabChange('Contact')} />
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="bg-gray-50 px-4 py-2 text-[10px] md:text-xs text-gray-500 border-b border-gray-200">
        <span className="hover:text-blue-600 cursor-pointer">{t.breadcrumbHome}</span> › 
        <span className="hover:text-blue-600 cursor-pointer mx-1">{t.breadcrumbModule}</span> › 
        <span className="font-bold text-gray-700 ml-1">{t.breadcrumbImpact}</span>
      </div>
    </div>
  );
}

function NavLink({ label, active = false, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`
      px-4 py-2.5 text-xs md:text-sm font-medium transition-colors
      ${active ? 'bg-[#800000] text-white underline underline-offset-4' : 'hover:bg-[#2a4a6a] text-gray-100'}
    `}>
      {label}
    </button>
  );
}
