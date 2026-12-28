// Brackets are lists of { over, rate }: the rate applies to the part above `over`,
// up to the next bracket.

// The tax year of the federal, Washington, California and New York figures.
// Colorado and Massachusetts have not been checked for this year.
export const TAX_YEAR = 2026;

// Long-term capital gains brackets and standard deductions: IRS Rev. Proc. 2025-32,
// sections 4.03 and 4.14, https://www.irs.gov/pub/irs-drop/rp-25-32.pdf
// NIIT thresholds: https://www.irs.gov/individuals/net-investment-income-tax
export const TAX_BRACKETS = {
  married: {
    federal: [
      { over: 0, rate: 0 },
      { over: 98900, rate: 0.15 },
      { over: 613700, rate: 0.2 }
    ],
    niitThreshold: 250000,
    standardDeduction: 32200
  },
  single: {
    federal: [
      { over: 0, rate: 0 },
      { over: 49450, rate: 0.15 },
      { over: 545500, rate: 0.2 }
    ],
    niitThreshold: 200000,
    standardDeduction: 16100
  },
  head: {
    federal: [
      { over: 0, rate: 0 },
      { over: 66200, rate: 0.15 },
      { over: 579600, rate: 0.2 }
    ],
    niitThreshold: 200000,
    standardDeduction: 24150
  }
};

export const STATE_TAXES = {
  // Standard deduction: https://dor.wa.gov/taxes-rates/other-taxes/capital-gains-tax/do-you-owe-capital-gains-tax
  // Rates: https://dor.wa.gov/forms-publications/publications-subject/special-notices/new-tiered-rates-washingtons-capital-gains-tax
  WA: {
    name: "Washington",
    threshold: 290000,
    // On gains above the threshold
    brackets: [
      { over: 0, rate: 0.07 },
      { over: 1000000, rate: 0.099 }
    ],
    description: "7% on long-term gains exceeding $290K, 9.9% on taxable gains over $1M"
  },
  // Taxes gains as ordinary income.
  // Rate schedules: https://www.ftb.ca.gov/forms/2026/2026-540-tax-rate-schedules.pdf
  // Standard deduction: https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html
  // 1% Behavioral Health Services Tax over $1M: https://www.ftb.ca.gov/forms/2026/2026-540-es-instructions.html
  CA: {
    name: "California",
    standardDeduction: { married: 11800, single: 5900, head: 11800 },
    surtax: { over: 1000000, rate: 0.01 },
    brackets: {
      married: [
        { over: 0, rate: 0.01 },
        { over: 22912, rate: 0.02 },
        { over: 54314, rate: 0.04 },
        { over: 85722, rate: 0.06 },
        { over: 118996, rate: 0.08 },
        { over: 150394, rate: 0.093 },
        { over: 768218, rate: 0.103 },
        { over: 921854, rate: 0.113 },
        { over: 1536426, rate: 0.123 }
      ],
      single: [
        { over: 0, rate: 0.01 },
        { over: 11456, rate: 0.02 },
        { over: 27157, rate: 0.04 },
        { over: 42861, rate: 0.06 },
        { over: 59498, rate: 0.08 },
        { over: 75197, rate: 0.093 },
        { over: 384109, rate: 0.103 },
        { over: 460927, rate: 0.113 },
        { over: 768213, rate: 0.123 }
      ],
      head: [
        { over: 0, rate: 0.01 },
        { over: 22927, rate: 0.02 },
        { over: 54316, rate: 0.04 },
        { over: 70018, rate: 0.06 },
        { over: 86654, rate: 0.08 },
        { over: 102356, rate: 0.093 },
        { over: 522385, rate: 0.103 },
        { over: 626864, rate: 0.113 },
        { over: 1044771, rate: 0.123 }
      ],
    },
    description: "Taxed as income: 1% to 12.3%, plus 1% on income over $1M"
  },
  // Taxes gains as ordinary income.
  // Rate schedule and tax computation worksheets 1-16:
  // https://www.tax.ny.gov/forms/html-instructions/2026/it/it201i-2026.htm
  // Standard deduction: https://www.tax.ny.gov/pit/file/standard_deductions.htm
  NY: {
    name: "New York",
    standardDeduction: { married: 16050, single: 8000, head: 11200 },
    brackets: {
      married: [
        { over: 0, rate: 0.039 },
        { over: 17150, rate: 0.044 },
        { over: 23600, rate: 0.0515 },
        { over: 27900, rate: 0.054 },
        { over: 161550, rate: 0.059 },
        { over: 323200, rate: 0.0685 },
        { over: 2155350, rate: 0.0965 },
        { over: 5000000, rate: 0.103 },
        { over: 25000000, rate: 0.109 }
      ],
      single: [
        { over: 0, rate: 0.039 },
        { over: 8500, rate: 0.044 },
        { over: 11700, rate: 0.0515 },
        { over: 13900, rate: 0.054 },
        { over: 80650, rate: 0.059 },
        { over: 215400, rate: 0.0685 },
        { over: 1077550, rate: 0.0965 },
        { over: 5000000, rate: 0.103 },
        { over: 25000000, rate: 0.109 }
      ],
      head: [
        { over: 0, rate: 0.039 },
        { over: 12800, rate: 0.044 },
        { over: 17650, rate: 0.0515 },
        { over: 20900, rate: 0.054 },
        { over: 107650, rate: 0.059 },
        { over: 269300, rate: 0.0685 },
        { over: 1616450, rate: 0.0965 },
        { over: 5000000, rate: 0.103 },
        { over: 25000000, rate: 0.109 }
      ],
    },
    // Above $107,650 of income the worksheets take back the benefit of the lower
    // brackets, each step phased in over $50,000 of income.
    recapture: {
      married: {
        flatRate: 0.054,
        tiers: [
          { over: 161550, base: 333, benefit: 807 },
          { over: 323200, base: 1140, benefit: 3071 },
          { over: 2155350, base: 4211, benefit: 60350 },
          { over: 5000000, base: 64561, benefit: 32500 }
        ]
      },
      single: {
        flatRate: 0.059,
        tiers: [
          { over: 215400, base: 567, benefit: 2047 },
          { over: 1077550, base: 2614, benefit: 30172 },
          { over: 5000000, base: 32786, benefit: 32500 }
        ]
      },
      head: {
        flatRate: 0.059,
        tiers: [
          { over: 269300, base: 787, benefit: 2559 },
          { over: 1616450, base: 3346, benefit: 45260 },
          { over: 5000000, base: 48606, benefit: 32500 }
        ]
      },
    },
    description: "Taxed as income: 3.9% to 10.9% (state only, without New York City)"
  },
  TX: { 
    rate: 0, 
    threshold: Infinity, 
    name: "Texas", 
    description: "No state capital gains tax" 
  },
  FL: { 
    rate: 0, 
    threshold: Infinity, 
    name: "Florida", 
    description: "No state capital gains tax" 
  },
  NV: { 
    rate: 0, 
    threshold: Infinity, 
    name: "Nevada", 
    description: "No state capital gains tax" 
  },
  CO: { 
    rate: 0.044, 
    threshold: 0, 
    name: "Colorado", 
    description: "4.4% flat tax on all gains" 
  },
  MA: { 
    rate: 0.05, 
    threshold: 0, 
    name: "Massachusetts", 
    millionaireTax: 0.04, 
    description: "5% + 4% on income over $1M" 
  }
};

export const FILING_STATUS_OPTIONS = [
  { value: 'married', label: 'Married Filing Jointly' },
  { value: 'single', label: 'Single' },
  { value: 'head', label: 'Head of Household' }
];

export const STATE_OPTIONS = Object.entries(STATE_TAXES).map(([value, data]) => ({
  value,
  label: data.name
}));
