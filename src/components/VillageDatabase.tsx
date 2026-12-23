/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { villages } from '../data/villages';
import { Database, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function VillageDatabase() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredVillages = villages.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.panchayat.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.primaryDeprivationSector.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white border shadow-sm overflow-hidden">
      <div className="bg-[#1a3a5a] text-white px-4 py-2 font-bold text-sm flex items-center gap-2">
        <Database className="w-3 h-3" />
        {t.villageDbTitle}
      </div>
      
      <div className="p-4 border-b bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-3 py-1.5 text-sm border rounded focus:ring-1 focus:ring-blue-500 outline-none"
          />
        </div>
        <div className="text-xs text-gray-500 font-medium">
          {(t.showingRecords || 'Showing {count} of {total} Active GP Records')
            .replace('{count}', filteredVillages.length.toString())
            .replace('{total}', villages.length.toString())}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#f1f5f9] text-gray-700 font-bold border-b">
            <tr>
              <th className="text-left py-3 px-4">{t.thVillage}</th>
              <th className="text-left py-3 px-4">{t.thDistrict}</th>
              <th className="text-right py-3 px-4">{t.thPopulation}</th>
              <th className="text-right py-3 px-4">{t.thWaterDeficit}</th>
              <th className="text-right py-3 px-4">{t.thUnelectrified}</th>
              <th className="text-left py-3 px-4">{t.thPrimaryGap}</th>
            </tr>
          </thead>
          <tbody>
            {filteredVillages.map((v) => (
              <tr key={v.id} className="border-b hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4">
                  <div className="font-bold">{v.name}</div>
                  <div className="text-[10px] text-gray-400 uppercase">{v.id}</div>
                </td>
                <td className="py-3 px-4 text-gray-600">{v.district}</td>
                <td className="py-3 px-4 text-right">{v.population.toLocaleString()}</td>
                <td className="py-3 px-4 text-right">{v.waterDeficitLiters.toLocaleString()}</td>
                <td className="py-3 px-4 text-right">{v.unelectrifiedHH} HH</td>
                <td className="py-3 px-4">
                  <span className={`
                    px-2 py-0.5 rounded-full text-[10px] font-bold
                    ${v.primaryDeprivationSector === 'Rural Roads' ? 'bg-orange-100 text-orange-700' : 
                      v.primaryDeprivationSector === 'Drinking Water' ? 'bg-blue-100 text-blue-700' : 
                      'bg-yellow-100 text-yellow-700'}
                  `}>
                    {v.primaryDeprivationSector}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="p-4 bg-gray-50 text-[10px] text-gray-500 italic">
        {t.villageDbFooter}
      </div>
    </div>
  );
}
