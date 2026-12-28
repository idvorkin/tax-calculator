import { TAX_BRACKETS, STATE_TAXES } from '../constants/taxRates.js';

const taxFromBrackets = (amount, brackets) =>
  brackets.reduce((tax, { over, rate }, i) => {
    const upTo = brackets[i + 1]?.over ?? Infinity;
    return tax + Math.max(0, Math.min(amount, upTo) - over) * rate;
  }, 0);

// This gain is taxed last, on top of other income and other gains. Whatever part of
// the standard deduction those don't use up comes off this gain.
export const calculateFederalTax = (gain, income, otherGains, filingStatus) => {
  const { federal, standardDeduction } = TAX_BRACKETS[filingStatus];
  const taxableBefore = income + otherGains - standardDeduction;
  const taxOn = (taxable) => taxFromBrackets(Math.max(0, taxable), federal);

  const tax = taxOn(taxableBefore + gain) - taxOn(taxableBefore);
  return { tax, rate: gain > 0 ? tax / gain : 0 };
};

export const calculateNIIT = (gain, income, otherGains, filingStatus) => {
  const threshold = TAX_BRACKETS[filingStatus].niitThreshold;
  const totalIncome = income + gain + otherGains;
  
  if (totalIncome > threshold) {
    const taxableAmount = Math.min(gain, totalIncome - threshold);
    return taxableAmount * 0.038;
  }
  return 0;
};

const washingtonTax = (capitalGains) => {
  const { threshold, brackets } = STATE_TAXES.WA;
  return taxFromBrackets(Math.max(0, capitalGains - threshold), brackets);
};

const californiaTax = (income, filingStatus) => {
  const { standardDeduction, surtax, brackets } = STATE_TAXES.CA;
  const taxable = Math.max(0, income - standardDeduction[filingStatus]);
  return (
    taxFromBrackets(taxable, brackets[filingStatus]) +
    Math.max(0, taxable - surtax.over) * surtax.rate
  );
};

const newYorkTax = (income, filingStatus) => {
  const { standardDeduction, brackets, recapture } = STATE_TAXES.NY;
  const schedule = brackets[filingStatus];
  const taxable = Math.max(0, income - standardDeduction[filingStatus]);
  const tax = taxFromBrackets(taxable, schedule);
  const topBracket = schedule[schedule.length - 1];

  if (income <= 107650) return tax;
  if (income > topBracket.over) return taxable * topBracket.rate;

  const phaseIn = (over) => Math.min(1, (income - over) / 50000);
  const { flatRate, tiers } = recapture[filingStatus];
  const tier = tiers.filter(({ over }) => taxable > over).pop();
  return tier
    ? tax + tier.base + tier.benefit * phaseIn(tier.over)
    : tax + (taxable * flatRate - tax) * phaseIn(107650);
};

// The state tax this gain adds on top of other income and other gains
export const calculateStateTax = (gain, income, otherGains, state, filingStatus) => {
  const added = (taxOn, before) => taxOn(before + gain, filingStatus) - taxOn(before, filingStatus);
  const otherIncome = income + otherGains;
  let tax;

  if (state === 'WA') {
    tax = added(washingtonTax, otherGains);
  } else if (state === 'CA') {
    tax = added(californiaTax, otherIncome);
  } else if (state === 'NY') {
    tax = added(newYorkTax, otherIncome);
  } else {
    const { rate, millionaireTax = 0 } = STATE_TAXES[state];
    const gainOverMillion = Math.min(gain, Math.max(0, otherIncome + gain - 1000000));
    tax = gain * rate + gainOverMillion * millionaireTax;
  }

  return { tax, effectiveRate: gain > 0 ? tax / gain : 0 };
};

export const calculateMarginalRates = (gain, income, otherGains, filingStatus, state) => {
  const testGain = 1000;
  
  const currentFederal = calculateFederalTax(gain, income, otherGains, filingStatus);
  const nextFederal = calculateFederalTax(gain + testGain, income, otherGains, filingStatus);
  const federalMarginal = (nextFederal.tax - currentFederal.tax) / testGain;
  
  const currentNIIT = calculateNIIT(gain, income, otherGains, filingStatus);
  const nextNIIT = calculateNIIT(gain + testGain, income, otherGains, filingStatus);
  const niitMarginal = (nextNIIT - currentNIIT) / testGain;
  
  const currentState = calculateStateTax(gain, income, otherGains, state, filingStatus);
  const nextState = calculateStateTax(gain + testGain, income, otherGains, state, filingStatus);
  const stateMarginal = (nextState.tax - currentState.tax) / testGain;
  
  return {
    federal: federalMarginal,
    niit: niitMarginal,
    state: stateMarginal,
    total: federalMarginal + niitMarginal + stateMarginal
  };
};

export const calculateAllTaxes = (gain, income, otherGains, filingStatus, state) => {
  const federalTax = calculateFederalTax(gain, income, otherGains, filingStatus);
  const niitTax = calculateNIIT(gain, income, otherGains, filingStatus);
  const stateTaxResult = calculateStateTax(gain, income, otherGains, state, filingStatus);
  
  const totalTax = federalTax.tax + niitTax + stateTaxResult.tax;
  const netProceeds = gain - totalTax;
  const effectiveRate = gain > 0 ? totalTax / gain : 0;
  
  const marginalRates = calculateMarginalRates(gain, income, otherGains, filingStatus, state);
  
  return {
    federalTax,
    niitTax,
    stateTax: stateTaxResult,
    totalTax,
    netProceeds,
    effectiveRate,
    marginalRates
  };
};
