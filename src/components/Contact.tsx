/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Building2, 
  Clock, 
  Send, 
  CheckCircle2, 
  Copy, 
  ExternalLink, 
  AlertCircle,
  Search, 
  MessageSquare, 
  ChevronRight, 
  ChevronDown, 
  Check, 
  Loader2,
  FileText,
  LifeBuoy,
  Building,
  User,
  Map,
  Sparkles,
  Inbox
} from 'lucide-react';

// Districts list for the dropdown selectors
const KARNATAKA_DISTRICTS = [
  "Bagalkote", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", 
  "Bidar", "Chamarajanagar", "Chikkaballapura", "Chikkamagaluru", "Chitradurga", 
  "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Hassan", 
  "Haveri", "Kalaburagi", "Kodagu", "Kolar", "Koppal", 
  "Mandya", "Mysuru", "Raichur", "Ramanagara", "Shivamogga", 
  "Tumakuru", "Udupi", "Uttara Kannada", "Vijayanagara", "Vijayapura", "Yadgir"
];

interface OfficialContact {
  role: string;
  name: string;
  office: string;
  email: string;
  phone: string;
}

const OFFICIAL_DIRECTORY: OfficialContact[] = [
  {
    role: "Additional Chief Secretary to Government, RDPR",
    name: "Dr. Shalini Rajneesh, IAS",
    office: "Secretariat, 3rd Floor, M.S. Building, Bengaluru",
    email: "acsrdpr@karnataka.gov.in",
    phone: "+91 80 2235 3931"
  },
  {
    role: "Commissioner, Panchayat Raj Department",
    name: "Sri Priyanka Mary Francis, IAS",
    office: "Panchayat Raj Commissionerate, M.S. Building, Bengaluru",
    email: "commr-pr@karnataka.gov.in",
    phone: "+91 80 2226 0524"
  },
  {
    role: "Director (E-Governance & ICT Policies)",
    name: "Sri Chandrashekar S. M., KAS",
    office: "ICT Division, II Floor, M.S. Building, Bengaluru",
    email: "dir.egov.rdpr@karnataka.gov.in",
    phone: "+91 80 2235 6012"
  },
  {
    role: "Principal Advisor, SROI Modelling Cell (MS-DSP)",
    name: "Prof. H. R. Srinivas",
    office: "Planning & Policy Research Wing, RDPR Office, Bengaluru",
    email: "sroi-advisor.rdpr@karnataka.gov.in",
    phone: "+91 80 2234 1184"
  }
];

interface OfficeLocation {
  name: string;
  division: string;
  address: string;
  contactPerson: string;
  phone: string;
  hours: string;
}

const REGIONAL_HEADQUARTERS: OfficeLocation[] = [
  {
    name: "RDPR State Headquarters",
    division: "Capital Secretariat Complex",
    address: "3rd Floor, Multistoreyed Building (M.S. Bldg), Lalbagh Road, Ambedkar Veedhi, Bengaluru - 560001",
    contactPerson: "Central Desk Support",
    phone: "080-22340245",
    hours: "10:00 AM - 5:30 PM (Mon-Sat, 2nd & 4th Sat Holidays)"
  },
  {
    name: "Belagavi Division Office",
    division: "Northern Range Headquarters",
    address: "RDPR Regional Directorate, Scheme Execution Cell, Civic Center, Belagavi - 590001",
    contactPerson: "Joint Director, Northern Range",
    phone: "0831-2401254",
    hours: "10:00 AM - 5:30 PM"
  },
  {
    name: "Kalaburagi Division Office",
    division: "Kalyana-Karnataka Range",
    address: "RDPR Regional Wing, Zilla Panchayat Complex, Garden Road, Kalaburagi - 585102",
    contactPerson: "Assistant Commissioner, Kalyan PR",
    phone: "08472-278451",
    hours: "10:00 AM - 5:30 PM"
  },
  {
    name: "Mysuru Division Office",
    division: "Southern Range Headquarters",
    address: "RDPR Southern Circle Bureau, Old Exhibition Building, Mysuru - 570001",
    contactPerson: "Director of Appraisals",
    phone: "0821-2521485",
    hours: "10:00 AM - 5:30 PM"
  }
];

interface FAQItem {
  q: string;
  a: string;
  category: string;
}

const HELPDESK_FAQS: FAQItem[] = [
  {
    category: "SROI Model Rules",
    q: "How does the MS-DSP calculate the SROI multiplier for rural infrastructure?",
    a: "The SROI (Social Return on Investment) formula uses baseline indicators from Mission Antyodaya and PMGSY datasets. Gaps in well-being are weighed against proposed investment capital in Lacs. The engine aggregates savings from health expenditures (drinking water), trade travel hours saved (roads), and compound agricultural revenue (irrigation) to render a monetized social output value per rupee spent."
  },
  {
    category: "Data Integrity",
    q: "Is simulated village data synchronized with live panchayat budgets?",
    a: "Yes. The baseline indicators listed in the Village Database tab utilize standardized, weighted parameters sourced from actual Gram Panchayat Development Plan (GPDP) and Socio-Economic Castes Census (SECC) surveys to reflect regional vulnerabilities safely."
  },
  {
    category: "Cabinet Proposals",
    q: "Can GP officials export and attach these simulation reports to official cabinet submissions?",
    a: "Absolutely. Under the Department of Rural Development, officials can utilize 'Option B (Vector PDF)' or 'Option C (System Print)' to download the ex-ante impact evaluations. These are calibrated to meet the financial mandate reporting guidelines of Karnataka's Finance Department for budget clearance."
  },
  {
    category: "Software Access",
    q: "What should a PDO do if their village baseline statistics are missing?",
    a: "Panchayat Development Officers (PDOs) who discover a demographic mismatch or outdated metrics should file a formal dispatch ticket under the 'SROI Calibration' category via this contact page. The ICT Division updates village baseline vectors tri-annually."
  }
];

interface DispatchTicket {
  id: string;
  date: string;
  name: string;
  designation: string;
  district: string;
  panchayat: string;
  sectorOfInquiry: string;
  urgency: string;
  subject: string;
  message: string;
  status: 'PENDING' | 'UNDER EVALUATION' | 'FORWARDED TO CABINET' | 'RESOLVED';
}

export function Contact() {
  const { t, language } = useLanguage();
  const isKn = language === 'kn';

  // Form State
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('Panchayat Development Officer (PDO)');
  const [district, setDistrict] = useState(KARNATAKA_DISTRICTS[4]); // default Bengaluru Urban
  const [panchayat, setPanchayat] = useState('');
  const [sectorOfInquiry, setSectorOfInquiry] = useState('SROI Calibration');
  const [urgency, setUrgency] = useState('Routine');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  
  // App states
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [faqSearch, setFaqSearch] = useState('');
  const [expandedFaqIdx, setExpandedFaqIdx] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [dispatches, setDispatches] = useState<DispatchTicket[]>([]);
  const [faqCategory, setFaqCategory] = useState<string>('All');
  
  // Active Dispatch View State
  const [selectedTicket, setSelectedTicket] = useState<DispatchTicket | null>(null);

  // Load Existing Dispatches on Mount
  useEffect(() => {
    const rawDispatches = localStorage.getItem('gok-rdpr-dispatches');
    if (rawDispatches) {
      try {
        setDispatches(JSON.parse(rawDispatches));
      } catch (e) {
        console.error("Failed to parse dispatcher logs", e);
      }
    } else {
      // Pre-populate with one sample ticket to make the interface populated
      const seedTicket: DispatchTicket = {
        id: "GOK-RDPR-2026-481",
        date: new Date(Date.now() - 432000000).toISOString(), // 5 days ago
        name: "Shivanand Gowda",
        designation: "Zilla Panchayat CEO",
        district: "Tumakuru",
        panchayat: "Kallambella Gram Panchayat",
        sectorOfInquiry: "Drinking Water",
        urgency: "High Priority",
        subject: "Baseline Household Deficit Recalibration for Borewell Scheme",
        message: "We completed the water filtration installation in Kallambella utilizing ₹50 Lacs state grants. However, some outlying habitations still show drinking water scarcity indicators. Request updating the baseline vectors of household deficits to reflect the positive ex-post SROI return accurately on the next portal refresh.",
        status: "FORWARDED TO CABINET"
      };
      setDispatches([seedTicket]);
      localStorage.setItem('gok-rdpr-dispatches', JSON.stringify([seedTicket]));
    }
  }, []);

  // Set timeout for copy notification popup
  const handleCopy = (text: string, identifier: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(identifier);
    setTimeout(() => setCopiedText(null), 2500);
  };

  // Submit contact dispatch ticket
  const handleSubmitDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !subject || !message) {
      alert("Please fill in all required official dispatch fields.");
      return;
    }

    setSubmitting(true);

    // Simulate Gov Server Latency
    setTimeout(() => {
      const serialNum = Math.floor(100 + Math.random() * 900);
      const newTicket: DispatchTicket = {
        id: `GOK-RDPR-2026-${serialNum}`,
        date: new Date().toISOString(),
        name,
        designation,
        district,
        panchayat: panchayat || "General Administration Wing",
        sectorOfInquiry,
        urgency,
        subject,
        message,
        status: 'PENDING'
      };

      const updatedDispatches = [newTicket, ...dispatches];
      setDispatches(updatedDispatches);
      localStorage.setItem('gok-rdpr-dispatches', JSON.stringify(updatedDispatches));
      
      // Clean form fields
      setName('');
      setSubject('');
      setMessage('');
      setPanchayat('');
      
      setSubmitting(false);
      setSubmitSuccess(true);
      setSelectedTicket(newTicket); // Auto display newly submitted ticket
      
      // Hide success message after 5 seconds
      setTimeout(() => setSubmitSuccess(false), 5000);
    }, 1200);
  };

  // Delete a ticket
  const handleDeleteTicket = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Do you want to permanently withdraw or archive this dispatch?")) {
      const updated = dispatches.filter(d => d.id !== id);
      setDispatches(updated);
      localStorage.setItem('gok-rdpr-dispatches', JSON.stringify(updated));
      if (selectedTicket?.id === id) {
        setSelectedTicket(null);
      }
    }
  };

  // Categorize FAQs
  const faqCategories = ["All", "SROI Model Rules", "Data Integrity", "Cabinet Proposals", "Software Access"];

  // Filter FAQs
  const filteredFAQs = HELPDESK_FAQS.filter(faq => {
    const matchesSearch = faq.q.toLowerCase().includes(faqSearch.toLowerCase()) || 
                          faq.a.toLowerCase().includes(faqSearch.toLowerCase());
    const matchesCat = faqCategory === 'All' || faq.category === faqCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Page Title Board */}
      <div className="bg-white border rounded-xl p-6 shadow-sm flex items-start gap-6">
        <div className="bg-amber-100 p-3.5 rounded-full hidden md:block">
          <Building className="w-8 h-8 text-[#a52a2a]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-[#1a3a5a] uppercase tracking-wide flex items-center gap-2">
            {isKn ? "ಆರ್‌ಡಿಪಿಆರ್ ಇ-ಆಡಳಿತ ಸಹಾಯವಾಣಿ ಮತ್ತು ರವಾನೆ ವಿಭಾಗ" : "RDPR E-Governance Helpdesk & Dispatch Desk"}
          </h2>
          <p className="text-sm text-gray-650 leading-relaxed max-w-4xl">
            {isKn 
              ? "ನೀತಿ ವಿಚಾರಣೆಗಳನ್ನು ಸಲ್ಲಿಸಿ, ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಆಧಾರರೇಖಾ ಸೂಚಕಗಳಿಗೆ ನವೀಕರಣ ನಿಯತಾಂಕಗಳನ್ನು ವಿನಂತಿಸಿ ಮತ್ತು ಕರ್ನಾಟಕದ MS-DSP ನಿರ್ದೇಶಕರನ್ನು ಸಂಪರ್ಕಿಸಿ."
              : "Submit policy inquiries, request update parameters for baseline GP indicators, and contact directors responsible for Karnataka's Multi-Sector Decision Support Platform (MS-DSP)."}
          </p>
        </div>
      </div>

      {/* Grid: Dispatch Form vs Logs/Official Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Official Dispatch Submission Form (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden border-slate-200">
            {/* Form Title Banner */}
            <div className="bg-[#a52a2a] text-white px-5 py-4 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-yellow-300 stroke-[2.5]" />
                <div>
                  <h3 className="font-extrabold text-xs uppercase tracking-wider">
                    {isKn ? "ಇ-ಆಡಳಿತ ಸಚಿವ ಸಂಪುಟ ವಿಚಾರಣೆ ಮತ್ತು SROI ಮೌಲ್ಯಮಾಪನ ರವಾನೆ" : "E-Gov Cabinet Inquiry & SROI Appraisal Dispatch"}
                  </h3>
                  <p className="text-[10px] text-red-100 font-medium leading-none mt-1">
                    {isKn ? "ಕರ್ನಾಟಕ ಸಚಿವಾಲಯದ SROI ಸಲಹಾ ಮಂಡಳಿಗೆ ನೇರ ರವಾನೆ." : "Direct routing to SROI Advisory Board, Karnataka Secretariat."}
                  </p>
                </div>
              </div>
              <span className="bg-yellow-400 text-red-900 border border-yellow-250 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                {isKn ? "ಕರ್ನಾಟಕ ನಮೂನೆ RDPR-24B" : "GOK FORM RDPR-24B"}
              </span>
            </div>

            {/* Submission Form Body */}
            <form onSubmit={handleSubmitDispatch} className="p-5 md:p-6 space-y-4">
              
              {submitSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-start gap-3 text-xs leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-650 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-black uppercase text-emerald-900 mb-0.5">
                      {isKn ? "ಪತ್ರ ಯಶಸ್ವಿಯಾಗಿ ರವಾನೆಯಾಗಿದೆ!" : "Letter Dispatched Successfully!"}
                    </strong>
                    <span>
                      {isKn 
                        ? `ನಿಮ್ಮ ವಿಚಾರಣೆಯನ್ನು ನಿಮ್ಮ ಬ್ರೌಸರ್ ಸೆಷನ್‌ನಲ್ಲಿ ದಾಖಲಿಸಲಾಗಿದೆ. ಪರಿಶೀಲನಾ ಅನುಮೋದನೆಯನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ` 
                        : `Your inquiry was recorded in your browser local session. A tracking Reference ID `}
                      <strong className="font-mono">{selectedTicket?.id}</strong>
                      {isKn ? ` ಅನ್ನು ನಿಗದಿಪಡಿಸಲಾಗಿದೆ.` : ` has been assigned to track evaluative clearance.`}
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-700 uppercase block">
                    {isKn ? "ರವಾನೆದಾರರ ಪೂರ್ಣ ಹೆಸರು" : "Sender Full Name"} <span className="text-red-650">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      required
                      placeholder={isKn ? "ಉದಾ: ರಮೇಶ್ ಕುಮಾರ್" : "e.g. Ramesh Kumar"}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#a52a2a] focus:bg-white transition-all font-medium text-slate-800"
                    />
                  </div>
                </div>

                {/* Designation */}
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-700 uppercase block">
                    {isKn ? "ಅಧಿಕೃತ ಹುದ್ದೆ / ಪಾತ್ರ" : "Official Designation / Role"}
                  </label>
                  <select 
                    value={designation} 
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#a52a2a] focus:bg-white transition-all font-medium text-slate-800"
                  >
                    <option value="Panchayat Development Officer (PDO)">{isKn ? "ಪಂಚಾಯತ್ ಅಭಿವೃದ್ಧಿ ಅಧಿಕಾರಿ (PDO)" : "Panchayat Development Officer (PDO)"}</option>
                    <option value="Gram Panchayat President / Member">{isKn ? "ಗ್ರಾಮ ಪಂಚಾಯತ್ ಅಧ್ಯಕ್ಷರು / ಸದಸ್ಯರು" : "Gram Panchayat President / Member"}</option>
                    <option value="Zilla Panchayat CEO / Official">{isKn ? "ಜಿಲ್ಲಾ ಪಂಚಾಯತ್ ಸಿಇಒ / ಅಧಿಕಾರಿ" : "Zilla Panchayat CEO / Official"}</option>
                    <option value="Research Fellow / Public Policy Analyst">{isKn ? "ಸಂಶೋಧನಾ ಫೆಲೋ / ಸಾರ್ವಜನಿಕ ನೀತಿ ವಿಶ್ಲೇಷಕ" : "Research Fellow / Public Policy Analyst"}</option>
                    <option value="Karnataka RDPR Staff Member">{isKn ? "ಕರ್ನಾಟಕ ಆರ್‌ಡಿಪಿಆರ್ ಸಿಬ್ಬಂದಿ ಸದಸ್ಯ" : "Karnataka RDPR Staff Member"}</option>
                    <option value="Concerned Citizen of Karnataka">{isKn ? "ಕರ್ನಾಟಕದ ಜಾಗೃತ ನಾಗರಿಕರು" : "Concerned Citizen of Karnataka"}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* District */}
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-700 uppercase block">
                    {isKn ? "ಸಲ್ಲಿಸುವ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ" : "Select Submitting District (Karnataka)"} <span className="text-red-500">*</span>
                  </label>
                  <select 
                    value={district} 
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#a52a2a] focus:bg-white transition-all font-medium text-slate-800"
                  >
                    {KARNATAKA_DISTRICTS.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                {/* Gram Panchayat */}
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-700 uppercase block">
                    {isKn ? "ಸಂಬಂಧಿತ ಗ್ರಾಮ ಪಂಚಾಯತ್ / ನಿಗಮ" : "Associated Gram Panchayat / Corporation"}
                  </label>
                  <input 
                    type="text" 
                    placeholder={isKn ? "ಉದಾ: ಕಳ್ಳಂಬೆಳ್ಳ ಜಿಪಿ" : "e.g. Kallambella GP"}
                    value={panchayat}
                    onChange={(e) => setPanchayat(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#a52a2a] focus:bg-white transition-all font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Sector */}
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-700 uppercase block">
                    {isKn ? "ವಿಚಾರಣೆಯ ವಲಯ ವ್ಯಾಪ್ತಿ" : "Sector Area of Inquiry"}
                  </label>
                  <select 
                    value={sectorOfInquiry} 
                    onChange={(e) => setSectorOfInquiry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#a52a2a] focus:bg-white transition-all font-medium text-slate-800"
                  >
                    <option value="SROI Calibration">{isKn ? "SROI ಮಾಪನಾಂಕ ನಿರ್ಣಯ (ಮಾದರಿ ಮತ್ತು ಗುಣಕಗಳು)" : "SROI Calibration (Model & Multipliers)"}</option>
                    <option value="Drinking Water Sector">{isKn ? "ಕುಡಿಯುವ ನೀರಿನ ಯೋಜನೆಗಳು (RDWSD)" : "Drinking Water Projects (RDWSD)"}</option>
                    <option value="Micro-Irrigation Sector">{isKn ? "ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ಮತ್ತು ಕೃಷಿ ನೀರಾವರಿ" : "Micro-Irrigation & Ag Irrigation"}</option>
                    <option value="Rural Roads Pipeline">{isKn ? "ಗ್ರಾಮೀಣ ರಸ್ತೆಗಳ ವಿಸ್ತರಣೆ (PMGSY)" : "Rural Roads Expansion (PMGSY)"}</option>
                    <option value="Solar Microgrids">{isKn ? "ನವೀಕರಿಸಬಹುದಾದ ಇಂಧನ / ಮೈಕ್ರೋಗ್ರಿಡ್ಗಳು" : "Renewable Power / Microgrids"}</option>
                    <option value="System Technical Bug">{isKn ? "ತಂತ್ರಾಂಶ ತಾಂತ್ರಿಕ ಬೆಂಬಲ (NIC/ICT)" : "Software Technical Support (NIC/ICT)"}</option>
                    <option value="Other Policy Matter">{isKn ? "ಇತರ ಸಾಮಾನ್ಯ ಗ್ರಾಮೀಣ ಕಲ್ಯಾಣ ನೀತಿ" : "Other General Rural Welfare Policy"}</option>
                  </select>
                </div>

                {/* Priority */}
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-700 uppercase block">
                    {isKn ? "ಕಾರ್ಯನಿರ್ವಾಹಕ ತುರ್ತು ಶ್ರೇಣಿ" : "Executive Urgency Rank"}
                  </label>
                  <div className="flex gap-4 pt-1.5">
                    {['Routine', 'High Priority', 'Urgent Action'].map((lvl) => (
                      <label key={lvl} className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-slate-650 select-none">
                        <input 
                          type="radio" 
                          name="urgency"
                          checked={urgency === lvl}
                          onChange={() => setUrgency(lvl)}
                          className="accent-[#a52a2a] w-3.5 h-3.5"
                        />
                        {isKn 
                          ? (lvl === 'Routine' ? 'ಸಾಮಾನ್ಯ' : lvl === 'High Priority' ? 'ಹೆಚ್ಚಿನ ಆದ್ಯತೆ' : 'ತುರ್ತು ಕ್ರಮ') 
                          : lvl}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Subject */}
              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-700 uppercase block">
                  {isKn ? "ಅಧಿಕೃತ ವಿಚಾರಣೆಯ ವಿಷಯ" : "Subject of Official Inquiry"} <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  required
                  placeholder={isKn ? "ಉದಾ: ಹೊಸ ಹೊರವಲಯದ ಗ್ರಾಮಗಳ ಆಧಾರರೇಖಾ ದತ್ತಾಂಶ ಸೇರ್ಪಡೆ" : "e.g., Inclusion of new outlying hamlets baseline data"}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#a52a2a] focus:bg-white transition-all font-medium text-slate-800"
                />
              </div>

              {/* Message Payload */}
              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-700 uppercase block">
                  {isKn ? "ವಿವರವಾದ ರವಾನೆ ಸಂದೇಶ / SROI ಸಮರ್ಥನೆ ವಿವರಗಳು" : "Detailed Dispatch Message / SROI Justification Payload"} <span className="text-red-500">*</span>
                </label>
                <textarea 
                  required
                  rows={4}
                  placeholder={isKn 
                    ? "ಸಂಪೂರ್ಣ ವಿಚಾರಣಾ ವಿವರಗಳನ್ನು ಇಲ್ಲಿ ನಮೂದಿಸಿ. ಗ್ರಾಮದ ಆಧಾರರೇಖಾ ಬದಲಾವಣೆ ಕೋರುತ್ತಿದ್ದರೆ, ದಯವಿಟ್ಟು ಕುಟುಂಬ ಸೂಚಕಗಳು ಅಥವಾ ಇತ್ತೀಚಿನ ಜನಗಣತಿ ಸಂಖ್ಯೆಗಳನ್ನು ಒದಗಿಸಿ..."
                    : "Specify the full inquiry details here. If requesting a village baseline change, please supply physical household indicators or recent census counts..."}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#a52a2a] focus:bg-white transition-all font-medium text-slate-800 font-mono"
                ></textarea>
              </div>

              {/* Button Submission */}
              <button 
                type="submit"
                disabled={submitting}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs py-3 rounded uppercase tracking-wider flex items-center justify-center gap-2 shadow hover:shadow-md active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 text-white animate-spin" />
                    {isKn ? "ಸಚಿವಾಲಯಕ್ಕೆ ರವಾನಿಸಲಾಗುತ್ತಿದೆ..." : "Transmitting to Secretarial Desk..."}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {isKn ? "ಸಚಿವ ಸಂಪುಟ ರವಾನೆ ಟಿಕೆಟ್ ಸಲ್ಲಿಸಿ" : "Submit Cabinet Dispatch Ticket"}
                  </>
                )}
              </button>

              <div className="p-3 bg-amber-50/65 border border-amber-200/50 rounded-lg text-[10px] text-amber-900 leading-normal flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p>
                  <strong>{isKn ? "SROI ಸಚಿವ ಸಂಪುಟ ಪರಿಶೀಲನಾ ಲಾಗ್‌ಗಳ ಸೂಚನೆ:" : "Notice on SROI Cabinet Appraisal logs:"}</strong> {isKn 
                    ? "ಸಲ್ಲಿಸಿದ ವಿಚಾರಣೆಗಳನ್ನು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನ ಸ್ಥಳೀಯ ಸಂಗ್ರಹಣೆಯಲ್ಲಿ (`localStorage`) ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ. ಇದು ಈ ಮೂಲಮಾದರಿಯಲ್ಲೇ ಇ-ಆಡಳಿತ ಪ್ರಕ್ರಿಯೆಗಳ ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷೆಗೆ ಅನುಮತಿಸುತ್ತದೆ!" 
                    : "Submitted inquiries are stored within your browser's persistent sandbox (`localStorage`). This enables simulated testing of e-governance clearance pipelines directly inside this prototype module!"}
                </p>
              </div>

            </form>
          </div>

          {/* Interactive FAQs accordion */}
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden p-5 md:p-6 border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-extrabold text-[#1a3a5a] text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <LifeBuoy className="w-4 h-4 text-blue-600" />
                  {isKn ? "SROI ಮಾದರಿ ಸಂವಾದಾತ್ಮಕ ಪ್ರಶ್ನೋತ್ತರ ಸಹಾಯವಾಣಿ" : "SROI Modeling Interactive FAQs Helpdesk"}
                </h4>
                <p className="text-[10px] text-gray-500 font-medium">
                  {isKn ? "ಅಲ್ಗಾರಿದಮ್‌ಗಳು ಮತ್ತು ದತ್ತಾಂಶ ನವೀಕರಣಗಳ ಕುರಿತು ತ್ವರಿತ ಉಲ್ಲೇಖ." : "Quick reference regarding algorithms and data updates."}
                </p>
              </div>
              
              {/* Category selector */}
              <select 
                value={faqCategory}
                onChange={(e) => setFaqCategory(e.target.value)}
                className="bg-slate-50 border border-slate-250 rounded text-[10px] font-bold px-2 py-1 focus:outline-none"
              >
                {faqCategories.map(cat => (
                  <option key={cat} value={cat}>
                    {isKn 
                      ? (cat === 'All' ? 'ಎಲ್ಲಾ' : cat === 'SROI Model Rules' ? 'SROI ಮಾದರಿ ನಿಯಮಗಳು' : cat === 'Data Integrity' ? 'ದತ್ತಾಂಶ ಸಮಗ್ರತೆ' : cat === 'Cabinet Proposals' ? 'ಸಚಿವ ಸಂಪುಟ ಪ್ರಸ್ತಾವನೆಗಳು' : 'ತಂತ್ರಾಂಶ ಪ್ರವೇಶ') 
                      : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Interactive Search inside FAQ */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" 
                placeholder={isKn ? "ಸಹಾಯ ವಿಷಯಗಳನ್ನು ಹುಡುಕಿ..." : "Search help topics..."}
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                className="w-full bg-slate-100/55 border border-slate-200 rounded pl-8 pr-3 py-1.5 text-[11px] focus:outline-none focus:bg-white transition-all font-medium text-slate-700"
              />
            </div>

            {/* Dynamic FAQs Accordion Cards */}
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {filteredFAQs.length === 0 ? (
                <p className="text-center text-slate-450 italic text-[11px] py-4">
                  {isKn ? "ಯಾವುದೇ ಲೇಖನಗಳು ಕಂಡುಬಂದಿಲ್ಲ." : "No matching articles found."}
                </p>
              ) : (
                filteredFAQs.map((faq, idx) => {
                  const isExpanded = expandedFaqIdx === idx;
                  return (
                    <div key={idx} className="border border-slate-100 rounded-lg overflow-hidden bg-slate-50/40">
                      <button
                        type="button"
                        onClick={() => setExpandedFaqIdx(isExpanded ? null : idx)}
                        className="w-full text-left p-3 flex justify-between items-center gap-4 hover:bg-slate-50 transition-colors"
                      >
                        <span className="text-[11px] font-extrabold text-slate-800 leading-snug flex items-start gap-1.5">
                          <span className="text-[#a52a2a] text-[9px] bg-red-100 font-black px-1 rounded uppercase tracking-wider sm:inline-block hidden">
                            {isKn ? "ಪ್ರಶ್ನೆ" : "FAQ"}
                          </span>
                          {faq.q}
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-650 shrink-0" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                      </button>
                      
                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1 border-t border-slate-100 bg-white text-[11px] leading-relaxed text-slate-650 animate-in fade-in duration-200 font-medium">
                          <p className="mb-2">{faq.a}</p>
                          <span className="text-[9px] text-[#1a3a5a] bg-blue-50 font-black tracking-wide uppercase px-2 py-0.5 rounded border border-blue-100">
                            {isKn ? "ವಿಷಯ: " : "Topic: "} {faq.category}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Dispatch Timeline Logs & Contact Directories (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Section: Live Dispatch Registry Sandbox logs */}
          <div className="bg-white border rounded-xl shadow-sm p-4 md:p-5 border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-1.5">
                <Inbox className="w-4 h-4 text-emerald-700 stroke-[2.5]" />
                <h4 className="font-extrabold text-[#1a3a5a] text-xs uppercase tracking-wider">
                  {isKn ? "ಸಚಿವ ಸಂಪುಟ ರವಾನೆ ಲಾಗ್‌ಗಳು" : "Cabinet Dispatch Logs"} ({dispatches.length})
                </h4>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-[8px] font-black uppercase px-2 py-0.5 rounded border border-emerald-200">
                {isKn ? "ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್ ಪೋರ್ಟಲ್" : "Sandbox Portal"}
              </span>
            </div>

            {dispatches.length === 0 ? (
              <div className="text-center py-8 text-slate-400 space-y-1.5">
                <Inbox className="w-6 h-6 mx-auto text-slate-300 stroke-[1.5]" />
                <p className="text-[11px] font-bold">{isKn ? "ಯಾವುದೇ ಸಕ್ರಿಯ ರವಾನೆಗಳಿಲ್ಲ." : "No active dispatches stored."}</p>
                <p className="text-[9px] text-slate-400 max-w-[220px] mx-auto leading-snug">
                  {isKn ? "ಮೌಲ್ಯಮಾಪನಗಳನ್ನು ನೇರವಾಗಿ ವೀಕ್ಷಿಸಲು ನಮೂನೆ RDPR-24B ನಲ್ಲಿ ನಿಮ್ಮ ಮೊದಲ ವಿನಂತಿಯನ್ನು ಸಲ್ಲಿಸಿ!" : "File your first official request in GOK Form RDPR-24B to see evaluations live!"}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {dispatches.map((disp) => {
                  const isSelected = selectedTicket?.id === disp.id;
                  return (
                    <div 
                      key={disp.id}
                      onClick={() => setSelectedTicket(disp)}
                      className={`border p-3 rounded-lg cursor-pointer transition-all relative ${
                        isSelected 
                        ? 'bg-blue-50/45 border-blue-400 font-medium' 
                        : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1.5 mb-1.5">
                        <span className="font-black text-slate-800 text-[10.5px] leading-tight hover:text-[#a52a2a] block">
                          Ref: {disp.id}
                        </span>
                        
                        <span className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded border leading-none shrink-0 ${
                          disp.status === 'PENDING' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                          disp.status === 'FORWARDED TO CABINET' ? 'bg-indigo-100 text-indigo-800 border-indigo-200' :
                          'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}>
                          {isKn 
                            ? (disp.status === 'PENDING' ? 'ಬಾಕಿ ಉಳಿದಿದೆ' : disp.status === 'FORWARDED TO CABINET' ? 'ಸಚಿವ ಸಂಪುಟಕ್ಕೆ ರವಾನಿಸಲಾಗಿದೆ' : 'ಪರಿಹರಿಸಲಾಗಿದೆ') 
                            : (disp.status || '').replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="text-slate-500 text-[9.5px] truncate font-bold mb-1">{disp.subject}</div>

                      <div className="flex justify-between items-center text-[9px] text-slate-400 pt-1.5 border-t border-slate-100/70">
                        <span>{disp.name} ({disp.district})</span>
                        <div className="flex items-center gap-1.5">
                          <span>{new Date(disp.date).toLocaleDateString('en-IN', {month: 'short', day: 'numeric'})}</span>
                          <button 
                            onClick={(e) => handleDeleteTicket(disp.id, e)}
                            className="text-slate-405 hover:text-red-700 p-0.5 rounded hover:bg-red-50 transition-colors"
                            title={isKn ? "ದಾಖಲೆಯನ್ನು ಹಿಂಪಡೆಯಿರಿ" : "Withdraw Dispatch Log"}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Active Selected Detailed Log Display */}
            {selectedTicket && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5 text-[11px] text-slate-700 animate-in fade-in slide-in-from-top-1 duration-200 leading-relaxed font-semibold">
                <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                  <span className="font-black text-slate-800 uppercase tracking-wider text-[10px] flex items-center gap-1.5 text-blue-800">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                    {isKn ? "ಮೌಲ್ಯಮಾಪನ ಟ್ರ್ಯಾಕಿಂಗ್ ಕೇಂದ್ರ" : "Tracking Evaluation Center"}
                  </span>
                  <button 
                    onClick={() => setSelectedTicket(null)}
                    className="text-slate-400 hover:text-slate-800 font-extrabold text-[12px] h-4 w-4 bg-slate-200/50 rounded-full flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-[9.5px] text-slate-500 font-bold border-b border-slate-200/65 pb-2">
                  <div>
                    <span className="block text-[8px] uppercase font-black text-slate-400">{isKn ? "ಉಲ್ಲೇಖ ಐಡಿ ಟ್ರ್ಯಾಕಿಂಗ್" : "Ref ID Tracking"}</span>
                    <span className="text-slate-800 font-mono text-[10px]">{selectedTicket.id}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase font-black text-slate-400">{isKn ? "ಸಲ್ಲಿಸಿದ ಅಧಿಕಾರಿ" : "Submitting Officer"}</span>
                    <span className="text-slate-800">{selectedTicket.name} ({selectedTicket.designation.split('(')[0]})</span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase font-black text-slate-400">{isKn ? "ಆಡಳಿತ ಜಿಲ್ಲೆ" : "Governance District"}</span>
                    <span className="text-slate-800">{selectedTicket.district}, GP: {selectedTicket.panchayat}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase font-black text-slate-400">{isKn ? "SROI ಆದ್ಯತೆಯ ವಲಯ" : "SROI Priority Sector"}</span>
                    <span className="text-slate-700 block bg-slate-200 px-1 py-0.2 rounded w-fit text-[8px] mt-0.5">{selectedTicket.sectorOfInquiry}</span>
                  </div>
                </div>

                <div>
                  <span className="block text-[8.5px] uppercase font-black text-slate-400 mb-0.5">{isKn ? "ವಿಷಯ ಕಾರ್ಯಸೂಚಿ ಪ್ರಸ್ತಾವನೆ" : "Subject Agenda Proposal"}</span>
                  <span className="text-slate-800 font-extrabold text-[10.5px] block leading-snug">{selectedTicket.subject}</span>
                </div>

                <div>
                  <span className="block text-[8.5px] uppercase font-black text-slate-400 mb-0.5">{isKn ? "ರವಾನೆ ಮೌಲ್ಯಮಾಪನ ವಿವರ" : "Dispatch Appraisal Body"}</span>
                  <p className="bg-white border rounded p-2.5 font-mono text-[10px] text-slate-600 leading-normal max-h-[140px] overflow-y-auto whitespace-pre-wrap select-text">
                    {selectedTicket.message}
                  </p>
                </div>

                <div className="border-t border-slate-200/50 pt-2 flex justify-between items-center bg-[#1a3a5a]/5 p-2 rounded-lg border">
                  <div>
                    <span className="block text-[8px] uppercase text-[#1a3a5a] font-extrabold font-black">{isKn ? "ಪ್ರಸ್ತುತ ಪ್ರಗತಿ ಹಂತ" : "Dispatch Live Progress Stage"}</span>
                    <span className="text-[10px] font-black text-amber-900 mt-0.5 block flex items-center gap-1 font-mono uppercase">
                      <Loader2 className="w-3.5 h-3.5 text-amber-700 animate-spin" />
                      {selectedTicket.status === 'PENDING' 
                        ? (isKn ? 'ಸಚಿವಾಲಯದ ನೋಂದಣಿ ಹಂಚಿಕೆಗಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ' : 'Awaiting Secretariat Registry Assignment')
                        : selectedTicket.status === 'FORWARDED TO CABINET' 
                        ? (isKn ? 'ಸಚಿವ ಸಂಪುಟ SROI ನೀತಿ ಅನುಮೋದನಾ ಪ್ರಕ್ರಿಯೆ' : 'Cabinet SROI Policy Clearance Process')
                        : (isKn ? 'ಅನುಮೋದಿಸಲಾಗಿದೆ ಮತ್ತು ಸಿಂಕ್ರೊನೈಸ್ ಮಾಡಲಾಗಿದೆ' : 'Approved and Synchronized')}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section: Official Headquarters contact matrix */}
          <div className="bg-white border rounded-xl shadow-sm p-4 md:p-5 border-slate-200 space-y-4">
            <h4 className="font-extrabold text-[#1a3a5a] text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
              <Building2 className="w-4 h-4 text-red-700" />
              {isKn ? "SROI ಸಲಹಾ ಮಂಡಳಿ ಡೈರೆಕ್ಟರಿ" : "SROI Advisory Board Directory"}
            </h4>

            <div className="space-y-4">
              {OFFICIAL_DIRECTORY.map((off, id) => (
                <div key={id} className="border-b border-dashed border-slate-100 pb-3 last:border-0 last:pb-0 text-xs">
                  <span className="block font-bold text-[#a52a2a] text-[10px] uppercase leading-none tracking-wide">{off.role}</span>
                  <strong className="block text-slate-800 font-extrabold text-xs mt-1">{off.name}</strong>
                  <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{off.office}</span>
                  
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 text-[10px] font-bold text-slate-650">
                    <button 
                      onClick={() => handleCopy(off.email, `email-${id}`)}
                      className="flex items-center gap-1 text-blue-800 hover:text-blue-900 transition-colors"
                    >
                      {copiedText === `email-${id}` ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700">{isKn ? "ಇಮೇಲ್ ನಕಲಿಸಲಾಗಿದೆ!" : "Copied Email!"}</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span className="underline">{off.email}</span>
                        </>
                      )}
                    </button>

                    <button 
                      onClick={() => handleCopy(off.phone, `phone-${id}`)}
                      className="flex items-center gap-1 text-slate-700 hover:text-slate-900 transition-colors"
                    >
                      {copiedText === `phone-${id}` ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700 font-bold">{isKn ? "ದೂರವಾಣಿ ನಕಲಿಸಲಾಗಿದೆ!" : "Copied Phone!"}</span>
                        </>
                      ) : (
                        <>
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{off.phone}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Regional Office Location Directory */}
          <div className="bg-white border rounded-xl shadow-sm p-4 md:p-5 border-slate-200 space-y-4">
            <h4 className="font-extrabold text-[#1a3a5a] text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
              <MapPin className="w-4 h-4 text-[#1a3a5a]" />
              {isKn ? "ಪ್ರಾದೇಶಿಕ ಕಚೇರಿಗಳ ಸಚಿವಾಲಯ ಸ್ಥಳಗಳು" : "Regional Offices Secretariat Map Coordinates"}
            </h4>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              {REGIONAL_HEADQUARTERS.map((hq, idx) => (
                <div key={idx} className="border border-slate-100 rounded-lg p-3 bg-slate-50/40 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-extrabold text-slate-800 block text-[11px] leading-tight">{hq.name}</span>
                    <span className="bg-slate-200 text-slate-700 text-[8px] font-black uppercase px-2 py-0.5 rounded font-mono shrink-0">
                      {hq.division.split(' ')[0]} {isKn ? "ವಿಭಾಗ" : "Division"}
                    </span>
                  </div>
                  
                  <p className="text-[10px] text-gray-500 font-semibold mb-1">{hq.address}</p>
                  
                  <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-450 border-t border-slate-100 pt-1.5 mt-1.5">
                    <div>
                      <span className="block uppercase font-black text-[7.5px]">{isKn ? "ಸಂಪರ್ಕ ಬೆಂಬಲ ಡೆಸ್ಕ್" : "Contact Support Desk"}</span>
                      <span className="text-slate-650 font-extrabold">{hq.contactPerson}</span>
                    </div>
                    <div>
                      <span className="block uppercase font-black text-[7.5px]">{isKn ? "ಹಾಟ್‌ಲೈನ್ ದೂರವಾಣಿ" : "Hotline Telephone"}</span>
                      <span className="text-slate-650 font-black">{hq.phone}</span>
                    </div>
                  </div>

                  <div className="text-[9px] text-slate-450 mt-1.5 flex items-center gap-1 border-t border-slate-100 pt-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span><strong>{isKn ? "ಕಾರ್ಯನಿರ್ವಹಣಾ ಸಮಯ:" : "Operating hours:"}</strong> {hq.hours}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
