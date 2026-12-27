// The only file to change when rates change. Key = the year the tax year starts (2026 = 2026/27).
// limits = top of each Scottish band, counted above the Personal Allowance.
// er = employer NI [threshold, rate], levy = Apprenticeship Levy, ct = Corporation Tax [lower limit, upper limit, small rate, main rate, marginal relief fraction]
// div = dividend [allowance, basic, higher, additional], uk = tops of the UK basic and higher bands, counted above the Personal Allowance. Used outside Scotland, and for dividends everywhere.
// scr = Scottish percentages, ukr = England and Northern Ireland percentages, wr = Welsh percentages (matched to the uk bands).
// pending = a note shown for one nation until its rates are approved. src = Scottish source link, srcUK = source for the other nations.
// The site picks today's tax year by itself, and compares it with the next one if it is listed here.
const CHECKED='December 2026';
const YEARS={
 2027:{pa:12570,limits:[4106,17547,31092,62430,125140],ni:[12570,50270,.08,.02],loans:{1:28005,2:29385,4:33795,5:26025},pg:21000,
  er:[5000,.15],levy:.005,ct:[50000,250000,.19,.25,.015],div:[500,.1075,.3575,.3935],uk:[37700,125140],
  scr:[.19,.20,.21,.42,.45,.48],ukr:[.20,.40,.45],wr:[.20,.40,.45],
  pending:{S:'2027/28 uses the Scottish Government’s proposed bands, which could still change.',W:'2027/28 uses the Welsh Government’s proposed rates, which the Senedd has still to approve.'},loanNote:{4:'The Plan 4 threshold for 2027/28 was not announced when we checked, so this uses the 2026/27 figure.'},
  src:'https://www.gov.scot/publications/scottish-income-tax-2027-to-2028-technical-factsheet',
  srcUK:'https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances'},
 2026:{pa:12570,limits:[3967,16956,31092,62430,125140],ni:[12570,50270,.08,.02],loans:{1:26900,2:29385,4:33795,5:25000},pg:21000,
  er:[5000,.15],levy:.005,ct:[50000,250000,.19,.25,.015],div:[500,.1075,.3575,.3935],uk:[37700,125140],
  scr:[.19,.20,.21,.42,.45,.48],ukr:[.20,.40,.45],wr:[.20,.40,.45],
  src:'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027'},
 2025:{pa:12570,limits:[2827,14921,31092,62430,125140],ni:[12570,50270,.08,.02],loans:{1:26065,2:28470,4:32745},pg:21000,
  er:[5000,.15],levy:.005,ct:[50000,250000,.19,.25,.015],div:[500,.0875,.3375,.3935],uk:[37700,125140],
  scr:[.19,.20,.21,.42,.45,.48],ukr:[.20,.40,.45],wr:[.20,.40,.45],
  loanNote:{5:'Plan 5 repayments through pay began on 6 April 2026, so none is due for 2025/26.'},
  src:'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2025-to-2026'}
};
