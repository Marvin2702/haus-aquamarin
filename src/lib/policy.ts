// Approval covers the house rules only. It never authorises a booking, payment or provider mapping.
// Bump the version on every change. An offer contains the version used when it was issued.
export const policy = {
  version: 'HA-2026-12-12.2',
  approved: true,
  cutoffHourBerlin: 16,
  shortStayMaxNights: 4,
  extrasCents: {
    linen: 1200,
    towels: 900,
    cot: 500,
    chair: 500,
    firstDog: 4600,
    secondDog: 2300, // Each additional dog, including the second.
    short: 8500,
  },
  payment: {
    method: 'bank-transfer',
    depositCents: 5000,
    daysAfterConfirmation: 7,
    balanceDaysBeforeArrival: 30,
  },
  cancellation: {
    freeDaysBeforeArrival: 30,
    latePercent: 90,
    basis: 'stay', // Includes every selected extra and mandatory short-stay fee, excludes visitor tax.
  },
  // No inferred rates outside the verified window, even if only departure lies beyond it.
  tax: {
    from: '2026-01-01',
    through: '2027-01-07',
    minimumAge: 16,
    peak: [
      ['01-01', '01-07'],
      ['04-01', '10-31'],
      ['12-25', '12-31'],
    ],
    peakCents: { standard: 400, reduced: 280 },
    lowCents: { standard: 280, reduced: 200 },
    annualCapCents: { standard: 11200, reduced: 7840 },
  },
} as const
