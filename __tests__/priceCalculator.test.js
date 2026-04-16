import { calculateTotal, formatPrice } from '../src/utils/priceCalculator';

describe('priceCalculator', () => {
  const priceTiers = [
    { tier: 'Gold', price: 4500, color: '#FFD700' },
    { tier: 'Silver', price: 2500, color: '#C0C0C0' },
    { tier: 'General', price: 999, color: '#4A90D9' },
  ];

  it('calculates total for multiple seats of different tiers', () => {
    const seats = [
      { id: 'A1', tier: 'Gold' },
      { id: 'C3', tier: 'Silver' },
      { id: 'E1', tier: 'General' },
    ];
    expect(calculateTotal(seats, priceTiers)).toBe(4500 + 2500 + 999);
  });

  it('returns 0 for empty seats array', () => {
    expect(calculateTotal([], priceTiers)).toBe(0);
  });

  it('returns 0 for null/undefined inputs', () => {
    expect(calculateTotal(null, priceTiers)).toBe(0);
    expect(calculateTotal([], null)).toBe(0);
  });

  it('ignores seats with unknown tier', () => {
    const seats = [{ id: 'X1', tier: 'VIP' }];
    expect(calculateTotal(seats, priceTiers)).toBe(0);
  });

  it('formatPrice returns INR formatted string', () => {
    expect(formatPrice(4500)).toBe('₹4,500');
    expect(formatPrice(999)).toBe('₹999');
  });
});
