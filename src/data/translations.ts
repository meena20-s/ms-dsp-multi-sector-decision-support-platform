/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'en' | 'kn';

export interface Translations {
  // Common & Navigation
  govOfKarnataka: string;
  rdprDept: string;
  addressLine: string;
  officialPortal: string;
  officialPortalTag: string;
  aiDrivenAnalysis: string;
  skipToMain: string;
  screenReader: string;
  helpline: string;
  portalActive: string;
  lastUpdated: string;
  msDspTitle: string;
  msDspSubtitle: string;
  versionAcademic: string;
  
  // Navigation Tabs
  navHome: string;
  navSimulation: string;
  navVillageDatabase: string;
  navGpdfReports: string;
  navMethodology: string;
  navAboutMsDsp: string;
  navContact: string;
  
  // Breadcrumb
  breadcrumbHome: string;
  breadcrumbModule: string;
  breadcrumbImpact: string;

  // Home Page
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  startSimBtn: string;
  viewGuidelinesBtn: string;
  totalVillages: string;
  totalVillagesSub: string;
  sroiBaseline: string;
  sroiBaselineSub: string;
  electrification: string;
  electrificationSub: string;
  waterCoverage: string;
  waterCoverageSub: string;
  simulationFocusTitle: string;
  sectorRoadsTitle: string;
  sectorRoadsDesc: string;
  sectorWaterTitle: string;
  sectorWaterDesc: string;
  sectorEnergyTitle: string;
  sectorEnergyDesc: string;
  analyzeSectorBtn: string;
  trendingNewsTitle: string;
  news1Title: string;
  news1Summary: string;
  news2Title: string;
  news2Summary: string;
  news3Title: string;
  news3Summary: string;
  readFullArticle: string;

  // Simulation Form
  simStep1Title: string;
  voiceAssistantTag: string;
  financialYearLabel: string;
  villageLabel: string;
  selectVillagePlaceholder: string;
  sectorLabel: string;
  sectorPlaceholder: string;
  budgetLabel: string;
  districtAutoFill: string;
  voiceListening: string;
  voiceListeningDesc: string;
  voiceProcessing: string;
  voiceDoneBtn: string;
  voiceSuccessTitle: string;
  voiceReplayBtn: string;
  runSimulationBtn: string;
  resetBtn: string;
  simulatingMsg: string;
  simulatingSubtitle: string;
  decisionSupportBannerTitle: string;
  decisionSupportBannerDesc: string;
  
  // Sectors
  sectorRoads: string;
  sectorWater: string;
  sectorAgri: string;
  sectorSolar: string;
  sectorColdStorage: string;
  sectorHealth: string;
  sectorEducation: string;
  sectorVocational: string;

  // Results Dashboard
  resultsTitle: string;
  resultsSubtitle: string;
  sroiRatio: string;
  sroiRatioLabel: string;
  sroiRatioSubtitle: string;
  totalInvestment: string;
  totalSocialValue: string;
  netSocialReturn: string;
  confidenceScore: string;
  baselineVsSimTitle: string;
  sectorComparisonTitle: string;
  aiPolicyInsightsTitle: string;
  executiveSummaryTitle: string;
  downloadPdfBtn: string;
  downloadCsvBtn: string;
  printReportBtn: string;
  returnToFormBtn: string;
  keyIndicators: string;
  fiveYearProjection: string;
  priorityLevel: string;
  highPriority: string;
  mediumPriority: string;

  // Results Dashboard Specific
  resultsReportHeader: string;
  resultsReportTitle: string;
  resultsReportSubtitle: string;
  resultsReportCode: string;
  resultsDateSimulated: string;
  resultsSection1: string;
  resultsVillageName: string;
  resultsDistrict: string;
  resultsGramPanchayat: string;
  resultsPrimaryGap: string;
  resultsInterventionSector: string;
  resultsProposedFunding: string;
  resultsSection2: string;
  resultsBudgetRequested: string;
  resultsBudgetDesc: string;
  resultsSroiDesc: string;
  resultsBeneficiaryPop: string;
  resultsBeneficiaryDesc: string;
  resultsEfficiencyTier: string;
  resultsEfficiencyDesc: string;
  tierOutstanding: string;
  tierHighlyFavorable: string;
  tierSufficient: string;
  tierPartiallySufficient: string;
  tierInsufficient: string;
  tierOverAllocated: string;
  resultsSufficiencyPanelTitle: string;
  resultsRequiredBudget: string;
  resultsMinViableBudget: string;
  resultsGapCoverage: string;
  resultsBudgetShortfall: string;
  resultsBudgetSurplus: string;
  resultsPvBenefitsLabel: string;
  resultsSection3: string;
  resultsIndicatorHeader: string;
  resultsBeforeHeader: string;
  resultsAfterHeader: string;
  resultsStatusHeader: string;
  resultsStatusImproved: string;
  resultsStatusNoImpact: string;
  resultsPolicyContext: string;
  resultsSection4: string;
  resultsSection5: string;
  resultsComparativeAlloc: string;
  resultsCurrentChoice: string;
  resultsOtherAlternatives: string;
  resultsMaxSroiSector: string;
  resultsSection6: string;
  resultsPriorityAssessment: string;
  resultsApprovedMandate: string;
  resultsExportCenter: string;
  resultsExportDesc: string;
  resultsOptionA: string;
  resultsOptionADesc: string;
  resultsOptionABtn: string;
  resultsOptionB: string;
  resultsOptionBDesc: string;
  resultsOptionBBtn: string;
  resultsOptionC: string;
  resultsOptionCDesc: string;
  resultsOptionCBtn: string;
  resultsSecurePortal: string;

  // Village Database
  villageDbTitle: string;
  searchPlaceholder: string;
  showingRecords: string;
  thVillage: string;
  thDistrict: string;
  thPopulation: string;
  thWaterDeficit: string;
  thUnelectrified: string;
  thPrimaryGap: string;
  villageDbFooter: string;

  // Methodology
  methodologyTitle: string;
  methodologySubtitle: string;
  sroiFormulaTitle: string;
  sroiFormulaEq: string;
  sroiFormulaDesc: string;
  sroiFormulaDetailed: string;
  sectoralLogicTitle: string;
  roadsTag: string;
  roadsLogic: string;
  waterTag: string;
  waterLogic: string;
  agriTag: string;
  agriLogic: string;
  dataSourcesTitle: string;
  thDataLayer: string;
  thPrimarySource: string;
  thUpdateCycle: string;
  dlVillageInfra: string;
  srcMissionAntyodaya: string;
  cycleAnnual: string;
  dlRoadStats: string;
  srcPmgsy: string;
  cycleRealtime: string;
  dlSocioEconomic: string;
  srcNfhs: string;
  cycle5Years: string;

  // About MS-DSP
  aboutTitle: string;
  aboutDesc: string;
  predictivePlanningTitle: string;
  predictivePlanningDesc: string;
  dataIntegrationTitle: string;
  dataIntegrationDesc: string;
  evidencePolicyTitle: string;
  evidencePolicyDesc: string;
  academicNote: string;

  // Under Development
  underDevTitle: string;
  underDevDesc: string;
  underDevBtn: string;

  // GPDP Reports Module
  gpdpTitle: string;
  gpdpSubtitle: string;
  gpdpViewSingle: string;
  gpdpViewAll: string;
  gpdpSelectVillage: string;
  gpdpPlanModeLabel: string;
  gpdpModeOptimal: string;
  gpdpModeSaved: string;
  gpdpLoadOptimalBtn: string;
  gpdpSyncSavedBtn: string;
  gpdpDownloadPdfBtn: string;
  gpdpExportCsvBtn: string;
  gpdpPrintBtn: string;
  gpdpTotalProposed: string;
  gpdpTotalNeed: string;
  gpdpPortfolioSroi: string;
  gpdpTotalPv: string;
  gpdpOverallSufficiency: string;
  gpdpSectorTableTitle: string;
  gpdpChartTitle: string;
  gpdpPrimarySectorTag: string;
  gpdpSavedSourceNote: string;
  gpdpBaselineSourceNote: string;
  gpdpThSector: string;
  gpdpThNeed: string;
  gpdpThMinViable: string;
  gpdpThProposed: string;
  gpdpThCoverage: string;
  gpdpThSroi: string;
  gpdpThPv: string;
  gpdpThStatus: string;
  gpdpAllVillagesTitle: string;
  gpdpOpenPlanBtn: string;
  gpdpAdvisoryTitle: string;
  gpdpNotSimulated: string;
  gpdpActiveRunTag: string;
  gpdpSavedRunTag: string;
  gpdpNoSimBanner: string;
  gpdpRunSimLink: string;
  gpdpSimulatedCountHeader: string;

  // Cross-Sector Double-Benefit Detection / Bundle SROI
  navBundle: string;
  bundleTitle: string;
  bundleSubtitle: string;
  bundleWarningBanner: string;
  bundleNoOverlapBanner: string;
  bundleRunBtn: string;
  bundleModeLabel: string;
  bundleModeA: string;
  bundleModeB: string;
  bundleHorizonLabel: string;
  bundleDiscountLabel: string;
  bundleNaiveSroi: string;
  bundleAdjustedSroi: string;
  bundleInflationPct: string;
  bundleRemovedPv: string;
  bundleChartCompareTitle: string;
  bundleChartPoolTitle: string;
  bundleChartStreamTitle: string;
  bundleOverlapTableTitle: string;
  bundleThVariable: string;
  bundleThSectors: string;
  bundleThClaimed: string;
  bundleThAllowed: string;
  bundleThRemoved: string;
  bundleExportPdfBtn: string;
  bundleWorkedExampleBtn: string;
  bundleHistoryTitle: string;

  // Contact
  contactTitle: string;
  contactSubtitle: string;
  contactDirectoryTab: string;
  contactGrievanceTab: string;
  contactFaqTab: string;

  // Footer
  footerGovTitle: string;
  footerGovDesc: string;
  privacyPolicy: string;
  usageStats: string;
  termsOfService: string;
  authenticatedVia: string;
  kswanNetwork: string;
  footerNote: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    govOfKarnataka: "Government of Karnataka",
    rdprDept: "Rural Development & Panchayat Raj Department",
    addressLine: "ಗ್ರಾಮೀಣ ಅಭಿವೃದ್ಧಿ ಮತ್ತು ಪಂಚಾಯತ್ ರಾಜ್ ಇಲಾಖೆ | Government of Karnataka, Vidhana Soudha, Bengaluru - 560 001",
    officialPortal: "Government of Karnataka Official Portal",
    officialPortalTag: "Government of Karnataka — E-Governance Decision Engine",
    aiDrivenAnalysis: "AI Driven Analysis",
    skipToMain: "Skip to Main Content",
    screenReader: "Screen Reader",
    helpline: "Helpline: 1800-425-0100",
    portalActive: "● Portal Active",
    lastUpdated: "Last Updated: 15-May-2026",
    msDspTitle: "Multi-Sector Decision Support Platform (MS-DSP)",
    msDspSubtitle: "SROI-Based Rural Infrastructure Investment Simulation — Pilot: Karnataka State",
    versionAcademic: "Version 1.0.0 | Academic Prototype",

    navHome: "Home",
    navSimulation: "Simulation",
    navVillageDatabase: "Village Database",
    navGpdfReports: "GPDP Reports",
    navMethodology: "Methodology",
    navAboutMsDsp: "About MS-DSP",
    navContact: "Contact",

    breadcrumbHome: "Home",
    breadcrumbModule: "MS-DSP",
    breadcrumbImpact: "SROI Simulation & Impact Analysis",

    heroBadge: "Official MS-DSP Decision Support Portal",
    heroTitle: "Evidence-Based Rural Planning for",
    heroHighlight: "Karnataka Villages",
    heroSubtitle: "Simulate multi-sector infrastructure investments, forecast economic multipliers, and evaluate Social Return on Investment (SROI) across Karnataka's Gram Panchayats with AI and statistical rigor.",
    startSimBtn: "Start SROI Simulation",
    viewGuidelinesBtn: "View Policy Guidelines",
    totalVillages: "Total Villages Tracked",
    totalVillagesSub: "Mission Antyodaya Baseline Sync",
    sroiBaseline: "State Average SROI Ratio",
    sroiBaselineSub: "Multiplied return per ₹1 spent",
    electrification: "Rural Electrification",
    electrificationSub: "Karnataka Grid Integration",
    waterCoverage: "Drinking Water Security",
    waterCoverageSub: "Jal Jeevan Mission Progress",
    simulationFocusTitle: "Priority Infrastructure Simulation Sectors",
    sectorRoadsTitle: "Rural Roads & All-Weather Connectivity",
    sectorRoadsDesc: "Simulate PMGSY paved connectivity to unreached habitations. Models access to mandis, school attendance, and emergency medical transit times.",
    sectorWaterTitle: "Piped Drinking Water & Purification",
    sectorWaterDesc: "Quantify disease reduction, school attendance gains, and female labor liberation from potable tap connections in water-stressed taluks.",
    sectorEnergyTitle: "Solar Microgrids & Clean Energy",
    sectorEnergyDesc: "Forecast commercial productivity improvements, uninterrupted agri-pumping, and carbon offsets for off-grid rural communities.",
    analyzeSectorBtn: "Analyze Sector Impact →",
    trendingNewsTitle: "Latest Rural Policy Directives & Announcements",
    news1Title: "Cabinet Approves ₹1,200 Cr SROI-Guided Rural Infrastructure Fund",
    news1Summary: "The Department of Rural Development & Panchayat Raj has officially adopted ex-ante SROI thresholds for prioritizing Gram Panchayat capital projects.",
    news2Title: "Mission Antyodaya 2026 Baseline Sync Completed Across 31 Districts",
    news2Summary: "Over 29,000 village baseline demographic, connectivity, and drinking water records are now available in the MS-DSP simulation engine.",
    news3Title: "Voice-Assisted SROI Simulation Enabled in Kannada and Hindi",
    news3Summary: "Panchayat Development Officers (PDOs) can now simulate village infrastructure proposals using natural speech in regional languages.",
    readFullArticle: "Read Official Gazette Notification →",

    simStep1Title: "Step 1: Input Simulation Parameters",
    voiceAssistantTag: "AI Voice-Assisted Input",
    financialYearLabel: "Financial Year",
    villageLabel: "Select Gram Panchayat / Target Village",
    selectVillagePlaceholder: "-- Select Village from Mission Antyodaya Directory --",
    sectorLabel: "Primary Intervention Sector",
    sectorPlaceholder: "-- Select or Type Sector --",
    budgetLabel: "Investment Budget (in ₹ Lakhs)",
    districtAutoFill: "District (Auto-filled)",
    voiceListening: "Listening to your voice...",
    voiceListeningDesc: "Speak parameters in Kannada, Hindi, or English (e.g. \"Village Hosur, Sector Rural Roads, Budget 45 Lakhs, Year 2026-2027\")",
    voiceProcessing: "Gemini is extracting village and simulation parameters from your voice recording...",
    voiceDoneBtn: "Done Speaking",
    voiceSuccessTitle: "Voice parameters filled:",
    voiceReplayBtn: "Replay Voice",
    runSimulationBtn: "Run SROI Simulation",
    resetBtn: "Reset",
    simulatingMsg: "Running SROI Rule-Engine Algorithms...",
    simulatingSubtitle: "Fetching baseline vectors from Mission Antyodaya...",
    decisionSupportBannerTitle: "Infrastructure Decision Support Engine",
    decisionSupportBannerDesc: "Select a village and set a proposed budget to simulate the socio-economic impacts. The engine uses a cross-sectoral SROI model to project trade, health, and income mobility outcomes.",

    sectorRoads: "Rural Roads & Connectivity",
    sectorWater: "Drinking Water & Sanitation",
    sectorAgri: "Micro-Irrigation & Agriculture",
    sectorSolar: "Solar Microgrids & Clean Energy",
    sectorColdStorage: "Cold Storage & Agro Logistics",
    sectorHealth: "Health Centers & Telemedicine",
    sectorEducation: "Primary Schools & Digital Labs",
    sectorVocational: "Vocational Training & Skill Hubs",

    resultsTitle: "SROI Simulation & Analytical Results",
    resultsSubtitle: "Ex-ante impact projection and multi-sectoral benefit appraisal",
    sroiRatio: "SROI Ratio",
    sroiRatioLabel: "Social Return on Investment (SROI)",
    sroiRatioSubtitle: "Estimated societal return generated per ₹1.00 invested over 5 years",
    totalInvestment: "Total Capital Budget",
    totalSocialValue: "Present Social Value (PV)",
    netSocialReturn: "Net Societal Gain",
    confidenceScore: "Model Confidence Score",
    baselineVsSimTitle: "Baseline vs Projected Indicators (5-Year Impact)",
    sectorComparisonTitle: "Sectoral SROI Efficiency Comparison",
    aiPolicyInsightsTitle: "AI-Generated Policy Recommendations",
    executiveSummaryTitle: "Executive Summary & Policy Takeaways",
    downloadPdfBtn: "Download PDF Report",
    downloadCsvBtn: "Export CSV Data",
    printReportBtn: "Print Dossier",
    returnToFormBtn: "Adjust Parameters",
    keyIndicators: "Key Impact Indicators",
    fiveYearProjection: "5-Year Net Benefit Horizon",
    priorityLevel: "Priority Level",
    highPriority: "High Priority",
    mediumPriority: "Moderate Priority",

    resultsReportHeader: "Government of Karnataka — Decision Support",
    resultsReportTitle: "Impact Simulation & SROI Executive Report",
    resultsReportSubtitle: "Socio-Economic ex-ante valuation model programmed under the MS-DSP pilot guidelines",
    resultsReportCode: "Report Code",
    resultsDateSimulated: "Date Simulated",
    resultsSection1: "I. Interactive Simulation Profile & Demographics",
    resultsVillageName: "Village Name",
    resultsDistrict: "District",
    resultsGramPanchayat: "Gram Panchayat",
    resultsPrimaryGap: "Primary Well-being Gap",
    resultsInterventionSector: "Intervention Sector",
    resultsProposedFunding: "Proposed Funding",
    resultsSection2: "II. Social Return Impact Summary & Performance",
    resultsBudgetRequested: "Budget Requested",
    resultsBudgetDesc: "Proposed capital expenditure allocation",
    resultsSroiDesc: "Net social value generated per ₹1 spent",
    resultsBeneficiaryPop: "Beneficiary Population",
    resultsBeneficiaryDesc: "Estimated high-impact reach index",
    resultsEfficiencyTier: "Budget Sufficiency",
    resultsEfficiencyDesc: "Assessed against village gap & viable scale",
    tierOutstanding: "Outstanding",
    tierHighlyFavorable: "Highly Favorable",
    tierSufficient: "Sufficient",
    tierPartiallySufficient: "Partially Sufficient",
    tierInsufficient: "Insufficient",
    tierOverAllocated: "Over-Allocated",
    resultsSufficiencyPanelTitle: "Budget Sufficiency & Gap Assessment",
    resultsRequiredBudget: "Estimated Full-Need Budget",
    resultsMinViableBudget: "Minimum Viable Floor",
    resultsGapCoverage: "Village Deficit Coverage",
    resultsBudgetShortfall: "Funding Shortfall",
    resultsBudgetSurplus: "Excess Over Need",
    resultsPvBenefitsLabel: "5-Yr Present Social Value (PV)",
    resultsSection3: "III. Before vs After Impact Metrics",
    resultsIndicatorHeader: "Impact Indicator / Parameter",
    resultsBeforeHeader: "Before (Baseline)",
    resultsAfterHeader: "After (Simulated)",
    resultsStatusHeader: "Status",
    resultsStatusImproved: "Improved",
    resultsStatusNoImpact: "No Viable Impact",
    resultsPolicyContext: "Policy Context Reflection",
    resultsSection4: "IV. Before vs After Graph & Visualizer",
    resultsSection5: "V. Multi-Sector SROI Comparison Panel",
    resultsComparativeAlloc: "Comparative Allocation Strategy",
    resultsCurrentChoice: "Current Active Choice",
    resultsOtherAlternatives: "Other Sector Alternatives",
    resultsMaxSroiSector: "Max SROI Sector for this GP",
    resultsSection6: "VI. Official Action Recommendation Card",
    resultsPriorityAssessment: "Priority Assessment",
    resultsApprovedMandate: "Approved under Karnataka Cabinet SROI Mandate",
    resultsExportCenter: "Executive Document Export Center (MS-DSP)",
    resultsExportDesc: "Formulated under Department of Rural Development to bypass browser and sandboxed iframe blocks.",
    resultsOptionA: "Option A: Full Screen Capture",
    resultsOptionADesc: "Converts the active report widget, including visual interactive charts and layout lines, into high-definition PDF canvas sheets.",
    resultsOptionABtn: "Capture Standard PDF",
    resultsOptionB: "Option B: Instant Vector PDF",
    resultsOptionBDesc: "Generates a clean text PDF document instantly through pure code. Extremely reliable, search-friendly, with zero dependency on canvas captures.",
    resultsOptionBBtn: "Download Vector PDF",
    resultsOptionC: "Option C: Native Print Override",
    resultsOptionCDesc: "Bypasses all iframe restrictions. Automatically formats the SROI report page on pristine white paper for immediate print or 'Save as PDF'.",
    resultsOptionCBtn: "Print / Save System PDF",
    resultsSecurePortal: "Note on IFrame downloads: The AI Studio environment runs apps in a sandboxed frame which sometimes strips file downloads. If the Capture Standard PDF does nothing, use Option B (Instant Vector PDF) or click Option C (Print / Save PDF) and select the Save as PDF target in your browser panel to download instantly!",

    villageDbTitle: "Village Baseline Infrastructure Inventory",
    searchPlaceholder: "Search village/panchayat/district/sector...",
    showingRecords: "Showing {count} of {total} Active GP Records",
    thVillage: "Village (ID)",
    thDistrict: "District",
    thPopulation: "Population",
    thWaterDeficit: "Water Deficit (L)",
    thUnelectrified: "Unelectrified HH",
    thPrimaryGap: "Primary Gap",
    villageDbFooter: "* Baseline data synchronized from Mission Antyodaya and MS-DSP department databases. Records are updated quarterly based on field physical progress reports.",

    methodologyTitle: "MS-DSP Methodology & Scientific Framework",
    methodologySubtitle: "Integrating Social Return on Investment (SROI) with rule-based predictive modelling.",
    sroiFormulaTitle: "The SROI Formula",
    sroiFormulaEq: "SROI Ratio = (PV of Social Benefits) / (Investment)",
    sroiFormulaDesc: "Where PV is the Present Value of benefits across 5 years, discounted at a social rate of 3.5%.",
    sroiFormulaDetailed: "The MS-DSP engine converts forecasted social outcomes (like travel time saved, literacy improvement, or health cost reduction) into standardized financial equivalents using proxy values derived from Indian government labor rates and health surveys.",
    sectoralLogicTitle: "Sectoral Prediction Logic",
    roadsTag: "ROADS",
    roadsLogic: "Predicts modal shift and trade frequency based on PMGSY all-weather connectivity empirical data (Asher & Novosad, 2020).",
    waterTag: "WATER",
    waterLogic: "Estimates QALY (Quality-Adjusted Life Year) gains from reduction in water-borne diseases and time-poverty reduction for women.",
    agriTag: "AGRI",
    agriLogic: "Models yield increases from drip/sprinkler adoption based on ISRO groundwater availability maps and village soil profiles.",
    dataSourcesTitle: "Data Sources & Reliability",
    thDataLayer: "Data Layer",
    thPrimarySource: "Primary Source",
    thUpdateCycle: "Update Cycle",
    dlVillageInfra: "Village Infrastructure",
    srcMissionAntyodaya: "Mission Antyodaya (MoRD)",
    cycleAnnual: "Annual (GP Level)",
    dlRoadStats: "Road Stats",
    srcPmgsy: "PMGSY Online Management System",
    cycleRealtime: "Real-time",
    dlSocioEconomic: "Socio-Economic Proxies",
    srcNfhs: "NFHS-5 & NSSO Reports",
    cycle5Years: "5 Years",

    aboutTitle: "About MS-DSP Prototype",
    aboutDesc: "The Multi-Sector Decision Support Platform (MS-DSP) is an innovative e-governance tool designed to solve the critical gap in rural infrastructure planning.",
    predictivePlanningTitle: "Predictive Planning",
    predictivePlanningDesc: "Moves beyond descriptive dashboards to ex-ante simulations of budget impacts.",
    dataIntegrationTitle: "Data Integration",
    dataIntegrationDesc: "Seamlessly integrates Mission Antyodaya and PMGSY datasets into a single planning interface.",
    evidencePolicyTitle: "Evidence-Based Policy",
    evidencePolicyDesc: "Empowers non-technical officials (PDOs/Collectors) with quantifiable SROI ratios for funding justification.",
    academicNote: "This platform is an academic research contribution under the Rural Development Department framework for Karnataka.",

    underDevTitle: "Section Under Active Development",
    underDevDesc: "This module is currently being calibrated with the latest financial year data. Please use the Simulation tab to access active features.",
    underDevBtn: "Go to Simulation Module",

    gpdpTitle: "Gram Panchayat Development Plan (GPDP) Consolidated Reports",
    gpdpSubtitle: "Compile multi-sector capital budgets, verify village deficit coverage, and export appraisal dossiers.",
    gpdpViewSingle: "Selected GP Dossier",
    gpdpViewAll: "All 20 GPs Matrix",
    gpdpSelectVillage: "Target Gram Panchayat",
    gpdpPlanModeLabel: "Allocation Preset",
    gpdpModeOptimal: "Full-Need Optimal Plan",
    gpdpModeSaved: "Saved Simulations + Gap Fill",
    gpdpLoadOptimalBtn: "Fill Recommended Budgets",
    gpdpSyncSavedBtn: "Sync Saved Runs",
    gpdpDownloadPdfBtn: "Download GPDP PDF",
    gpdpExportCsvBtn: "Export GPDP CSV",
    gpdpPrintBtn: "Print Dossier",
    gpdpTotalProposed: "Total Proposed Budget",
    gpdpTotalNeed: "Estimated Full GP Need",
    gpdpPortfolioSroi: "Portfolio Weighted SROI",
    gpdpTotalPv: "Total 5-Yr Social Value (PV)",
    gpdpOverallSufficiency: "Overall Plan Sufficiency",
    gpdpSectorTableTitle: "Sector-Wise GPDP Capital Allocation & Sufficiency Appraisal",
    gpdpChartTitle: "Estimated Need vs. Proposed Budget & 5-Yr PV (₹ Lakhs)",
    gpdpPrimarySectorTag: "Primary Gap",
    gpdpSavedSourceNote: "Includes {count} saved simulation(s) from your workspace history.",
    gpdpBaselineSourceNote: "Calibrated from Mission Antyodaya village baseline parameters.",
    gpdpThSector: "Development Sector",
    gpdpThNeed: "Est. Need (₹L)",
    gpdpThMinViable: "Min Viable (₹L)",
    gpdpThProposed: "Proposed (₹L)",
    gpdpThCoverage: "Coverage",
    gpdpThSroi: "SROI Ratio",
    gpdpThPv: "5-Yr PV (₹L)",
    gpdpThStatus: "Sufficiency",
    gpdpAllVillagesTitle: "Consolidated 20-Gram Panchayat GPDP Readiness Matrix",
    gpdpOpenPlanBtn: "Open GP Dossier",
    gpdpAdvisoryTitle: "GPDP Budget Consolidation Advisory",
    gpdpNotSimulated: "Not Simulated",
    gpdpActiveRunTag: "Active simulation",
    gpdpSavedRunTag: "Saved simulation",
    gpdpNoSimBanner: "No simulations have been recorded for this Gram Panchayat yet. Run simulations in the Simulation tab or fill recommended baselines.",
    gpdpRunSimLink: "Simulate in SROI Module",
    gpdpSimulatedCountHeader: "Simulated Sectors",

    navBundle: "Bundle SROI",
    bundleTitle: "Cross-Sector Double-Benefit Detection",
    bundleSubtitle: "Evaluate multi-sector village bundles, detect shared benefit claims, cap totals at the village's achievable pool, and compare naive vs. corrected SROI.",
    bundleWarningBanner: "Overlapping benefits detected in {count} variables; results are corrected.",
    bundleNoOverlapBanner: "No cross-sector benefit overlaps detected in this configuration.",
    bundleRunBtn: "Run Bundle Analysis",
    bundleModeLabel: "Correction Mode",
    bundleModeA: "Mode A: Cap-and-Prorate",
    bundleModeB: "Mode B: Coefficient Matrix",
    bundleHorizonLabel: "Horizon (Years)",
    bundleDiscountLabel: "Discount Rate (%)",
    bundleNaiveSroi: "Naive Bundle SROI",
    bundleAdjustedSroi: "Adjusted Bundle SROI",
    bundleInflationPct: "Inflation Removed",
    bundleRemovedPv: "Double-Counted PV Removed",
    bundleChartCompareTitle: "Naive vs. Adjusted SROI (Per Sector & Bundle)",
    bundleChartPoolTitle: "Claimed vs. Allowed Benefit Pool by Variable (Rs Lakhs)",
    bundleChartStreamTitle: "Annual Benefit Flow: Naive vs. Corrected (Rs Lakhs/Yr)",
    bundleOverlapTableTitle: "Expandable Overlap Summary Table",
    bundleThVariable: "Benefit Variable",
    bundleThSectors: "Sectors Involved",
    bundleThClaimed: "Claimed (Rs L)",
    bundleThAllowed: "Allowed (Rs L)",
    bundleThRemoved: "Removed (Rs L)",
    bundleExportPdfBtn: "Download Bundle PDF",
    bundleWorkedExampleBtn: "Load Worked Example",
    bundleHistoryTitle: "Saved SQLite Bundle Runs & Overlap Logs",

    contactTitle: "Department Directory & Citizen Support Desk",
    contactSubtitle: "Get in touch with RDPR Karnataka officials or submit inquiries regarding village infrastructure modeling.",
    contactDirectoryTab: "Official Directory",
    contactGrievanceTab: "Submit Inquiry / Grievance",
    contactFaqTab: "Frequently Asked Questions",

    footerGovTitle: "Government of Karnataka",
    footerGovDesc: "Rural Development & Panchayat Raj Department. Focused on enhancing rural livelihoods through data-driven infrastructure planning and transparent governance.",
    privacyPolicy: "Privacy Policy",
    usageStats: "Usage Statistics",
    termsOfService: "Terms of Service",
    authenticatedVia: "Authenticated via",
    kswanNetwork: "K-SWAN Secure Network",
    footerNote: "MS-DSP Academic Prototype | Ref: MS-DSP/2026-27/001 | Content owned by MS-DSP, GoK",
  },

  kn: {
    govOfKarnataka: "ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    rdprDept: "ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಮತ್ತು ಪಂಚಾಯತ್ ರಾಜ್ ಇಲಾಖೆ",
    addressLine: "ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಮತ್ತು ಪಂಚಾಯತ್ ರಾಜ್ ಇಲಾಖೆ | ಕರ್ನಾಟಕ ಸರ್ಕಾರ, ವಿಧಾನಸೌಧ, ಬೆಂಗಳೂರು - 560 001",
    officialPortal: "ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಅಧಿಕೃತ ತಾಣ",
    officialPortalTag: "ಕರ್ನಾಟಕ ಸರ್ಕಾರ — ಇ-ಆಡಳಿತ ನಿರ್ಧಾರ ಬೆಂಬಲ ಎಂಜಿನ್",
    aiDrivenAnalysis: "ಎಐ ಆಧಾರಿತ ವಿಶ್ಲೇಷಣೆ",
    skipToMain: "ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ",
    screenReader: "ಸ್ಕ್ರೀನ್ ರೀಡರ್",
    helpline: "ಸಹಾಯವಾಣಿ: 1800-425-0100",
    portalActive: "● ಪೋರ್ಟಲ್ ಸಕ್ರಿಯವಾಗಿದೆ",
    lastUpdated: "ಕೊನೆಯ ನವೀಕರಣ: 15-ಮೇ-2026",
    msDspTitle: "ಬಹು-ವಲಯ ನಿರ್ಧಾರ ಬೆಂಬಲ ವೇದಿಕೆ (MS-DSP)",
    msDspSubtitle: "SROI-ಆಧಾರಿತ ಗ್ರಾಮೀಣ ಮೂಲಸೌಕರ್ಯ ಹೂಡಿಕೆ ಸಿಮ್ಯುಲೇಶನ್ — ಪ್ರಾಯೋಗಿಕ: ಕರ್ನಾಟಕ ರಾಜ್ಯ",
    versionAcademic: "ಆವೃತ್ತಿ 1.0.0 | ಶೈಕ್ಷಣಿಕ ಮೂಲಮಾದರಿ",

    navHome: "ಮುಖಪುಟ",
    navSimulation: "ಸಿಮ್ಯುಲೇಶನ್",
    navVillageDatabase: "ಗ್ರಾಮ ದತ್ತಸಂಚಯ",
    navGpdfReports: "ಜಿಪಿಡಿಪಿ ವರದಿಗಳು",
    navMethodology: "ವಿಧಾನಶಾಸ್ತ್ರ",
    navAboutMsDsp: "ಎಂಎಸ್-ಡಿಎಸ್‌ಪಿ ಬಗ್ಗೆ",
    navContact: "ಸಂಪರ್ಕ",

    breadcrumbHome: "ಮುಖಪುಟ",
    breadcrumbModule: "ಎಂಎಸ್-ಡಿಎಸ್‌ಪಿ",
    breadcrumbImpact: "SROI ಸಿಮ್ಯುಲೇಶನ್ ಮತ್ತು ಪರಿಣಾಮ ವಿಶ್ಲೇಷಣೆ",

    heroBadge: "ಅಧಿಕೃತ MS-DSP ನಿರ್ಧಾರ ಬೆಂಬಲ ಪೋರ್ಟಲ್",
    heroTitle: "ದತ್ತಾಂಶ ಆಧಾರಿತ ಯೋಜನೆಯೊಂದಿಗೆ",
    heroHighlight: "ಕರ್ನಾಟಕದ ಗ್ರಾಮಗಳ ಸಬಲೀಕರಣ",
    heroSubtitle: "ಬಹು-ವಲಯ ಮೂಲಸೌಕರ್ಯ ಹೂಡಿಕೆಗಳನ್ನು ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಿ, ಆರ್ಥಿಕ ಗುಣಕಗಳನ್ನು ಮುನ್ಸೂಚಿಸಿ ಮತ್ತು ಕರ್ನಾಟಕದ ಗ್ರಾಮ ಪಂಚಾಯತಿಗಳಲ್ಲಿ ಎಐ ಮತ್ತು ಸಂಖ್ಯಾಶಾಸ್ತ್ರೀಯ ಖಚಿತತೆಯೊಂದಿಗೆ ಸಾಮಾಜಿಕ ಹೂಡಿಕೆ ಪ್ರತಿಫಲವನ್ನು (SROI) ಮೌಲ್ಯಮಾಪನ ಮಾಡಿ.",
    startSimBtn: "SROI ಸಿಮ್ಯುಲೇಶನ್ ಪ್ರಾರಂಭಿಸಿ",
    viewGuidelinesBtn: "ನೀತಿ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ವೀಕ್ಷಿಸಿ",
    totalVillages: "ಟ್ರ್ಯಾಕ್ ಮಾಡಲಾದ ಒಟ್ಟು ಗ್ರಾಮಗಳು",
    totalVillagesSub: "ಮಿಷನ್ ಅಂತ್ಯೋದಯ ಆಧಾರರೇಖಾ ಸಿಂಕ್",
    sroiBaseline: "ರಾಜ್ಯದ ಸರಾಸರಿ SROI ಅನುಪಾತ",
    sroiBaselineSub: "ವೆಚ್ಚ ಮಾಡಿದ ಪ್ರತಿ ₹1 ಕ್ಕೆ ಗಳಿಸಿದ ಸಾಮಾಜಿಕ ಮೌಲ್ಯ",
    electrification: "ಗ್ರಾಮೀಣ ವಿದ್ಯುದೀಕರಣ",
    electrificationSub: "ಕರ್ನಾಟಕ ಗ್ರಿಡ್ ಏಕೀಕರಣ",
    waterCoverage: "ಕುಡಿಯುವ ನೀರಿನ ಭದ್ರತೆ",
    waterCoverageSub: "ಜಲ ಜೀವನ್ ಮಿಷನ್ ಪ್ರಗತಿ",
    simulationFocusTitle: "ಆದ್ಯತೆಯ ಮೂಲಸೌಕರ್ಯ ಸಿಮ್ಯುಲೇಶನ್ ವಲಯಗಳು",
    sectorRoadsTitle: "ಗ್ರಾಮೀಣ ರಸ್ತೆಗಳು ಮತ್ತು ಸಂಪರ್ಕ",
    sectorRoadsDesc: "ಸಂಪರ್ಕವಿಲ್ಲದ ಜನವಸತಿ ಪ್ರದೇಶಗಳಿಗೆ PMGSY ಸುಸಜ್ಜಿತ ರಸ್ತೆಗಳನ್ನು ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಿ. ಮಾರುಕಟ್ಟೆಗಳು, ಶಾಲೆಗಳು ಮತ್ತು ತುರ್ತು ಚಿಕಿತ್ಸಾ ಸಮಯದ ಸುಧಾರಣೆಯನ್ನು ಅಂದಾಜಿಸುತ್ತದೆ.",
    sectorWaterTitle: "ಪೈಪ್ಡ್ ಕುಡಿಯುವ ನೀರು ಮತ್ತು ಶುದ್ಧೀಕರಣ",
    sectorWaterDesc: "ನೀರಿನ ಕೊರತೆಯಿರುವ ತಾಲೂಕುಗಳಲ್ಲಿ ಕಲುಷಿತ ನೀರಿನ ರೋಗಗಳ ಕಡಿತ, ಶಾಲೆಗೆ ಹಾಜರಾತಿ ಹೆಚ್ಚಳ ಮತ್ತು ಮಹಿಳೆಯರ ಶ್ರಮ ಕಡಿತವನ್ನು ಲೆಕ್ಕಹಾಕುತ್ತದೆ.",
    sectorEnergyTitle: "ಸೌರ ಮೈಕ್ರೋಗ್ರಿಡ್ಗಳು ಮತ್ತು ಸ್ವಚ್ಛ ಇಂಧನ",
    sectorEnergyDesc: "ಗ್ರಿಡ್ ರಹಿತ ಗ್ರಾಮೀಣ ಸಮುದಾಯಗಳಲ್ಲಿ ವಾಣಿಜ್ಯ ಉತ್ಪಾದಕತೆಯ ಹೆಚ್ಚಳ, ನಿರಂತರ ಕೃಷಿ ಪಂಪಿಂಗ್ ಮತ್ತು ಇಂಗಾಲದ ಹೊರಸೂಸುವಿಕೆ ಕಡಿತವನ್ನು ಮುನ್ಸೂಚಿಸುತ್ತದೆ.",
    analyzeSectorBtn: "ವಲಯದ ಪರಿಣಾಮ ವಿಶ್ಲೇಷಿಸಿ →",
    trendingNewsTitle: "ಇತ್ತೀಚಿನ ಗ್ರಾಮೀಣ ನೀತಿ ನಿರ್ದೇಶನಗಳು ಮತ್ತು ಪ್ರಕಟಣೆಗಳು",
    news1Title: "₹1,200 ಕೋಟಿ SROI-ಮಾರ್ಗದರ್ಶಿತ ಗ್ರಾಮೀಣ ಮೂಲಸೌಕರ್ಯ ನಿಧಿಗೆ ಸಚಿವ ಸಂಪುಟ ಅನುಮೋದನೆ",
    news1Summary: "ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಮತ್ತು ಪಂಚಾಯತ್ ರಾಜ್ ಇಲಾಖೆಯು ಗ್ರಾಮ ಪಂಚಾಯತಿಗಳ ಬಂಡವಾಳ ಯೋಜನೆಗಳಿಗೆ ಆದ್ಯತೆ ನೀಡಲು ಅಧಿಕೃತವಾಗಿ SROI ಮಾನದಂಡಗಳನ್ನು ಅಳವಡಿಸಿಕೊಂಡಿದೆ.",
    news2Title: "31 ಜಿಲ್ಲೆಗಳಲ್ಲಿ ಮಿಷನ್ ಅಂತ್ಯೋದಯ 2026 ಆಧಾರರೇಖಾ ಸಿಂಕ್ ಪೂರ್ಣಗೊಂಡಿದೆ",
    news2Summary: "29,000ಕ್ಕೂ ಹೆಚ್ಚು ಗ್ರಾಮಗಳ ಜನಸಂಖ್ಯಾ, ಸಂಪರ್ಕ ಮತ್ತು ಕುಡಿಯುವ ನೀರಿನ ದಾಖಲೆಗಳು ಈಗ MS-DSP ಸಿಮ್ಯುಲೇಶನ್ ಎಂಜಿನ್‌ನಲ್ಲಿ ಲಭ್ಯವಿವೆ.",
    news3Title: "ಕನ್ನಡ ಮತ್ತು ಹಿಂದಿಯಲ್ಲಿ ಧ್ವನಿ ಆಧಾರಿತ SROI ಸಿಮ್ಯುಲೇಶನ್ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ",
    news3Summary: "ಪಂಚಾಯತ್ ಅಭಿವೃದ್ಧಿ ಅಧಿಕಾರಿಗಳು (PDOs) ಈಗ ಪ್ರಾದೇಶಿಕ ಭಾಷೆಗಳಲ್ಲಿ ನೈಸರ್ಗಿಕ ಧ್ವನಿಯ ಮೂಲಕ ಗ್ರಾಮ ಮೂಲಸೌಕರ್ಯ ಪ್ರಸ್ತಾವನೆಗಳನ್ನು ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಬಹುದು.",
    readFullArticle: "ಅಧಿಕೃತ ಗೆಜೆಟ್ ಅಧಿಸೂಚನೆ ಓದಿ →",

    simStep1Title: "ಹಂತ 1: ಸಿಮ್ಯುಲೇಶನ್ ನಿಯತಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ",
    voiceAssistantTag: "ಎಐ ಧ್ವನಿ ಸಹಾಯಕ ಇನ್‌ಪುಟ್",
    financialYearLabel: "ಆರ್ಥಿಕ ವರ್ಷ",
    villageLabel: "ಗ್ರಾಮ ಪಂಚಾಯತ್ / ಗುರಿ ಗ್ರಾಮವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    selectVillagePlaceholder: "-- ಮಿಷನ್ ಅಂತ್ಯೋದಯ ಡೈರೆಕ್ಟರಿಯಿಂದ ಗ್ರಾಮವನ್ನು ಆಯ್ಕೆಮಾಡಿ --",
    sectorLabel: "ಪ್ರಮುಖ ಹಸ್ತಕ್ಷೇಪ ವಲಯ",
    sectorPlaceholder: "-- ವಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ --",
    budgetLabel: "ಹೂಡಿಕೆ ಬಜೆಟ್ (₹ ಲಕ್ಷಗಳಲ್ಲಿ)",
    districtAutoFill: "ಜಿಲ್ಲೆ (ಸ್ವಯಂ ಭರ್ತಿ)",
    voiceListening: "ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಆಲಿಸಲಾಗುತ್ತಿದೆ...",
    voiceListeningDesc: "ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ನಿಯತಾಂಕಗಳನ್ನು ಮಾತನಾಡಿ (ಉದಾ: \"ಗ್ರಾಮ ಹೊಸೂರು, ವಲಯ ಗ್ರಾಮೀಣ ರಸ್ತೆಗಳು, ಬಜೆಟ್ 45 ಲಕ್ಷ, ವರ್ಷ 2026-2027\")",
    voiceProcessing: "ಜೆಮಿನಿ ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್‌ನಿಂದ ಗ್ರಾಮ ಮತ್ತು ಸಿಮ್ಯುಲೇಶನ್ ನಿಯತಾಂಕಗಳನ್ನು ಗುರುತಿಸುತ್ತಿದೆ...",
    voiceDoneBtn: "ಮಾತನಾಡುವುದು ಮುಗಿಯಿತು",
    voiceSuccessTitle: "ಧ್ವನಿ ಮೂಲಕ ನಿಯತಾಂಕಗಳು ಭರ್ತಿಯಾಗಿವೆ:",
    voiceReplayBtn: "ಧ್ವನಿಯನ್ನು ಮರುಪ್ಲೇ ಮಾಡಿ",
    runSimulationBtn: "SROI ಸಿಮ್ಯುಲೇಶನ್ ಚಲಾಯಿಸಿ",
    resetBtn: "ಮರುಹೊಂದಿಸಿ",
    simulatingMsg: "SROI ಅಲ್ಗಾರಿದಮ್‌ಗಳನ್ನು ಚಲಾಯಿಸಲಾಗುತ್ತಿದೆ...",
    simulatingSubtitle: "ಮಿಷನ್ ಅಂತ್ಯೋದಯದಿಂದ ಆಧಾರರೇಖಾ ದತ್ತಾಂಶ ಪಡೆಯಲಾಗುತ್ತಿದೆ...",
    decisionSupportBannerTitle: "ಮೂಲಸೌಕರ್ಯ ನಿರ್ಧಾರ ಬೆಂಬಲ ಎಂಜಿನ್",
    decisionSupportBannerDesc: "ಸಾಮಾಜಿಕ-ಆರ್ಥಿಕ ಪರಿಣಾಮಗಳನ್ನು ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಲು ಗ್ರಾಮವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಪ್ರಸ್ತಾವಿತ ಬಜೆಟ್ ನಿಗದಿಪಡಿಸಿ. ವ್ಯಾಪಾರ, ಆರೋಗ್ಯ ಮತ್ತು ಆದಾಯದ ಫಲಿತಾಂಶಗಳನ್ನು ಯೋಜಿಸಲು ಎಂಜಿನ್ SROI ಮಾದರಿಯನ್ನು ಬಳಸುತ್ತದೆ.",

    sectorRoads: "ಗ್ರಾಮೀಣ ರಸ್ತೆಗಳು ಮತ್ತು ಸಂಪರ್ಕ",
    sectorWater: "ಕುಡಿಯುವ ನೀರು ಮತ್ತು ನೈರ್ಮಲ್ಯ",
    sectorAgri: "ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ಮತ್ತು ಕೃಷಿ",
    sectorSolar: "ಸೌರ ಮೈಕ್ರೋಗ್ರಿಡ್ಗಳು ಮತ್ತು ಸ್ವಚ್ಛ ಇಂಧನ",
    sectorColdStorage: "ಶೈತ್ಯಾಗಾರ ಮತ್ತು ಕೃಷಿ ಲಾಜಿಸ್ಟಿಕ್ಸ್",
    sectorHealth: "ಆರೋಗ್ಯ ಕೇಂದ್ರಗಳು ಮತ್ತು ಟೆಲಿಮೆಡಿಸಿನ್",
    sectorEducation: "ಪ್ರಾಥಮಿಕ ಶಾಲೆಗಳು ಮತ್ತು ಡಿಜಿಟಲ್ ಲ್ಯಾಬ್ಗಳು",
    sectorVocational: "ವೃತ್ತಿಪರ ತರಬೇತಿ ಮತ್ತು ಕೌಶಲ್ಯ ಕೇಂದ್ರಗಳು",

    resultsTitle: "SROI ಸಿಮ್ಯುಲೇಶನ್ ಮತ್ತು ವಿಶ್ಲೇಷಣಾತ್ಮಕ ಫಲಿತಾಂಶಗಳು",
    resultsSubtitle: "ಪೂರ್ವಭಾವಿ ಪರಿಣಾಮ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಬಹು-ವಲಯ ಪ್ರಯೋಜನ ಮೌಲ್ಯಮಾಪನ",
    sroiRatio: "SROI ಅನುಪಾತ",
    sroiRatioLabel: "ಸಾಮಾಜಿಕ ಹೂಡಿಕೆ ಪ್ರತಿಫಲ (SROI)",
    sroiRatioSubtitle: "5 ವರ್ಷಗಳಲ್ಲಿ ಹೂಡಿಕೆ ಮಾಡಿದ ಪ್ರತಿ ₹1.00 ಕ್ಕೆ ಅಂದಾಜು ಗಳಿಸಿದ ಸಾಮಾಜಿಕ ಮೌಲ್ಯ",
    totalInvestment: "ಒಟ್ಟು ಬಂಡವಾಳ ಬಜೆಟ್",
    totalSocialValue: "ಪ್ರಸ್ತುತ ಸಾಮಾಜಿಕ ಮೌಲ್ಯ (PV)",
    netSocialReturn: "ನಿವ್ವಳ ಸಾಮಾಜಿಕ ಲಾಭ",
    confidenceScore: "ಮಾದರಿ ವಿಶ್ವಾಸಾರ್ಹತೆಯ ಸ್ಕೋರ್",
    baselineVsSimTitle: "ಆಧಾರರೇಖೆ vs ಯೋಜಿತ ಸೂಚಕಗಳು (5 ವರ್ಷಗಳ ಪರಿಣಾಮ)",
    sectorComparisonTitle: "ವಲಯವಾರು SROI ದಕ್ಷತೆಯ ಹೋಲಿಕೆ",
    aiPolicyInsightsTitle: "ಎಐ ರಚಿತ ನೀತಿ ಶಿಫಾರಸುಗಳು",
    executiveSummaryTitle: "ಕಾರ್ಯನಿರ್ವಾಹಕ ಸಾರಾಂಶ ಮತ್ತು ನೀತಿ ಅಂಶಗಳು",
    downloadPdfBtn: "PDF ವರದಿ ಡೌನ್‌ಲೋಡ್",
    downloadCsvBtn: "CSV ದತ್ತಾಂಶ ರಫ್ತು",
    printReportBtn: "ವರದಿ ಮುದ್ರಿಸಿ",
    returnToFormBtn: "ನಿಯತಾಂಕಗಳನ್ನು ಬದಲಾಯಿಸಿ",
    keyIndicators: "ಪ್ರಮುಖ ಪರಿಣಾಮ ಸೂಚಕಗಳು",
    fiveYearProjection: "5 ವರ್ಷಗಳ ನಿವ್ವಳ ಪ್ರಯೋಜನ ದಿಗಂತ",
    priorityLevel: "ಆದ್ಯತೆಯ ಮಟ್ಟ",
    highPriority: "ಹೆಚ್ಚಿನ ಆದ್ಯತೆ",
    mediumPriority: "ಮಧ್ಯಮ ಆದ್ಯತೆ",

    resultsReportHeader: "ಕರ್ನಾಟಕ ಸರ್ಕಾರ — ನಿರ್ಧಾರ ಬೆಂಬಲ",
    resultsReportTitle: "ಪರಿಣಾಮ ಸಿಮ್ಯುಲೇಶನ್ ಮತ್ತು SROI ಕಾರ್ಯನಿರ್ವಾಹಕ ವರದಿ",
    resultsReportSubtitle: "MS-DSP ಪ್ರಾಯೋಗಿಕ ಮಾರ್ಗಸೂಚಿಗಳ ಅಡಿಯಲ್ಲಿ ರೂಪಿಸಲಾದ ಸಾಮಾಜಿಕ-ಆರ್ಥಿಕ ಮೌಲ್ಯಮಾಪನ ಮಾದರಿ",
    resultsReportCode: "ವರದಿ ಸಂಕೇತ",
    resultsDateSimulated: "ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಿದ ದಿನಾಂಕ",
    resultsSection1: "I. ಸಿಮ್ಯುಲೇಶನ್ ವಿವರ ಮತ್ತು ಜನಸಂಖ್ಯಾ ಮಾಹಿತಿ",
    resultsVillageName: "ಗ್ರಾಮದ ಹೆಸರು",
    resultsDistrict: "ಜಿಲ್ಲೆ",
    resultsGramPanchayat: "ಗ್ರಾಮ ಪಂಚಾಯತ್",
    resultsPrimaryGap: "ಪ್ರಮುಖ ಕೊರತೆ",
    resultsInterventionSector: "ಹಸ್ತಕ್ಷೇಪ ವಲಯ",
    resultsProposedFunding: "ಪ್ರಸ್ತಾವಿತ ಅನುದಾನ",
    resultsSection2: "II. ಸಾಮಾಜಿಕ ಪ್ರತಿಫಲ ಪರಿಣಾಮದ ಸಾರಾಂಶ",
    resultsBudgetRequested: "ಕೋರಲಾದ ಬಜೆಟ್",
    resultsBudgetDesc: "ಪ್ರಸ್ತಾವಿತ ಬಂಡವಾಳ ವೆಚ್ಚ ಹಂಚಿಕೆ",
    resultsSroiDesc: "ವೆಚ್ಚ ಮಾಡಿದ ಪ್ರತಿ ₹1 ಕ್ಕೆ ಗಳಿಸಿದ ನಿವ್ವಳ ಸಾಮಾಜಿಕ ಮೌಲ್ಯ",
    resultsBeneficiaryPop: "ಫಲಾನುಭವಿ ಜನಸಂಖ್ಯೆ",
    resultsBeneficiaryDesc: "ಅಂದಾಜು ಹೆಚ್ಚಿನ ಪರಿಣಾಮ ತಲುಪುವಿಕೆ ಸೂಚ್ಯಂಕ",
    resultsEfficiencyTier: "ಬಜೆಟ್ ಸಮರ್ಪಕತೆ",
    resultsEfficiencyDesc: "ಗ್ರಾಮದ ಕೊರತೆ ಮತ್ತು ಕನಿಷ್ಠ ಪ್ರಮಾಣದ ಆಧಾರದ ಮೇಲೆ",
    tierOutstanding: "ಅತ್ಯುತ್ತಮ (ಸಾಕಷ್ಟು)",
    tierHighlyFavorable: "ಹೆಚ್ಚು ಅನುಕೂಲಕರ (ಸಾಕಷ್ಟು)",
    tierSufficient: "ಸಾಕಷ್ಟು",
    tierPartiallySufficient: "ಭಾಗಶಃ ಸಾಕಷ್ಟು",
    tierInsufficient: "ಅಸಮರ್ಪಕ",
    tierOverAllocated: "ಹೆಚ್ಚುವರಿ ಹಂಚಿಕೆ",
    resultsSufficiencyPanelTitle: "ಬಜೆಟ್ ಸಮರ್ಪಕತೆ ಮತ್ತು ಕೊರತೆ ವಿಶ್ಲೇಷಣೆ",
    resultsRequiredBudget: "ಅಂದಾಜು ಪೂರ್ಣ ಅಗತ್ಯ ಬಜೆಟ್",
    resultsMinViableBudget: "ಕನಿಷ್ಠ ಕಾರ್ಯಸಾಧ್ಯ ಮಿತಿ",
    resultsGapCoverage: "ಗ್ರಾಮದ ಕೊರತೆ ಪೂರೈಕೆ",
    resultsBudgetShortfall: "ಅನುದಾನದ ಕೊರತೆ",
    resultsBudgetSurplus: "ಅಗತ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚುವರಿ",
    resultsPvBenefitsLabel: "5-ವರ್ಷದ ಪ್ರಸ್ತುತ ಸಾಮಾಜಿಕ ಮೌಲ್ಯ (PV)",
    resultsSection3: "III. ಪೂರ್ವ vs ನಂತರದ ಪರಿಣಾಮ ಮಾಪನಗಳು",
    resultsIndicatorHeader: "ಪರಿಣಾಮ ಸೂಚಕ / ನಿಯತಾಂಕ",
    resultsBeforeHeader: "ಮೊದಲು (ಆಧಾರರೇಖೆ)",
    resultsAfterHeader: "ನಂತರ (ಸಿಮ್ಯುಲೇಟೆಡ್)",
    resultsStatusHeader: "ಸ್ಥಿತಿ",
    resultsStatusImproved: "ಸುಧಾರಿಸಿದೆ",
    resultsStatusNoImpact: "ಸಾಧ್ಯವಾಗಿಲ್ಲ",
    resultsPolicyContext: "ನೀತಿ ಸಂದರ್ಭ ಪ್ರತಿಬಿಂಬ",
    resultsSection4: "IV. ಪೂರ್ವ vs ನಂತರದ ಗ್ರಾಫ್ ಮತ್ತು ದೃಶ್ಯೀಕರಣ",
    resultsSection5: "V. ಬಹು-ವಲಯ SROI ಹೋಲಿಕೆ ಫಲಕ",
    resultsComparativeAlloc: "ತುಲನಾತ್ಮಕ ಹಂಚಿಕೆ ಕಾರ್ಯತಂತ್ರ",
    resultsCurrentChoice: "ಪ್ರಸ್ತುತ ಸಕ್ರಿಯ ಆಯ್ಕೆ",
    resultsOtherAlternatives: "ಇತರ ವಲಯ ಪರ್ಯಾಯಗಳು",
    resultsMaxSroiSector: "ಈ ಗ್ರಾಮಕ್ಕೆ ಗರಿಷ್ಠ SROI ವಲಯ",
    resultsSection6: "VI. ಅಧಿಕೃತ ಕ್ರಮ ಶಿಫಾರಸು ಕಾರ್ಡ್",
    resultsPriorityAssessment: "ಆದ್ಯತೆಯ ಮೌಲ್ಯಮಾಪನ",
    resultsApprovedMandate: "ಕರ್ನಾಟಕ ಸಂಪುಟ SROI ಆದೇಶದಡಿ ಅನುಮೋದಿಸಲಾಗಿದೆ",
    resultsExportCenter: "ಕಾರ್ಯನಿರ್ವಾಹಕ ದಾಖಲೆ ರಫ್ತು ಕೇಂದ್ರ (MS-DSP)",
    resultsExportDesc: "ಬ್ರೌಸರ್ ಮತ್ತು ಐಫ್ರೇಮ್ ನಿರ್ಬಂಧಗಳನ್ನು ಮೀರಿ ಸುಲಭವಾಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಇಲಾಖೆಯಡಿ ರೂಪಿಸಲಾಗಿದೆ.",
    resultsOptionA: "ಆಯ್ಕೆ A: ಪೂರ್ಣ ಪರದೆ ಕ್ಯಾಪ್ಚರ್",
    resultsOptionADesc: "ವಿವಾದರಹಿತ ವಿವರ, ಸಂವಾದಾತ್ಮಕ ಚಾರ್ಟ್‌ಗಳು ಮತ್ತು ಲೇಔಟ್‌ಗಳನ್ನು ಹೈ-ಡೆಫಿನಿಷನ್ PDF ಆಗಿ ಪರಿವರ್ತಿಸುತ್ತದೆ.",
    resultsOptionABtn: "ಸ್ಟ್ಯಾಂಡರ್ಡ್ PDF ಡೌನ್‌ಲೋಡ್",
    resultsOptionB: "ಆಯ್ಕೆ B: ತ್ವರಿತ ವೆಕ್ಟರ್ PDF",
    resultsOptionBDesc: "ಕೋಡ್ ಮೂಲಕ ನೇರವಾಗಿ ಸುಲಭವಾಗಿ ಹುಡುಕಬಹುದಾದ ಕ್ಲೀನ್ ವೆಕ್ಟರ್ PDF ದಾಖಲೆಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ.",
    resultsOptionBBtn: "ವೆಕ್ಟರ್ PDF ಡೌನ್‌ಲೋಡ್",
    resultsOptionC: "ಆಯ್ಕೆ C: ಸಿಸ್ಟಮ್ ಪ್ರಿಂಟ್ ಓವರ್‌ರೈಡ್",
    resultsOptionCDesc: "ಎಲ್ಲಾ ಐಫ್ರೇಮ್ ನಿರ್ಬಂಧಗಳನ್ನು ಬೈಪಾಸ್ ಮಾಡಿ ಮುದ್ರಣಕ್ಕೆ ಅಥವಾ 'Save as PDF' ಗೆ ಸೂಕ್ತವಾಗಿ ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡುತ್ತದೆ.",
    resultsOptionCBtn: "ಪ್ರಿಂಟ್ / ಸೇವ್ PDF",
    resultsSecurePortal: "ಐಫ್ರೇಮ್ ಡೌನ್‌ಲೋಡ್ ಸೂಚನೆ: AI Studio ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುವುದರಿಂದ ನೇರ ಡೌನ್‌ಲೋಡ್ ನಿರ್ಬಂಧಿತವಾಗಿದ್ದರೆ, ದಯವಿಟ್ಟು 'ಆಯ್ಕೆ B (ವೆಕ್ಟರ್ PDF)' ಬಳಸಿ ಅಥವಾ 'ಆಯ್ಕೆ C (ಪ್ರಿಂಟ್/ಸೇವ್ PDF)' ಕ್ಲಿಕ್ ಮಾಡಿ ಬ್ರೌಸರ್‌ನಲ್ಲಿ Save as PDF ಆಯ್ಕೆಮಾಡಿ!",

    villageDbTitle: "ಗ್ರಾಮ ಮೂಲಸೌಕರ್ಯ ತಳಮಟ್ಟದ ದಾಸ್ತಾನು",
    searchPlaceholder: "ಗ್ರಾಮ/ಪಂಚಾಯತ್/ಜಿಲ್ಲೆ/ವಲಯವನ್ನು ಹುಡುಕಿ...",
    showingRecords: "ಒಟ್ಟು {total} ದಾಖಲೆಗಳಲ್ಲಿ {count} ಸಕ್ರಿಯ ಗ್ರಾಮ ಪಂಚಾಯತ್ ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ",
    thVillage: "ಗ್ರಾಮ (ಐಡಿ)",
    thDistrict: "ಜಿಲ್ಲೆ",
    thPopulation: "ಜನಸಂಖ್ಯೆ",
    thWaterDeficit: "ನೀರಿನ ಕೊರತೆ (ಲೀಟರ್)",
    thUnelectrified: "ವಿದ್ಯುತ್ ರಹಿತ ಮನೆಗಳು",
    thPrimaryGap: "ಪ್ರಮುಖ ಕೊರತೆ",
    villageDbFooter: "* ಮಿಷನ್ ಅಂತ್ಯೋದಯ ಮತ್ತು ಎಂಎಸ್-ಡಿಎಸ್‌ಪಿ ದತ್ತಸಂಚಯಗಳಿಂದ ನವೀಕರಿಸಲಾದ ಮಾಹಿತಿ. ಕ್ಷೇತ್ರ ಪರಿಶೀಲನೆ ವರದಿಗಳ ಆಧಾರದ ಮೇಲೆ ತ್ರೈಮಾಸಿಕವಾಗಿ ನವೀಕರಿಸಲಾಗುತ್ತದೆ.",

    methodologyTitle: "MS-DSP ವಿಧಾನಶಾಸ್ತ್ರ ಮತ್ತು ವೈಜ್ಞಾನಿಕ ಚೌಕಟ್ಟು",
    methodologySubtitle: "ಸಾಮಾಜಿಕ ಹೂಡಿಕೆ ಪ್ರತಿಫಲ (SROI) ಮತ್ತು ನಿಯಮ-ಆಧಾರಿತ ಮುನ್ಸೂಚಕ ಮಾದರಿಯ ಏಕೀಕರಣ.",
    sroiFormulaTitle: "SROI ಸೂತ್ರ",
    sroiFormulaEq: "SROI ಅನುಪಾತ = (ಸಾಮಾಜಿಕ ಪ್ರಯೋಜನಗಳ ಪ್ರಸ್ತುತ ಮೌಲ್ಯ PV) / (ಹೂಡಿಕೆ)",
    sroiFormulaDesc: "ಇಲ್ಲಿ PV ಎಂಬುದು 5 ವರ್ಷಗಳ ಪ್ರಯೋಜನಗಳ ಪ್ರಸ್ತುತ ಮೌಲ್ಯವಾಗಿದ್ದು, 3.5% ಸಾಮಾಜಿಕ ದರದಲ್ಲಿ ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತದೆ.",
    sroiFormulaDetailed: "ಭಾರತ ಸರ್ಕಾರದ ಕೂಲಿ ದರಗಳು ಮತ್ತು ಆರೋಗ್ಯ ಸಮೀಕ್ಷೆಗಳ ಮಾನದಂಡಗಳನ್ನು ಬಳಸಿ ಸಾಮಾಜಿಕ ಫಲಿತಾಂಶಗಳನ್ನು (ಉಳಿತಾಯವಾದ ಪ್ರಯಾಣದ ಸಮಯ, ಸಾಕ್ಷರತೆ ಸುಧಾರಣೆ, ಆರೋಗ್ಯ ವೆಚ್ಚ ಕಡಿತ) ಹಣಕಾಸಿನ ಮೌಲ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲಾಗುತ್ತದೆ.",
    sectoralLogicTitle: "ವಲಯವಾರು ಮುನ್ಸೂಚನೆ ತರ್ಕ",
    roadsTag: "ರಸ್ತೆಗಳು",
    roadsLogic: "PMGSY ಎಲ್ಲಾ ಹವಾಮಾನ ಸಂಪರ್ಕದ ಪ್ರಾಯೋಗಿಕ ದತ್ತಾಂಶದ ಆಧಾರದ ಮೇಲೆ ಸಾರಿಗೆ ಬದಲಾವಣೆ ಮತ್ತು ವ್ಯಾಪಾರದ ಆವರ್ತನವನ್ನು ಮುನ್ಸೂಚಿಸುತ್ತದೆ (ಆಶರ್ ಮತ್ತು ನೊವೊಸಾದ್, 2020).",
    waterTag: "ನೀರು",
    waterLogic: "ನೀರಿನಿಂದ ಹರಡುವ ರೋಗಗಳ ಕಡಿತದಿಂದ QALY (ಗುಣಮಟ್ಟ-ಹೊಂದಾಣಿಕೆಯ ಜೀವಿತಾವಧಿ) ಗಳಿಕೆ ಮತ್ತು ಮಹಿಳೆಯರ ಸಮಯ-ಬಡತನ ಕಡಿತವನ್ನು ಅಂದಾಜಿಸುತ್ತದೆ.",
    agriTag: "ಕೃಷಿ",
    agriLogic: "ಇಸ್ರೋ ಅಂತರ್ಜಲ ಲಭ್ಯತೆ ನಕ್ಷೆಗಳು ಮತ್ತು ಗ್ರಾಮದ ಮಣ್ಣಿನ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ಹನಿ/ತುಂತುರು ನೀರಾವರಿಯಿಂದ ಇಳುವರಿ ಹೆಚ್ಚಳವನ್ನು ರೂಪಿಸುತ್ತದೆ.",
    dataSourcesTitle: "ದತ್ತಾಂಶ ಮೂಲಗಳು ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹತೆ",
    thDataLayer: "ದತ್ತಾಂಶ ಪದರ",
    thPrimarySource: "ಪ್ರಾಥಮಿಕ ಮೂಲ",
    thUpdateCycle: "ನವೀಕರಣ ಚಕ್ರ",
    dlVillageInfra: "ಗ್ರಾಮ ಮೂಲಸೌಕರ್ಯ",
    srcMissionAntyodaya: "ಮಿಷನ್ ಅಂತ್ಯೋದಯ (MoRD)",
    cycleAnnual: "ವಾರ್ಷಿಕ (GP ಮಟ್ಟ)",
    dlRoadStats: "ರಸ್ತೆ ಅಂಕಿಅಂಶಗಳು",
    srcPmgsy: "PMGSY ಆನ್‌ಲೈನ್ ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆ",
    cycleRealtime: "ನೈಜ-ಸಮಯ",
    dlSocioEconomic: "ಸಾಮಾಜಿಕ-ಆರ್ಥಿಕ ಪ್ರಾಕ್ಸಿಗಳು",
    srcNfhs: "NFHS-5 ಮತ್ತು NSSO ವರದಿಗಳು",
    cycle5Years: "5 ವರ್ಷಗಳು",

    aboutTitle: "MS-DSP ಮೂಲಮಾದರಿಯ ಬಗ್ಗೆ",
    aboutDesc: "ಬಹು-ವಲಯ ನಿರ್ಧಾರ ಬೆಂಬಲ ವೇದಿಕೆ (MS-DSP) ಯು ಗ್ರಾಮೀಣ ಮೂಲಸೌಕರ್ಯ ಯೋಜನೆಯಲ್ಲಿನ ನಿರ್ಣಾಯಕ ಅಂತರವನ್ನು ಪರಿಹರಿಸಲು ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ನವೀನ ಇ-ಆಡಳಿತ ಸಾಧನವಾಗಿದೆ.",
    predictivePlanningTitle: "ಮುನ್ಸೂಚಕ ಯೋಜನೆ",
    predictivePlanningDesc: "ಕೇವಲ ವಿವರಣಾತ್ಮಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗಳನ್ನು ಮೀರಿ ಬಜೆಟ್ ಪರಿಣಾಮಗಳ ಮುನ್ಸೂಚಕ ಸಿಮ್ಯುಲೇಶನ್‌ಗಳನ್ನು ನೀಡುತ್ತದೆ.",
    dataIntegrationTitle: "ದತ್ತಾಂಶ ಏಕೀಕರಣ",
    dataIntegrationDesc: "ಮಿಷನ್ ಅಂತ್ಯೋದಯ ಮತ್ತು PMGSY ದತ್ತಾಂಶಗಳನ್ನು ಒಂದೇ ಯೋಜನಾ ಇಂಟರ್‌ಫೇಸ್‌ನಲ್ಲಿ ಸುಲಭವಾಗಿ ಸಂಯೋಜಿಸುತ್ತದೆ.",
    evidencePolicyTitle: "ಪುರಾವೆ ಆಧಾರಿತ ನೀತಿ",
    evidencePolicyDesc: "ಅನುದಾನ ಸಮರ್ಥನೆಗಾಗಿ ಅಧಿಕಾರಿಗಳಿಗೆ (PDOs/ಜಿಲ್ಲಾಧಿಕಾರಿಗಳಿಗೆ) ನಿಖರವಾದ SROI ಅನುಪಾತಗಳನ್ನು ಒದಗಿಸುತ್ತದೆ.",
    academicNote: "ಈ ವೇದಿಕೆಯು ಕರ್ನಾಟಕದ ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಇಲಾಖೆಯ ಚೌಕಟ್ಟಿನಡಿಯಲ್ಲಿ ಸಿದ್ಧಪಡಿಸಲಾದ ಶೈಕ್ಷಣಿಕ ಸಂಶೋಧನಾ ಕೊಡುಗೆಯಾಗಿದೆ.",

    underDevTitle: "ಈ ವಿಭಾಗವು ಅಭಿವೃದ್ಧಿಯಲ್ಲಿದೆ",
    underDevDesc: "ಈ ಮಾಡ್ಯೂಲ್ ಅನ್ನು ಪ್ರಸ್ತುತ ಆರ್ಥಿಕ ವರ್ಷದ ದತ್ತಾಂಶದೊಂದಿಗೆ ಮಾಪನಾಂಕ ನಿರ್ಣಯಿಸಲಾಗುತ್ತಿದೆ. ಸಕ್ರಿಯ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಬಳಸಲು ದಯವಿಟ್ಟು 'ಸಿಮ್ಯುಲೇಶನ್' ಟ್ಯಾಬ್ ಬಳಸಿ.",
    underDevBtn: "ಸಿಮ್ಯುಲೇಶನ್ ಮಾಡ್ಯೂಲ್‌ಗೆ ಹೋಗಿ",

    gpdpTitle: "ಗ್ರಾಮ ಪಂಚಾಯತ್ ಅಭಿವೃದ್ಧಿ ಯೋಜನೆ (GPDP) ಕ್ರೋಢೀಕೃತ ವರದಿಗಳು",
    gpdpSubtitle: "ಬಹು-ವಲಯ ಬಂಡವಾಳ ಬಜೆಟ್‌ಗಳನ್ನು ಸಂಯೋಜಿಸಿ, ಗ್ರಾಮದ ಕೊರತೆ ಪೂರೈಕೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ವರದಿಗಳನ್ನು ರಫ್ತು ಮಾಡಿ.",
    gpdpViewSingle: "ಆಯ್ದ ಗ್ರಾಮ ಪಂಚಾಯತ್ ವರದಿ",
    gpdpViewAll: "ಎಲ್ಲಾ 20 ಗ್ರಾಮ ಪಂಚಾಯತ್‌ಗಳ ಪಟ್ಟಿ",
    gpdpSelectVillage: "ಗುರಿ ಗ್ರಾಮ ಪಂಚಾಯತ್",
    gpdpPlanModeLabel: "ಬಜೆಟ್ ಹಂಚಿಕೆ ಮಾದರಿ",
    gpdpModeOptimal: "ಪೂರ್ಣ ಅಗತ್ಯದ ಆದರ್ಶ ಯೋಜನೆ",
    gpdpModeSaved: "ಉಳಿಸಿದ ಸಿಮ್ಯುಲೇಶನ್‌ಗಳು + ಕೊರತೆ ಭರ್ತಿ",
    gpdpLoadOptimalBtn: "ಶಿಫಾರಸು ಮಾಡಿದ ಬಜೆಟ್ ತುಂಬಿಸಿ",
    gpdpSyncSavedBtn: "ಉಳಿಸಿದ ಫಲಿತಾಂಶಗಳನ್ನು ಸಿಂಕ್ ಮಾಡಿ",
    gpdpDownloadPdfBtn: "GPDP PDF ಡೌನ್‌ಲೋಡ್",
    gpdpExportCsvBtn: "GPDP CSV ರಫ್ತು",
    gpdpPrintBtn: "ವರದಿ ಮುದ್ರಿಸಿ",
    gpdpTotalProposed: "ಒಟ್ಟು ಪ್ರಸ್ತಾವಿತ ಬಜೆಟ್",
    gpdpTotalNeed: "ಅಂದಾಜು ಪೂರ್ಣ GP ಅಗತ್ಯ",
    gpdpPortfolioSroi: "ಸಂಯೋಜಿತ SROI ಅನುಪಾತ",
    gpdpTotalPv: "ಒಟ್ಟು 5-ವರ್ಷದ ಸಾಮಾಜಿಕ ಮೌಲ್ಯ (PV)",
    gpdpOverallSufficiency: "ಯೋಜನೆಯ ಒಟ್ಟು ಸಮರ್ಪಕತೆ",
    gpdpSectorTableTitle: "ವಲಯವಾರು GPDP ಬಂಡವಾಳ ಹಂಚಿಕೆ ಮತ್ತು ಸಮರ್ಪಕತೆ ಮೌಲ್ಯಮಾಪನ",
    gpdpChartTitle: "ಅಂದಾಜು ಅಗತ್ಯ vs ಪ್ರಸ್ತಾವಿತ ಬಜೆಟ್ ಮತ್ತು 5-ವರ್ಷದ PV (₹ ಲಕ್ಷ)",
    gpdpPrimarySectorTag: "ಪ್ರಮುಖ ಕೊರತೆ",
    gpdpSavedSourceNote: "ನಿಮ್ಮ ಕಾರ್ಯಕ್ಷೇತ್ರದ ಇತಿಹಾಸದಿಂದ {count} ಉಳಿಸಿದ ಸಿಮ್ಯುಲೇಶನ್(ಗಳನ್ನು) ಒಳಗೊಂಡಿದೆ.",
    gpdpBaselineSourceNote: "ಮಿಷನ್ ಅಂತ್ಯೋದಯ ಗ್ರಾಮ ತಳಮಟ್ಟದ ನಿಯತಾಂಕಗಳಿಂದ ಲೆಕ್ಕಹಾಕಲಾಗಿದೆ.",
    gpdpThSector: "ಅಭಿವೃದ್ಧಿ ವಲಯ",
    gpdpThNeed: "ಅಂದಾಜು ಅಗತ್ಯ (₹ಲ)",
    gpdpThMinViable: "ಕನಿಷ್ಠ ಮಿತಿ (₹ಲ)",
    gpdpThProposed: "ಪ್ರಸ್ತಾವಿತ (₹ಲ)",
    gpdpThCoverage: "ಪೂರೈಕೆ",
    gpdpThSroi: "SROI ಅನುಪಾತ",
    gpdpThPv: "5-ವರ್ಷದ PV (₹ಲ)",
    gpdpThStatus: "ಸಮರ್ಪಕತೆ",
    gpdpAllVillagesTitle: "ಎಲ್ಲಾ 20 ಗ್ರಾಮ ಪಂಚಾಯತ್‌ಗಳ GPDP ಸಿದ್ಧತಾ ಪಟ್ಟಿ",
    gpdpOpenPlanBtn: "ವರದಿ ತೆರೆಯಿರಿ",
    gpdpAdvisoryTitle: "GPDP ಬಜೆಟ್ ಕ್ರೋಢೀಕರಣ ಸಲಹೆ",
    gpdpNotSimulated: "ಸಿಮ್ಯುಲೇಟ್ ಆಗಿಲ್ಲ",
    gpdpActiveRunTag: "ಸಕ್ರಿಯ ಸಿಮ್ಯುಲೇಶನ್",
    gpdpSavedRunTag: "ಉಳಿಸಿದ ಸಿಮ್ಯುಲೇಶನ್",
    gpdpNoSimBanner: "ಈ ಗ್ರಾಮ ಪಂಚಾಯತ್‌ಗೆ ಇನ್ನೂ ಯಾವುದೇ ಸಿಮ್ಯುಲೇಶನ್ ದಾಖಲಾಗಿಲ್ಲ. ಸಿಮ್ಯುಲೇಶನ್ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ರನ್ ಮಾಡಿ ಅಥವಾ ಶಿಫಾರಸು ಮಾಡಿದ ಬಜೆಟ್ ತುಂಬಿಸಿ.",
    gpdpRunSimLink: "SROI ಮಾಡ್ಯೂಲ್‌ನಲ್ಲಿ ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಿ",
    gpdpSimulatedCountHeader: "ಸಿಮ್ಯುಲೇಟೆಡ್ ವಲಯಗಳು",

    navBundle: "ಬಂಡಲ್ SROI",
    bundleTitle: "ವಲಯಗಳ ನಡುವಿನ ದ್ವಿಗುಣ-ಲಾಭ ಪತ್ತೆ (Double-Benefit Detection)",
    bundleSubtitle: "ಬಹು-ವಲಯ ಗ್ರಾಮ ಯೋಜನೆಗಳನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡಿ, ಹಂಚಿಕೆಯಾದ ಲಾಭ ಹಕ್ಕುಗಳನ್ನು ಪತ್ತೆ ಮಾಡಿ ಮತ್ತು ಸರಿಪಡಿಸಿದ SROI ಅನ್ನು ಹೋಲಿಸಿ.",
    bundleWarningBanner: "{count} ಲಾಭ ಅಂಶಗಳಲ್ಲಿ ಪುನರಾವರ್ತನೆ ಪತ್ತೆಯಾಗಿದೆ; ಫಲಿತಾಂಶಗಳನ್ನು ಸರಿಪಡಿಸಲಾಗಿದೆ.",
    bundleNoOverlapBanner: "ಈ ಯೋಜನೆಯಲ್ಲಿ ಯಾವುದೇ ವಲಯಗಳ ನಡುವಿನ ಲಾಭ ಪುನರಾವರ್ತನೆ ಪತ್ತೆಯಾಗಿಲ್ಲ.",
    bundleRunBtn: "ಬಂಡಲ್ ವಿಶ್ಲೇಷಣೆ ನಡೆಸಿ",
    bundleModeLabel: "ತಿದ್ದುಪಡಿ ವಿಧಾನ",
    bundleModeA: "ವಿಧಾನ A: ಕ್ಯಾಪ್-ಆ್ಯಂಡ್-ಪ್ರೋರೇಟ್",
    bundleModeB: "ವಿಧಾನ B: ಸಹಗುಣಕ ಮ್ಯಾಟ್ರಿಕ್ಸ್",
    bundleHorizonLabel: "ಅವಧಿ (ವರ್ಷಗಳು)",
    bundleDiscountLabel: "ರಿಯಾಯಿತಿ ದರ (%)",
    bundleNaiveSroi: "ಸರಳ ಬಂಡಲ್ SROI",
    bundleAdjustedSroi: "ಸರಿಪಡಿಸಿದ ಬಂಡಲ್ SROI",
    bundleInflationPct: "ತೆಗೆದುಹಾಕಿದ ಉಬ್ಬರ",
    bundleRemovedPv: "ತೆಗೆದುಹಾಕಿದ ದ್ವಿಗುಣ PV",
    bundleChartCompareTitle: "ಸರಳ vs. ಸರಿಪಡಿಸಿದ SROI (ವಲಯ ಮತ್ತು ಬಂಡಲ್)",
    bundleChartPoolTitle: "ಅಂಶವಾರು ಹಕ್ಕು vs. ಅನುಮತಿಸಲಾದ ಪೂಲ್ (₹ ಲಕ್ಷ)",
    bundleChartStreamTitle: "ವಾರ್ಷಿಕ ಲಾಭ ಹರಿವು: ಸರಳ vs. ಸರಿಪಡಿಸಿದ (₹ ಲಕ್ಷ/ವರ್ಷ)",
    bundleOverlapTableTitle: "ವಿಸ್ತರಿಸಬಹುದಾದ ಪುನರಾವರ್ತನೆ ಸಾರಾಂಶ ಪಟ್ಟಿ",
    bundleThVariable: "ಲಾಭ ಅಂಶ",
    bundleThSectors: "ಒಳಗೊಂಡಿರುವ ವಲಯಗಳು",
    bundleThClaimed: "ಹಕ್ಕು (₹ಲ)",
    bundleThAllowed: "ಅನುಮತಿತ (₹ಲ)",
    bundleThRemoved: "ತೆಗೆದದ್ದು (₹ಲ)",
    bundleExportPdfBtn: "ಬಂಡಲ್ PDF ಡೌನ್‌ಲೋಡ್",
    bundleWorkedExampleBtn: "ಉದಾಹರಣೆ ಲೋಡ್ ಮಾಡಿ",
    bundleHistoryTitle: "ಉಳಿಸಿದ SQLite ಬಂಡಲ್ ರನ್‌ಗಳು ಮತ್ತು ಲಾಗ್‌ಗಳು",

    contactTitle: "ಇಲಾಖಾ ಡೈರೆಕ್ಟರಿ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಸಹಾಯವಾಣಿ",
    contactSubtitle: "ಕರ್ನಾಟಕ ಆರ್‌ಡಿಪಿಆರ್ ಅಧಿಕಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ ಅಥವಾ ಗ್ರಾಮ ಮೂಲಸೌಕರ್ಯ ಮಾದರಿಯ ಕುರಿತು ವಿಚಾರಣೆಗಳನ್ನು ಸಲ್ಲಿಸಿ.",
    contactDirectoryTab: "ಅಧಿಕೃತ ಡೈರೆಕ್ಟರಿ",
    contactGrievanceTab: "ವಿಚಾರಣೆ / ಕುಂದುಕೊರತೆ ಸಲ್ಲಿಸಿ",
    contactFaqTab: "ಪದೇ ಪದೇ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು",

    footerGovTitle: "ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    footerGovDesc: "ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಮತ್ತು ಪಂಚಾಯತ್ ರಾಜ್ ಇಲಾಖೆ. ದತ್ತಾಂಶ ಆಧಾರಿತ ಮೂಲಸೌಕರ್ಯ ಯೋಜನೆ ಮತ್ತು ಪಾರದರ್ಶಕ ಆಡಳಿತದ ಮೂಲಕ ಗ್ರಾಮೀಣ ಜೀವನೋಪಾಯವನ್ನು ಹೆಚ್ಚಿಸಲು ಬದ್ಧವಾಗಿದೆ.",
    privacyPolicy: "ಗೌಪ್ಯತಾ ನೀತಿ",
    usageStats: "ಬಳಕೆಯ ಅಂಕಿಅಂಶಗಳು",
    termsOfService: "ಸೇವಾ ನಿಯಮಗಳು",
    authenticatedVia: "ದೃಢೀಕರಿಸಲಾಗಿದೆ",
    kswanNetwork: "K-SWAN ಸುರಕ್ಷಿತ ಜಾಲ",
    footerNote: "MS-DSP ಶೈಕ್ಷಣಿಕ ಮೂಲಮಾದರಿ | ಉಲ್ಲೇಖ: MS-DSP/2026-27/001 | ವಿಷಯದ ಹಕ್ಕು: MS-DSP, ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
  },
};
