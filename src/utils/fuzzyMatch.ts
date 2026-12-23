/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Village, villages } from '../data/villages';

function levenshteinDistance(s1: string, s2: string): number {
  const a = s1.toLowerCase().trim();
  const b = s2.toLowerCase().trim();

  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

function cleanString(str: string): string {
  return str
    .toLowerCase()
    .replace(/\b(gram|panchayat|gp|village|district|taluk|hobli|halli|karnataka)\b/gi, '')
    .replace(/[^a-z0-9]/gi, '')
    .trim();
}

/**
 * Fuzzy matches a spoken village string to the closest village in the directory.
 */
export function matchClosestVillage(spokenName: string | null | undefined): Village | null {
  if (!spokenName || typeof spokenName !== 'string') return null;

  const rawClean = cleanString(spokenName);
  if (!rawClean) return null;

  // 1. Check exact match on id
  const exactIdMatch = villages.find(v => v.id.toLowerCase() === rawClean);
  if (exactIdMatch) return exactIdMatch;

  // 2. Check exact match on name or panchayat
  const exactNameMatch = villages.find(
    v => cleanString(v.name) === rawClean || cleanString(v.panchayat) === rawClean
  );
  if (exactNameMatch) return exactNameMatch;

  // 3. Substring inclusion
  const substringMatch = villages.find(
    v => rawClean.includes(cleanString(v.name)) || cleanString(v.name).includes(rawClean)
  );
  if (substringMatch) return substringMatch;

  // 4. Levenshtein similarity scoring
  let bestVillage: Village | null = null;
  let bestScore = 0;

  for (const v of villages) {
    const vClean = cleanString(v.name);
    const dist = levenshteinDistance(rawClean, vClean);
    const maxLen = Math.max(rawClean.length, vClean.length);
    const similarity = maxLen > 0 ? 1 - dist / maxLen : 0;

    if (similarity > bestScore) {
      bestScore = similarity;
      bestVillage = v;
    }

    // Also check panchayat similarity
    const pClean = cleanString(v.panchayat);
    const pDist = levenshteinDistance(rawClean, pClean);
    const pMaxLen = Math.max(rawClean.length, pClean.length);
    const pSim = pMaxLen > 0 ? 1 - pDist / pMaxLen : 0;
    if (pSim > bestScore) {
      bestScore = pSim;
      bestVillage = v;
    }
  }

  // Threshold: at least 45% similarity for fuzzy match
  if (bestScore >= 0.45 && bestVillage) {
    return bestVillage;
  }

  return null;
}

/**
 * Normalizes spoken financial year to one of standard dropdown options
 */
export function normalizeFinancialYear(spokenYear: string | null | undefined): string | null {
  if (!spokenYear) return null;
  const str = spokenYear.toLowerCase().replace(/\s+/g, '');
  if (str.includes('2025') || str.includes('25-26') || str.includes('25to26')) {
    return '2025-2026';
  }
  if (str.includes('2026') || str.includes('26-27') || str.includes('26to27')) {
    return '2026-2027';
  }
  if (str.includes('2027') || str.includes('27-28') || str.includes('27to28')) {
    return '2027-2028';
  }
  return null;
}

/**
 * Extracts form parameters directly from recognized text transcript
 * Acts as a fast and resilient client-side fallback during API rate limits or network spikes.
 */
export function extractParametersFromTranscript(text: string): {
  village: string | null;
  sector: string | null;
  budget_lakhs: number | null;
  financial_year: string | null;
  detected_language: 'kn-IN' | 'hi-IN' | 'en-IN';
  spoken_summary: string | null;
} {
  const lower = text.toLowerCase();
  
  // Detect language based on script / keywords
  let detected_language: 'kn-IN' | 'hi-IN' | 'en-IN' = 'en-IN';
  if (/[\u0C80-\u0CFF]/.test(text) || lower.includes('ಗ್ರಾಮ') || lower.includes('ಲಕ್ಷ')) {
    detected_language = 'kn-IN';
  } else if (/[\u0900-\u097F]/.test(text) || lower.includes('ग्राम') || lower.includes('लाख')) {
    detected_language = 'hi-IN';
  }

  // 1. Village Match
  const matchedVillage = matchClosestVillage(text);
  const village = matchedVillage ? matchedVillage.name : null;

  // 2. Sector Match
  let sector: string | null = null;
  if (/road|ಸಂಪರ್ಕ|ರಸ್ತೆ|सड़क|connectivity/i.test(text)) {
    sector = 'Rural Roads';
  } else if (/water|ನೀರು|ಕುಡಿಯುವ ನೀರು|जल|पानी|sanitation/i.test(text)) {
    sector = 'Drinking Water';
  } else if (/irrigat|micro|ಕೃಷಿ|ನೀರಾವರಿ|सिंचाई|agri|farm/i.test(text)) {
    sector = 'Micro-Irrigation';
  } else if (/solar|power|ಸೌರ|ವಿದ್ಯುತ್|सौर|बिजली|microgrid|energy/i.test(text)) {
    sector = 'Solar Microgrids';
  } else if (/cold|storage|ಶೈತ್ಯಾಗಾರ|कोल्ड|warehouse/i.test(text)) {
    sector = 'Cold Storage';
  } else if (/health|clinic|hospital|ಆರೋಗ್ಯ|ಆಸ್ಪತ್ರೆ|स्वास्थ्य|medical/i.test(text)) {
    sector = 'Health Centers';
  } else if (/school|educat|ಶಾಲೆ|ಶಿಕ್ಷಣ|स्कूल|शिक्षा|student/i.test(text)) {
    sector = 'Primary Schools';
  } else if (/train|skill|ಕೌಶಲ್ಯ|ತರಬೇತಿ|कौशल|vocational/i.test(text)) {
    sector = 'Vocational Training';
  }

  // 3. Budget Extraction (in Lakhs)
  let budget_lakhs: number | null = null;
  
  // Check for crore
  const croreMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore|ಕೋಟಿ|करोड़)/i);
  if (croreMatch) {
    budget_lakhs = Math.min(500, Math.max(1, Math.round(parseFloat(croreMatch[1]) * 100)));
  } else {
    // Check for lakh
    const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|ಲಕ್ಷ|लाख)/i);
    if (lakhMatch) {
      budget_lakhs = Math.min(500, Math.max(1, Math.round(parseFloat(lakhMatch[1]))));
    } else {
      // Direct number match near budget keyword
      const numMatch = text.match(/(?:budget|amount|cost|ಬಜೆಟ್|ಹೂಡಿಕೆ|बजट)\s*(?:of|is|:)?\s*(\d+)/i) ||
                       text.match(/(\d+)\s*(?:l|inr|rs|rupees|ರೂಪಾಯಿ|रुपये)/i);
      if (numMatch) {
        budget_lakhs = Math.min(500, Math.max(1, parseInt(numMatch[1], 10)));
      }
    }
  }

  // 4. Financial Year
  const financial_year = normalizeFinancialYear(text);

  // Generate Spoken Summary
  let spoken_summary: string | null = null;
  const vDisp = village || (detected_language === 'kn-IN' ? 'ಆಯ್ಕೆ ಮಾಡಿಲ್ಲ' : detected_language === 'hi-IN' ? 'निर्दिष्ट नहीं' : 'Not specified');
  const sDisp = sector || (detected_language === 'kn-IN' ? 'ಆಯ್ಕೆ ಮಾಡಿಲ್ಲ' : detected_language === 'hi-IN' ? 'निर्दिष्ट नहीं' : 'Not specified');
  const bDisp = budget_lakhs ? `${budget_lakhs}` : '50';
  const yDisp = financial_year || '2026-2027';

  if (detected_language === 'kn-IN') {
    spoken_summary = `ಗ್ರಾಮ: ${vDisp}, ವಲಯ: ${sDisp}, ಬಜೆಟ್: ${bDisp} ಲಕ್ಷ, ವರ್ಷ: ${yDisp}. ಮುಂದುವರಿಯಲು ರನ್ ಸಿಮ್ಯುಲೇಶನ್ ಒತ್ತಿರಿ.`;
  } else if (detected_language === 'hi-IN') {
    spoken_summary = `ग्राम: ${vDisp}, क्षेत्र: ${sDisp}, बजट: ${bDisp} लाख, वर्ष: ${yDisp}. आगे बढ़ने के लिए रन सिमुलेशन पर टैप करें.`;
  } else {
    spoken_summary = `Village: ${vDisp}, Sector: ${sDisp}, Budget: ${bDisp} lakhs, Year: ${yDisp}. Tap Run Simulation to proceed.`;
  }

  return {
    village,
    sector,
    budget_lakhs,
    financial_year,
    detected_language,
    spoken_summary,
  };
}

