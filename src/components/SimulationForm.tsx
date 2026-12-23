/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { Play, RotateCcw, AlertCircle, Mic, MicOff, Loader2, Volume2, CheckCircle2, X } from 'lucide-react';
import { villages, Village } from '../data/villages';
import { Sector } from '../utils/sroiEngine';
import { useVoiceInput, ExtractedVoiceData } from '../hooks/useVoiceInput';
import { matchClosestVillage, normalizeFinancialYear } from '../utils/fuzzyMatch';
import { useLanguage } from '../context/LanguageContext';

interface SimulationFormProps {
  selectedVillageId: string;
  sector: Sector;
  budget: number;
  financialYear: string;
  onVillageChange: (villageId: string) => void;
  onSectorChange: (sector: Sector) => void;
  onBudgetChange: (budget: number) => void;
  onFinancialYearChange: (year: string) => void;
  onSimulate: (village: Village, sector: Sector, budget: number) => void;
  onReset: () => void;
}

export function SimulationForm({
  selectedVillageId,
  sector,
  budget,
  financialYear,
  onVillageChange,
  onSectorChange,
  onBudgetChange,
  onFinancialYearChange,
  onSimulate,
  onReset,
}: SimulationFormProps) {
  const { language, t } = useLanguage();
  const [voiceNotification, setVoiceNotification] = useState<{
    text: string;
    lang: string;
    extracted: ExtractedVoiceData;
  } | null>(null);

  const selectedVillage = villages.find(v => v.id === selectedVillageId);

  const handleVoiceSuccess = useCallback(
    (data: ExtractedVoiceData) => {
      let matchedVillageName = '';
      let updatedSector = sector;
      let updatedBudget = budget;
      let updatedYear = financialYear;

      // 1. Village match
      if (data.village) {
        const matched = matchClosestVillage(data.village);
        if (matched) {
          onVillageChange(matched.id);
          matchedVillageName = `${matched.name} (${matched.panchayat})`;
        } else {
          matchedVillageName = data.village;
        }
      } else if (selectedVillage) {
        matchedVillageName = `${selectedVillage.name} (${selectedVillage.panchayat})`;
      }

      // 2. Sector match
      if (data.sector && data.sector.trim()) {
        onSectorChange(data.sector.trim());
        updatedSector = data.sector.trim();
      }

      // 3. Budget match
      if (data.budget_lakhs !== null && data.budget_lakhs !== undefined && !isNaN(data.budget_lakhs)) {
        const clampedBudget = Math.min(500, Math.max(1, Math.round(data.budget_lakhs)));
        onBudgetChange(clampedBudget);
        updatedBudget = clampedBudget;
      }

      // 4. Financial Year match
      if (data.financial_year) {
        const normalized = normalizeFinancialYear(data.financial_year) || data.financial_year;
        if (['2025-2026', '2026-2027', '2027-2028'].includes(normalized)) {
          onFinancialYearChange(normalized);
          updatedYear = normalized;
        }
      }

      // 5. Build spoken confirmation in detected language
      const lang = data.detected_language || (language === 'kn' ? 'kn-IN' : 'en-IN');
      let spokenMessage = data.spoken_summary;

      const vDisplay = matchedVillageName || 'Not specified';
      const sDisplay = updatedSector || 'Not specified';
      const bDisplay = updatedBudget;
      const yDisplay = updatedYear;

      if (!spokenMessage) {
        if (lang === 'kn-IN' || language === 'kn') {
          spokenMessage = `ಗ್ರಾಮ: ${vDisplay}, ವಲಯ: ${sDisplay}, ಬಜೆಟ್: ${bDisplay} ಲಕ್ಷ, ವರ್ಷ: ${yDisplay}. ಮುಂದುವರಿಯಲು ರನ್ ಸಿಮ್ಯುಲೇಶನ್ ಒತ್ತಿರಿ.`;
        } else if (lang === 'hi-IN') {
          spokenMessage = `ग्राम: ${vDisplay}, क्षेत्र: ${sDisplay}, बजट: ${bDisplay} लाख, वर्ष: ${yDisplay}. सिमुलेशन चलाने के लिए रन सिमुलेशन पर टैप करें.`;
        } else {
          spokenMessage = `Village: ${vDisplay}, Sector: ${sDisplay}, Budget: ${bDisplay} lakhs, Year: ${yDisplay}. Say confirm or tap Run Simulation to proceed.`;
        }
      }

      setVoiceNotification({
        text: spokenMessage,
        lang,
        extracted: data,
      });

      // Trigger Web Speech synthesis
      speakFeedback(spokenMessage, lang);
    },
    [
      sector,
      budget,
      financialYear,
      selectedVillage,
      language,
      onVillageChange,
      onSectorChange,
      onBudgetChange,
      onFinancialYearChange,
    ]
  );

  const {
    isRecording,
    isProcessing,
    error: voiceError,
    startRecording,
    stopRecording,
    speakFeedback,
    clearError: clearVoiceError,
  } = useVoiceInput(handleVoiceSuccess);

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      setVoiceNotification(null);
      startRecording();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedVillage && sector) {
      onSimulate(selectedVillage, sector, budget);
    }
  };

  const handleResetInternal = () => {
    setVoiceNotification(null);
    clearVoiceError();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onReset();
  };

  return (
    <div className="bg-white border text-gray-800 shadow-sm overflow-hidden">
      {/* Notice Banner */}
      <div className="bg-[#fff9e6] border-b border-[#ffeeba] p-3 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#856404] shrink-0 mt-0.5" />
        <p className="text-[11px] md:text-xs text-[#856404]">
          <span className="font-bold underline">{language === 'kn' ? 'ಸೂಚನೆ:' : 'Notice:'}</span>{' '}
          {language === 'kn' 
            ? 'ಇದು MS-DSP ಪ್ರಾಯೋಗಿಕ ಚೌಕಟ್ಟಿನಡಿಯಲ್ಲಿ ಸಂಶೋಧನಾ ಉದ್ದೇಶಗಳಿಗಾಗಿ ಅಭಿವೃದ್ಧಿಪಡಿಸಲಾದ ಶೈಕ್ಷಣಿಕ ಮೂಲಮಾದರಿಯಾಗಿದೆ. ಸಿಮ್ಯುಲೇಶನ್ ಫಲಿತಾಂಶಗಳು ಪ್ರಾಯೋಗಿಕವಾಗಿ ಮಾಪನಾಂಕ ನಿರ್ಣಯಿಸಲಾದ SROI ಗುಣಕಗಳನ್ನು ಆಧರಿಸಿವೆ.'
            : 'This is an academic prototype developed for research purposes under the MS-DSP pilot framework. Simulation results are based on empirically-calibrated SROI multipliers and are indicative in nature.'}
        </p>
      </div>

      {/* Step Header */}
      <div className="bg-[#1a3a5a] text-white px-4 py-2 font-bold text-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Play className="w-3 h-3 fill-white" />
          {t.simStep1Title}
        </div>
        <div className="text-[11px] font-normal text-blue-100 flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
          {t.voiceAssistantTag}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-12">
          {/* State (Fixed) */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-bold text-gray-700">
              {language === 'kn' ? 'ರಾಜ್ಯ:' : 'State:'} <span className="font-normal text-red-600">({language === 'kn' ? 'ಸ್ಥಿರ' : 'Fixed'})</span>
            </label>
            <input 
              type="text" 
              value={language === 'kn' ? 'ಕರ್ನಾಟಕ (Karnataka)' : 'Karnataka'} 
              disabled 
              className="bg-gray-100 border border-gray-300 px-3 py-1.5 rounded text-sm text-gray-600 font-medium"
            />
          </div>

          {/* District - derived from village but shown for info */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-bold text-gray-700">
              {t.districtAutoFill}:
            </label>
            <input 
              type="text" 
              value={selectedVillage?.district || (language === 'kn' ? '-- ಸ್ವಯಂ ಭರ್ತಿಯಾಗಲಿದೆ --' : '-- Auto-filled --')} 
              disabled 
              className="bg-gray-100 border border-gray-300 px-3 py-1.5 rounded text-sm text-gray-600 italic"
            />
          </div>

          {/* Financial Year */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-bold text-gray-700">{t.financialYearLabel}: <span className="text-red-500">*</span></label>
            <select 
              value={financialYear}
              onChange={(e) => onFinancialYearChange(e.target.value)}
              className="bg-white border border-gray-300 px-3 py-1.5 rounded text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="2025-2026">2025-2026</option>
              <option value="2026-2027">2026-2027</option>
              <option value="2027-2028">2027-2028</option>
            </select>
          </div>

          {/* Village Select */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-bold text-gray-700">{t.villageLabel}: <span className="text-red-500">*</span></label>
            <select 
              value={selectedVillageId}
              onChange={(e) => onVillageChange(e.target.value)}
              required
              className="bg-white border border-gray-300 px-3 py-1.5 rounded text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="">{t.selectVillagePlaceholder}</option>
              {villages.map(v => (
                <option key={v.id} value={v.id}>{v.name} ({v.panchayat} - {v.district})</option>
              ))}
            </select>
            <span className="text-[10px] text-gray-500 italic">
              {language === 'kn' ? 'ಮೂಲ: ಮಿಷನ್ ಅಂತ್ಯೋದಯ 2024-25 ಗ್ರಾಮ ಡೈರೆಕ್ಟರಿ' : 'Source: Mission Antyodaya 2024-25 Village Directory'}
            </span>
          </div>

          {/* Primary Sector */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-bold text-gray-700">{t.sectorLabel}: <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              list="sector-suggestions"
              value={sector}
              onChange={(e) => onSectorChange(e.target.value)}
              placeholder={language === 'kn' ? "ವಲಯವನ್ನು ನಮೂದಿಸಿ (ಉದಾ: ಗ್ರಾಮೀಣ ರಸ್ತೆಗಳು, ಆರೋಗ್ಯ...)" : "Enter sector (e.g. Rural Roads, Health, Education...)"}
              required
              className="bg-white border border-gray-300 px-3 py-1.5 rounded text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
            <datalist id="sector-suggestions">
              <option value="Rural Roads" label={t.sectorRoads} />
              <option value="Drinking Water" label={t.sectorWater} />
              <option value="Micro-Irrigation" label={t.sectorAgri} />
              <option value="Solar Microgrids" label={t.sectorSolar} />
              <option value="Cold Storage" label={t.sectorColdStorage} />
              <option value="Health Centers" label={t.sectorHealth} />
              <option value="Primary Schools" label={t.sectorEducation} />
              <option value="Vocational Training" label={t.sectorVocational} />
            </datalist>
            <span className="text-[10px] text-gray-500 italic">
              {language === 'kn' ? 'MS-DSP SROI ಅಂದಾಜುಗಾಗಿ ಹಸ್ತಕ್ಷೇಪ ವಲಯ' : 'User-defined sector for MS-DSP SROI estimation'}
            </span>
          </div>

          {/* Investment Budget */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-bold text-gray-700">{t.budgetLabel}: <span className="text-red-500">*</span></label>
            <input 
              type="number" 
              min={1} 
              max={500}
              value={budget}
              onChange={(e) => onBudgetChange(Number(e.target.value))}
              required
              className="bg-white border border-gray-300 px-3 py-1.5 rounded text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-mono"
            />
            <span className="text-[10px] text-gray-500 italic">
              {language === 'kn' ? 'ಶ್ರೇಣಿ: ₹1 ಲಕ್ಷ — ₹500 ಲಕ್ಷ. GPDP ಅನುದಾನ ಪ್ರಸ್ತಾವನೆ.' : 'Range: ₹1L — ₹500L. Enter proposed GPDP allocation.'}
            </span>
          </div>
        </div>

        {/* Voice Assistant Live Status Feedback */}
        {isRecording && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md flex items-center justify-between text-xs text-red-800 animate-pulse">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
              <span className="font-semibold">{t.voiceListening}</span>
              <span className="text-red-600 hidden sm:inline">
                {t.voiceListeningDesc}
              </span>
            </div>
            <button
              type="button"
              onClick={stopRecording}
              className="bg-red-600 text-white px-2.5 py-1 rounded text-[11px] font-bold hover:bg-red-700 transition-colors"
            >
              {t.voiceDoneBtn}
            </button>
          </div>
        )}

        {isProcessing && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-md flex items-center gap-2.5 text-xs text-blue-800">
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
            <span className="font-medium">
              {t.voiceProcessing}
            </span>
          </div>
        )}

        {voiceNotification && !isRecording && !isProcessing && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-900">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold flex items-center gap-2 flex-wrap">
                  <span>{t.voiceSuccessTitle}</span>
                  <span className="text-[10px] font-normal px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200 uppercase tracking-wider">
                    {voiceNotification.lang === 'kn-IN' ? 'ಕನ್ನಡ (Kannada)' : voiceNotification.lang === 'hi-IN' ? 'हिंदी (Hindi)' : 'English'}
                  </span>
                </div>
                <p className="text-emerald-800 mt-1 italic leading-relaxed">
                  "{voiceNotification.text}"
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => speakFeedback(voiceNotification.text, voiceNotification.lang)}
                className="flex items-center gap-1.5 bg-emerald-600 text-white px-2.5 py-1 rounded text-[11px] font-semibold hover:bg-emerald-700 transition-colors"
                title="Replay spoken confirmation"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{t.voiceReplayBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setVoiceNotification(null)}
                className="text-emerald-700 hover:text-emerald-900 p-1"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {voiceError && !isRecording && (
          <div className="p-3 bg-amber-50 border border-amber-300 rounded-md flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{voiceError}</span>
            </div>
            <button
              type="button"
              onClick={clearVoiceError}
              className="text-amber-800 hover:text-amber-950 p-1"
              title="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-8 border-t border-gray-100 flex flex-wrap items-center gap-3">
          {/* SROI Simulation Run Button */}
          <button 
            type="submit"
            className="bg-[#1a3a5a] text-white px-6 py-2 rounded font-bold text-sm flex items-center gap-2 hover:bg-[#0d2a4a] transition-all disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm"
            disabled={!selectedVillageId || !sector || isRecording || isProcessing}
          >
            <Play className="w-4 h-4 fill-white" />
            {t.runSimulationBtn}
          </button>

          {/* Voice Input Mic Button */}
          <button
            type="button"
            onClick={toggleRecording}
            disabled={isProcessing}
            className={`px-4 py-2 rounded font-bold text-sm flex items-center gap-2 transition-all shadow-sm ${
              isRecording
                ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse ring-2 ring-red-300'
                : isProcessing
                ? 'bg-amber-600 text-white cursor-wait'
                : 'bg-slate-100 text-[#1a3a5a] border border-slate-300 hover:bg-slate-200'
            }`}
            title="Voice input in Kannada, Hindi, or English"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>{language === 'kn' ? 'ಆಡಿಯೊ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ...' : 'Processing Audio...'}</span>
              </>
            ) : isRecording ? (
              <>
                <MicOff className="w-4 h-4 text-white" />
                <span>{language === 'kn' ? 'ಆಲಿಸುವಿಕೆಯನ್ನು ನಿಲ್ಲಿಸಿ' : 'Stop Listening'}</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 text-[#1a3a5a]" />
                <span>{language === 'kn' ? 'ಧ್ವನಿ ಇನ್‌ಪುಟ್ (ಕನ್ನಡ / हिंदी / Eng)' : 'Voice Input (ಕನ್ನಡ / हिंदी / Eng)'}</span>
              </>
            )}
          </button>

          {/* Reset Button */}
          <button 
            type="button"
            onClick={handleResetInternal}
            disabled={isRecording || isProcessing}
            className="bg-gray-500 text-white px-6 py-2 rounded font-bold text-sm flex items-center gap-2 hover:bg-gray-600 transition-all disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" />
            {t.resetBtn}
          </button>
        </div>
      </form>
    </div>
  );
}


