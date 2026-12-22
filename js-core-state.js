// The single app state object. Views read it; actions change it and call render().
import { addDays, today } from './js-core-format.js';

export const S = {
  user: null, ready: false, tab: null,
  search: { city: 'pzu', from: addDays(today(), 1), to: addDays(today(), 4), type: 'all' },
  cars: [], bookings: [], investments: [], officeCars: [], summary: null,
  admin: { overview: null, offices: [], users: [], audit: [], owners: [], defaultPct: 80, cars: [] },
  single: null, cityFees: {}, // single-office mode (Al Majd) and delivery fees to other cities
  lock: null, officePage: null, // set when opened from an office share link (/o/<slug>)
  ops: { rows: [], expenses: [], month: new Date().toISOString().slice(0, 7), office: '' }, // operations register filters
  modal: null, busy: false, editPrice: null, rates: { SDG: 1 }, ratesAt: null,
};
// price in the car's currency → Sudanese pounds, at the admin's current rate
export const toSDG = (v, cur) => Math.round(+v * (cur === 'SDG' ? 1 : (S.rates[cur] || 0)));
