// Hong Kong Statutory Minimum Wage, effective 2026-05-01.
// Source: Labour Department, Concise Guide to the Minimum Wage Ordinance (2026)
// https://www.labour.gov.hk/common/public/pdf/smw/Concise_Guide_2026_Eng.pdf
export const SMW_HKD = 43.1;
export const SMW_EFFECTIVE = "2026-05-01";

export const BAND_HIGH = 60;
export const BAND_CAUTION = 25;

export const TEXT_MIN = 10;
export const TEXT_MAX = 4000;

// Study-load guideline used by Plan Fit. A heuristic, not a rule.
export const STUDY_HOURS_GUIDELINE = 15;

export const LINKS = {
  scameter: "https://cyberdefender.hk/en-us/scameter/",
  adcc: "https://www.adcc.gov.hk/en-hk/home.html",
  companiesRegistry: "https://www.e-services.cr.gov.hk/",
  policeEmployment: "https://www.police.gov.hk/m/fst/cp_deception_employment_en.htm",
  policeEmploymentTrend: "https://www.police.gov.hk/m/fst/cp_deception_employment_02_en.htm",
  labourTraps: "https://www.labour.gov.hk/eng/public/eip/BewareEmployTrap_Eng.pdf",
  labourStudents: "https://www.labour.gov.hk/eng/public/eip/Guide_for_Students_Seeking_Summer_Jobs_eng.pdf",
  hsbcClickFarming: "https://www.hsbc.com.hk/help/cybersecurity-and-fraud/click-farming-scams/",
  adccLendingAlert: "https://www.adcc.gov.hk/en-hk/alerts-detail/alerts-2038471984935432194.html",
  adccLinkedInAlert: "https://www.adcc.gov.hk/en-hk/alerts-detail/alerts-2044683469105754113.html",
  smwGuide: "https://www.labour.gov.hk/common/public/pdf/smw/Concise_Guide_2026_Eng.pdf",
  github: "https://github.com/ayushgade06/gigcheck",
} as const;

export const HOTLINE = "18222";
