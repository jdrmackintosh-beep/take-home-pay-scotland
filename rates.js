// The only file to change when rates change. Key = the year the tax year starts (2026 = 2026/27).
// limits = top of each Scottish band, counted above the Personal Allowance.
// The site picks today's tax year by itself, and compares it with the next one if it is listed here.
const CHECKED='December 2026';
const YEARS={
 2027:{pa:12570,limits:[4106,17547,31092,62430,125140],ni:[12570,50270,.08,.02],loans:{1:28005,2:29385,4:33795,5:26025},pg:21000,
  proposed:'2027/28 uses the Scottish Government’s proposed bands, which could still change.',loanNote:{4:'The Plan 4 threshold for 2027/28 was not announced when we checked, so this uses the 2026/27 figure.'},
  src:'https://www.gov.scot/publications/scottish-income-tax-2027-to-2028-technical-factsheet'},
 2026:{pa:12570,limits:[3967,16956,31092,62430,125140],ni:[12570,50270,.08,.02],loans:{1:26900,2:29385,4:33795,5:25000},pg:21000,
  src:'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027'},
 2025:{pa:12570,limits:[2827,14921,31092,62430,125140],ni:[12570,50270,.08,.02],loans:{1:26065,2:28470,4:32745},pg:21000,
  loanNote:{5:'Plan 5 repayments through pay began on 6 April 2026, so none is due for 2025/26.'},
  src:'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2025-to-2026'}
};
