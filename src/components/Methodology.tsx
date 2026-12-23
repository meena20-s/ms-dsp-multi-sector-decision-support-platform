/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Calculator, Target, Book } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Methodology() {
  const { t } = useLanguage();

  return (
    <div className="bg-white border shadow-sm p-6 md:p-8 space-y-8 text-gray-800">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold text-[#1a3a5a]">{t.methodologyTitle}</h2>
        <p className="text-gray-600 mt-2">{t.methodologySubtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <Calculator className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-bold">{t.sroiFormulaTitle}</h3>
          </div>
          <div className="bg-gray-50 p-6 rounded-lg border flex flex-col items-center justify-center space-y-4">
            <p className="font-mono text-xl font-bold">{t.sroiFormulaEq}</p>
            <p className="text-sm text-gray-500 text-center">
              {t.sroiFormulaDesc}
            </p>
          </div>
          <p className="text-sm leading-relaxed">
            {t.sroiFormulaDetailed}
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6 text-red-600" />
            <h3 className="text-lg font-bold">{t.sectoralLogicTitle}</h3>
          </div>
          <ul className="space-y-3">
            <li className="flex gap-3 items-start">
              <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-[10px] font-bold mt-1">{t.roadsTag}</span>
              <p className="text-xs">{t.roadsLogic}</p>
            </li>
            <li className="flex gap-3 items-start">
              <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold mt-1">{t.waterTag}</span>
              <p className="text-xs">{t.waterLogic}</p>
            </li>
            <li className="flex gap-3 items-start">
              <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold mt-1">{t.agriTag}</span>
              <p className="text-xs">{t.agriLogic}</p>
            </li>
          </ul>
        </section>
      </div>

      <div className="space-y-4 pt-4">
        <div className="flex items-center gap-3">
          <Book className="w-6 h-6 text-purple-600" />
          <h3 className="text-lg font-bold">{t.dataSourcesTitle}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border">
            <thead>
              <tr className="bg-gray-100 border-b">
                <th className="text-left p-3">{t.thDataLayer}</th>
                <th className="text-left p-3">{t.thPrimarySource}</th>
                <th className="text-left p-3">{t.thUpdateCycle}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-3 font-medium">{t.dlVillageInfra}</td>
                <td className="p-3">{t.srcMissionAntyodaya}</td>
                <td className="p-3">{t.cycleAnnual}</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium">{t.dlRoadStats}</td>
                <td className="p-3">{t.srcPmgsy}</td>
                <td className="p-3">{t.cycleRealtime}</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium">{t.dlSocioEconomic}</td>
                <td className="p-3">{t.srcNfhs}</td>
                <td className="p-3">{t.cycle5Years}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Cross-Sector Double-Benefit Detection & Architecture */}
      <div className="space-y-4 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-[#1a3a5a]" />
          <h3 className="text-lg font-bold text-[#1a3a5a]">Cross-Sector Double-Benefit Detection Pipeline</h3>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed">
          When multiple sectors (Rural Roads, Drinking Water, Micro-Irrigation, Solar Microgrids, Cold Storage) are evaluated together for a single village, naive summation inflates SROI by double-counting shared benefits such as agricultural income gain. The MS-DSP bundle engine resolves overlaps in four stages:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-4 border border-gray-200 rounded-md bg-gray-50">
            <div className="font-bold text-[#1a3a5a] mb-1">1. Benefit Tagger</div>
            <p className="text-gray-600">Decomposes each sector&apos;s forecast into tagged yearly streams <span className="font-mono">{'{variable, stream[1..T]}'}</span>.</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-md bg-gray-50">
            <div className="font-bold text-[#1a3a5a] mb-1">2. Overlap Detector</div>
            <p className="text-gray-600">Groups tagged components by variable and flags any variable claimed by 2 or more sectors.</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-md bg-gray-50">
            <div className="font-bold text-[#1a3a5a] mb-1">3. Attribution Corrector</div>
            <p className="text-gray-600">Applies Mode A (cap-and-prorate) or Mode B (pairwise coefficient matrix) so positive claims never exceed the village pool.</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-md bg-gray-50">
            <div className="font-bold text-[#1a3a5a] mb-1">4. Bundle SROI &amp; Audit</div>
            <p className="text-gray-600">Discounts corrected flows at 3.5%, reports naive vs. adjusted SROI and inflation %, and logs audits to SQLite.</p>
          </div>
        </div>
        <div className="text-xs text-gray-500 pt-2">
          Core stack: Python, Flask, SQLite, JavaScript / TypeScript, Chart.js, Pandas / NumPy, ReportLab / jsPDF, and server-side AI voice assistance across English, Kannada, and Hindi.
        </div>
      </div>
    </div>
  );
}
