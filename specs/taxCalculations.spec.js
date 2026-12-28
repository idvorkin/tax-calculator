import { describe, it, expect } from 'vitest';
import { 
  calculateFederalTax, 
  calculateNIIT, 
  calculateStateTax,
  calculateAllTaxes 
} from '../src/lib/taxCalculations.js';

// Expected amounts use the tax year 2026 figures cited in taxRates.js
describe('Federal Tax Calculations', () => {
  it('should calculate zero federal tax for gains within 0% bracket', () => {
    const result = calculateFederalTax(50000, 60000, 0, 'married');
    expect(result.tax).toBe(0);
    expect(result.rate).toBe(0);
  });

  it('should calculate federal tax correctly across brackets', () => {
    // 67,800 of taxable income comes first, leaving 31,100 of the 0% bracket
    const result = calculateFederalTax(600000, 100000, 0, 'married');
    const expectedTax = (613700 - 98900) * 0.15 + (667800 - 613700) * 0.20;
    expect(result.tax).toBeCloseTo(expectedTax, 2);
  });

  it('should handle single filer brackets correctly', () => {
    const result = calculateFederalTax(100000, 50000, 0, 'single');
    expect(result.tax).toBeCloseTo((133900 - 49450) * 0.15, 2);
  });

  it('should put the gain on top of other capital gains', () => {
    const result = calculateFederalTax(500000, 200000, 1000000, 'married');
    expect(result.tax).toBeCloseTo(500000 * 0.20, 2);
  });

  it('should take the unused standard deduction off the gain', () => {
    expect(calculateFederalTax(98900 + 32200, 0, 0, 'married').tax).toBe(0);
    expect(calculateFederalTax(98900 + 32200 + 1000, 0, 0, 'married').tax).toBeCloseTo(150, 2);
  });
});

describe('NIIT Calculations', () => {
  it('should not apply NIIT below threshold', () => {
    const niit = calculateNIIT(50000, 150000, 0, 'married');
    expect(niit).toBe(0);
  });
  
  it('should apply NIIT above threshold for married filing jointly', () => {
    const niit = calculateNIIT(100000, 200000, 0, 'married');
    const expectedNIIT = 50000 * 0.038;
    expect(niit).toBeCloseTo(expectedNIIT, 2);
  });
  
  it('should apply NIIT to full gain when well above threshold', () => {
    const niit = calculateNIIT(100000, 500000, 0, 'single');
    const expectedNIIT = 100000 * 0.038;
    expect(niit).toBeCloseTo(expectedNIIT, 2);
  });
});

describe('State Tax Calculations', () => {
  describe('Washington State', () => {
    it('should not tax gains below threshold', () => {
      const result = calculateStateTax(100000, 100000, 0, 'WA');
      expect(result.tax).toBe(0);
      expect(result.effectiveRate).toBe(0);
    });
    
    it('should tax only amount above threshold', () => {
      const result = calculateStateTax(300000, 100000, 0, 'WA');
      const expectedTax = 10000 * 0.07;
      expect(result.tax).toBeCloseTo(expectedTax, 2);
    });
    
    it('should consider other gains for threshold', () => {
      const result = calculateStateTax(100000, 100000, 200000, 'WA');
      const expectedTax = 10000 * 0.07;
      expect(result.tax).toBeCloseTo(expectedTax, 2);
    });
  });

  describe('Washington State above $1M', () => {
    it('should tax taxable gains over $1M at 9.9%', () => {
      const result = calculateStateTax(2000000, 0, 0, 'WA');
      expect(result.tax).toBeCloseTo(1000000 * 0.07 + 710000 * 0.099, 2);
    });

    it('should count other gains toward the first $1M', () => {
      const result = calculateStateTax(100000, 0, 1290000, 'WA');
      expect(result.tax).toBeCloseTo(100000 * 0.099, 2);
    });
  });

  describe('California', () => {
    it('should match the FTB example for $125,000 of taxable income', () => {
      const result = calculateStateTax(125000 + 11800, 0, 0, 'CA', 'married');
      expect(result.tax).toBeCloseTo(4590.24, 1);
    });

    it('should tax a gain at the rates above other income', () => {
      const result = calculateStateTax(500000, 200000, 0, 'CA', 'married');
      expect(result.tax).toBeCloseTo(500000 * 0.093, 2);
    });

    it('should add 1% on taxable income over $1M', () => {
      const result = calculateStateTax(100000, 2000000, 0, 'CA', 'single');
      expect(result.tax).toBeCloseTo(100000 * 0.133, 2);
    });
  });

  // The base amounts the state prints in its schedules, which each bracket must add up to
  describe('Published schedules', () => {
    it.each([
      ['CA', 'single', 5900, 768213, 74675.27],
      ['CA', 'married', 11800, 921854, 79903.90],
      ['CA', 'head', 11800, 626864, 53563.49],
    ])('%s %s', (state, status, deduction, taxable, expected) => {
      expect(calculateStateTax(taxable + deduction, 0, 0, state, status).tax).toBeCloseTo(expected, 0);
    });
  });

  describe('New York', () => {
    it('should use the rate schedule at low income', () => {
      const result = calculateStateTax(27900 + 16050, 0, 0, 'NY', 'married');
      expect(Math.abs(result.tax - 1174)).toBeLessThan(1);
    });

    // Worksheet: schedule amount + recapture base + incremental benefit
    it.each([
      ['married', 16050, 161550, 161550 * 0.054],
      ['married', 16050, 300000, 8391 + 138450 * 0.059 + 333 + 807],
      ['married', 16050, 700000, 17928 + 376800 * 0.0685 + 1140 + 3071],
      ['married', 16050, 3000000, 143430 + 844650 * 0.0965 + 4211 + 60350],
      ['single', 8000, 6000000, 449714 + 1000000 * 0.103 + 32786 + 32500],
      ['head', 11200, 1000000, 15101 + 730700 * 0.0685 + 787 + 2559],
      ['single', 8000, 30000000, 30000000 * 0.109],
    ])('should follow the worksheets: %s, deduction %d, taxable %d', (status, deduction, taxable, expected) => {
      const { tax } = calculateStateTax(taxable + deduction, 0, 0, 'NY', status);
      // The printed amounts are rounded to the dollar
      expect(Math.abs(tax - expected)).toBeLessThan(2);
    });
  });

  describe('Massachusetts', () => {
    it('should apply base rate below $1M', () => {
      const result = calculateStateTax(100000, 200000, 0, 'MA');
      expect(result.tax).toBeCloseTo(5000, 2);
    });
    
    it('should apply millionaire tax above $1M', () => {
      const result = calculateStateTax(500000, 600000, 0, 'MA');
      const baseTax = 500000 * 0.05;
      const millionaireTax = 100000 * 0.04;
      expect(result.tax).toBeCloseTo(baseTax + millionaireTax, 2);
    });
  });
  
  describe('Texas', () => {
    it('should have zero state tax', () => {
      const result = calculateStateTax(1000000, 500000, 0, 'TX');
      expect(result.tax).toBe(0);
      expect(result.effectiveRate).toBe(0);
    });
  });
});

describe('Complete Tax Calculations', () => {
  it('should calculate all taxes correctly for a complex scenario', () => {
    const result = calculateAllTaxes(500000, 300000, 100000, 'married', 'CA');
    
    expect(result.federalTax.tax).toBeGreaterThan(0);
    expect(result.niitTax).toBeGreaterThan(0);
    expect(result.stateTax.tax).toBeGreaterThan(0);
    expect(result.totalTax).toBe(
      result.federalTax.tax + result.niitTax + result.stateTax.tax
    );
    expect(result.netProceeds).toBe(500000 - result.totalTax);
    expect(result.effectiveRate).toBeCloseTo(result.totalTax / 500000, 4);
  });
  
  it.each(['WA', 'CA', 'NY', 'MA', 'CO', 'TX'])('should have a zero rate for a zero gain in %s', (state) => {
    const result = calculateStateTax(0, 100000, 1500000, state, 'single');
    expect(result.tax).toBe(0);
    expect(result.effectiveRate).toBe(0);
  });

  it('should handle zero gain scenario', () => {
    const result = calculateAllTaxes(0, 100000, 0, 'single', 'TX');
    
    expect(result.federalTax.tax).toBe(0);
    expect(result.niitTax).toBe(0);
    expect(result.stateTax.tax).toBe(0);
    expect(result.totalTax).toBe(0);
    expect(result.netProceeds).toBe(0);
    expect(result.effectiveRate).toBe(0);
  });
});
