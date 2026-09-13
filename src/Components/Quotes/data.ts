import { IQuote, IQuotePhoto, IQuoteLineItem } from '@/types';

export const QUOTE_PHOTOS: Record<number | string, IQuotePhoto[]> = {
  1: [
    { bg: '#2D3A4A', label: 'Pump housing, front' },
    { bg: '#3A2D20', label: 'Bearing wear close-up' },
    { bg: '#1E3020', label: 'Motor nameplate' },
  ],
  2: [
    { bg: '#1A3020', label: 'Algae bloom, wall' },
    { bg: '#243318', label: 'Water sample' },
  ],
  3: [
    { bg: '#3A1E1E', label: 'Heater element' },
    { bg: '#2A1E10', label: 'Burn damage' },
    { bg: '#301818', label: 'Serial plate' },
  ],
  4: [
    { bg: '#1A2030', label: 'Snapped lane rope' },
    { bg: '#203028', label: 'Worn end fitting' },
  ],
  5: [
    { bg: '#2A2010', label: 'Cracked tile #1' },
    { bg: '#30201A', label: 'Edge crack' },
    { bg: '#201820', label: 'Grout damage' },
  ],
  6: [
    { bg: '#1E2830', label: 'Filter housing' },
    { bg: '#28201E', label: 'Cartridge worn' },
  ],
  7: [
    { bg: '#101828', label: 'Lighting unit' },
    { bg: '#182010', label: 'Conduit run' },
  ],
  8: [
    { bg: '#2A1810', label: 'Pump seal leak' },
    { bg: '#10201A', label: 'Seal face' },
  ],
  9: [
    { bg: '#182028', label: 'Skimmer basket' },
    { bg: '#20180E', label: 'Weir door' },
  ],
  10: [
    { bg: '#101820', label: 'Ladder bracket' },
    { bg: '#201010', label: 'Corroded bolt' },
  ],
  11: [
    { bg: '#181020', label: 'Cover edge tear' },
    { bg: '#101E18', label: 'Ratchet strap' },
  ],
};

export const DEFAULT_LINES: Record<string, IQuoteLineItem[]> = {
  'Pump replacement': [
    { desc: 'AstralPool Victoria Plus pump', qty: '1', price: '240.00' },
    { desc: 'Labour (2 hours)', qty: '2', price: '40.00' },
    { desc: 'Remove old pump', qty: '1', price: '20.00' },
  ],
  'Algae treatment system': [
    { desc: 'Automatic dosing unit', qty: '1', price: '380.00' },
    { desc: 'Chemical starter pack', qty: '1', price: '65.00' },
    { desc: 'Installation (2 hours)', qty: '2', price: '40.00' },
  ],
  'Heater replacement': [
    { desc: 'Pool heater element', qty: '1', price: '320.00' },
    { desc: 'Pipe fittings & sealant', qty: '1', price: '28.00' },
    { desc: 'Labour (1.5 hours)', qty: '1', price: '60.00' },
  ],
  'Lane rope replacement': [
    { desc: 'Lane rope (per lane)', qty: '8', price: '45.00' },
    { desc: 'End fittings (pair)', qty: '8', price: '8.00' },
    { desc: 'Labour (3 hours)', qty: '3', price: '40.00' },
  ],
  'Tile repair': [
    { desc: 'Replacement pool tiles', qty: '6', price: '18.00' },
    { desc: 'Tile adhesive & grout', qty: '1', price: '24.00' },
    { desc: 'Labour (3 hours)', qty: '3', price: '40.00' },
  ],
  'Filter replacement': [
    { desc: 'Sand filter cartridge', qty: 1, price: 180.0, total: 180.0 },
    { desc: 'Filter housing seal', qty: 2, price: 14.0, total: 28.0 },
    { desc: 'Labour (1.5 hours)', qty: 1, price: 72.0, total: 72.0 },
    { desc: 'Disposal fee', qty: 1, price: 20.0, total: 20.0 },
  ],
  'Lighting upgrade': [
    { desc: 'LED pool light unit', qty: 4, price: 120.0, total: 480.0 },
    { desc: 'Conduit & cabling', qty: 1, price: 85.0, total: 85.0 },
    { desc: 'Labour (4 hours)', qty: 4, price: 40.0, total: 160.0 },
  ],
  'Pump seal replacement': [
    { desc: 'Sand filter cartridge', qty: 1, price: 180.0, total: 180.0 },
    { desc: 'Filter housing seal', qty: 2, price: 14.0, total: 28.0 },
    { desc: 'Labour (1.5 hours)', qty: 1, price: 72.0, total: 72.0 },
    { desc: 'Disposal fee', qty: 1, price: 20.0, total: 20.0 },
  ],
  'Skimmer replacement': [
    { desc: 'Skimmer basket assembly', qty: 1, price: 95.0, total: 95.0 },
    { desc: 'Weir door', qty: 1, price: 22.0, total: 22.0 },
    { desc: 'Labour (2 hours)', qty: 2, price: 40.0, total: 80.0 },
  ],
  'Ladder replacement': [
    { desc: 'Sand filter cartridge', qty: 1, price: 180.0, total: 180.0 },
    { desc: 'Filter housing seal', qty: 2, price: 14.0, total: 28.0 },
    { desc: 'Labour (1.5 hours)', qty: 1, price: 72.0, total: 72.0 },
    { desc: 'Disposal fee', qty: 1, price: 20.0, total: 20.0 },
  ],
  'Cover replacement': [
    { desc: 'Pool safety cover', qty: 1, price: 680.0, total: 680.0 },
    { desc: 'Ratchet strap set', qty: 1, price: 45.0, total: 45.0 },
    { desc: 'Labour (3 hours)', qty: 3, price: 40.0, total: 120.0 },
  ],
};

export const INITIAL_QUOTES: IQuote[] = [
  {
    id: 1,
    customer: 'Miramar Hotel',
    pool: 'Main Pool',
    what: 'Pump replacement',
    reporter: 'Carlos Martínez',
    waiting: '2 days',
    status: 'To price',
    partNeeded: 'AstralPool Victoria Plus pump',
    howMany: 1,
    timeNeeded: '2 hours',
    howUrgent: 'Should be done soon',
    techNote: 'Bearing has failed. Still running but will seize within a few weeks.',
    techMessage: 'The pump motor is wearing out. Replacing it now avoids a breakdown in the middle of summer.',
    customerMessage:
      'The pump motor is wearing out. Replacing it now avoids a breakdown in the middle of summer.\n\nWe can carry out the work at a time that suits you. The job usually takes about two hours.',
    validFor: '14 days',
    canStartOn: '19/09/2026',
    subtotal: 340.0,
    vat: 71.4,
    totalAmount: 411.4,
    lines: [
      { desc: 'AstralPool Victoria Plus pump', qty: '1', price: '240.00' },
      { desc: 'Labour (2 hours)', qty: '2', price: '40.00' },
      { desc: 'Remove old pump', qty: '1', price: '20.00' },
    ],
  },
  {
    id: 2,
    customer: 'Ana Torres',
    pool: 'Family Pool',
    what: 'Algae treatment system',
    reporter: 'Javier Ruiz',
    waiting: '1 day',
    status: 'To price',
    partNeeded: 'Automatic dosing unit',
    howMany: 1,
    timeNeeded: '2 hours',
    howUrgent: 'Should be done soon',
    techNote: 'Recurring algae bloom despite regular chemical treatment.',
    techMessage:
      'Your pool keeps getting algae. Installing an automatic dosing system will keep it clean without manual treatment.',
    customerMessage:
      'Your pool keeps getting algae. Installing an automatic dosing system will keep it clean without manual treatment.',
    validFor: '14 days',
    canStartOn: '20/09/2026',
    lines: [
      { desc: 'Automatic dosing unit', qty: '1', price: '380.00' },
      { desc: 'Chemical starter pack', qty: '1', price: '65.00' },
      { desc: 'Installation (2 hours)', qty: '2', price: '40.00' },
    ],
  },
  {
    id: 3,
    customer: 'Hotel Castellana',
    pool: 'Spa Pool',
    what: 'Heater replacement',
    reporter: 'Elena Torres',
    waiting: '4 hours',
    status: 'To price',
    partNeeded: 'Pool heater element',
    howMany: 1,
    timeNeeded: '1.5 hours',
    howUrgent: 'Urgent',
    techNote: 'Heater element is burnt out. No repair possible.',
    techMessage: 'The heater element has failed completely and needs replacing.',
    customerMessage: 'The heater element has failed completely and needs replacing.',
    validFor: '14 days',
    canStartOn: '18/09/2026',
    lines: [
      { desc: 'Pool heater element', qty: '1', price: '320.00' },
      { desc: 'Pipe fittings & sealant', qty: '1', price: '28.00' },
      { desc: 'Labour (1.5 hours)', qty: '1', price: '60.00' },
    ],
  },
  {
    id: 4,
    customer: 'Club Náutico',
    pool: 'Training Pool',
    what: 'Lane rope replacement',
    reporter: 'Sofía Ramos',
    waiting: '3 days',
    status: 'To price',
    partNeeded: 'Lane ropes',
    howMany: 8,
    timeNeeded: '3 hours',
    howUrgent: 'Normal',
    techNote: 'Three lane ropes have snapped. Replacing all 8 recommended.',
    techMessage: 'Three lane ropes have broken and the rest are worn. We recommend replacing all eight now.',
    customerMessage: 'Three lane ropes have broken and the rest are worn. We recommend replacing all eight now.',
    validFor: '14 days',
    canStartOn: '22/09/2026',
    lines: [
      { desc: 'Lane rope (per lane)', qty: '8', price: '45.00' },
      { desc: 'End fittings (pair)', qty: '8', price: '8.00' },
      { desc: 'Labour (3 hours)', qty: '3', price: '40.00' },
    ],
  },
  {
    id: 5,
    customer: 'Pedro Sánchez',
    pool: 'Terrace Pool',
    what: 'Tile repair',
    reporter: 'Carlos Martínez',
    waiting: '5 days',
    status: 'To price',
    partNeeded: 'Replacement pool tiles',
    howMany: 6,
    timeNeeded: '3 hours',
    howUrgent: 'Normal',
    techNote: 'Cracked tiles on the pool edge — 6 tiles need replacing.',
    techMessage: 'Six tiles on the pool edge are cracked. We should replace them before they cause injury.',
    customerMessage: 'Six tiles on the pool edge are cracked. We should replace them before they cause injury.',
    validFor: '14 days',
    canStartOn: '25/09/2026',
    lines: [
      { desc: 'Replacement pool tiles', qty: '6', price: '18.00' },
      { desc: 'Tile adhesive & grout', qty: '1', price: '24.00' },
      { desc: 'Labour (3 hours)', qty: '3', price: '40.00' },
    ],
  },
  {
    id: 6,
    customer: 'Carmen Ruiz',
    pool: 'Garden Pool',
    what: 'Filter replacement',
    reporter: 'Javier Ruiz',
    waiting: '1 week',
    status: 'Sent to customer',
    amount: '€340',
    sentDate: '12 Aug 2026',
    expiresDate: '26 Aug 2026',
    viewedByCustomer: 'Yes, 13 Aug',
    customerMessage:
      'Your pool filter needs replacing. The current one is no longer effective and is reducing the circulation efficiency. We recommend replacing it now before it causes further issues.',
    subtotal: 280.0,
    vat: 58.8,
    totalAmount: 338.8,
    lines: [
      { desc: 'Sand filter cartridge', qty: 1, price: 180.0, total: 180.0 },
      { desc: 'Filter housing seal', qty: 2, price: 14.0, total: 28.0 },
      { desc: 'Labour (1.5 hours)', qty: 1, price: 72.0, total: 72.0 },
      { desc: 'Disposal fee', qty: 1, price: 20.0, total: 20.0 },
    ],
  },
  {
    id: 7,
    customer: 'Residencial Las Acacias',
    pool: 'Community Pool',
    what: 'Lighting upgrade',
    reporter: 'Elena Torres',
    waiting: '3 days',
    status: 'Sent to customer',
    amount: '€1,200',
    sentDate: '10 Aug 2026',
    expiresDate: '24 Aug 2026',
    viewedByCustomer: 'Yes, 11 Aug',
    customerMessage:
      'Upgrading underwater lights to energy-efficient LED fixtures. Provides better visibility and saves running costs.',
    subtotal: 725.0,
    vat: 152.25,
    totalAmount: 877.25,
    lines: [
      { desc: 'LED pool light unit', qty: 4, price: 120.0, total: 480.0 },
      { desc: 'Conduit & cabling', qty: 1, price: 85.0, total: 85.0 },
      { desc: 'Labour (4 hours)', qty: 4, price: 40.0, total: 160.0 },
    ],
  },
  {
    id: 8,
    customer: 'Isabel Castro',
    pool: 'Villa Sol Pool',
    what: 'Pump seal replacement',
    reporter: 'Carlos Martínez',
    waiting: '2 weeks',
    status: 'Accepted',
    amount: '€180',
    sentDate: '12 Aug 2026',
    expiresDate: '26 Aug 2026',
    viewedByCustomer: 'Yes, 13 Aug',
    customerMessage:
      'Your pool filter needs replacing. The current one is no longer effective and is reducing the circulation efficiency. We recommend replacing it now before it causes further issues.',
    subtotal: 280.0,
    vat: 58.8,
    totalAmount: 338.8,
    lines: [
      { desc: 'Sand filter cartridge', qty: 1, price: 180.0, total: 180.0 },
      { desc: 'Filter housing seal', qty: 2, price: 14.0, total: 28.0 },
      { desc: 'Labour (1.5 hours)', qty: 1, price: 72.0, total: 72.0 },
      { desc: 'Disposal fee', qty: 1, price: 20.0, total: 20.0 },
    ],
  },
  {
    id: 9,
    customer: 'Fernando Díaz',
    pool: 'Rooftop Pool',
    what: 'Skimmer replacement',
    reporter: 'Sofía Ramos',
    waiting: '10 days',
    status: 'Accepted',
    amount: '€260',
    sentDate: '5 Aug 2026',
    expiresDate: '19 Aug 2026',
    viewedByCustomer: 'Yes, 6 Aug',
    customerMessage: 'Skimmer basket and weir door replacement to ensure proper surface water skimming.',
    lines: [
      { desc: 'Skimmer basket assembly', qty: 1, price: 95.0, total: 95.0 },
      { desc: 'Weir door', qty: 1, price: 22.0, total: 22.0 },
      { desc: 'Labour (2 hours)', qty: 2, price: 40.0, total: 80.0 },
    ],
  },
  {
    id: 10,
    customer: 'Luis Gómez',
    pool: 'Community Pool',
    what: 'Ladder replacement',
    reporter: 'Javier Ruiz',
    waiting: '3 weeks',
    status: 'Turned down',
    amount: '€420',
    sentDate: '12 Aug 2026',
    expiresDate: '26 Aug 2026',
    viewedByCustomer: 'Yes, 13 Aug',
    customerMessage:
      'Your pool filter needs replacing. The current one is no longer effective and is reducing the circulation efficiency. We recommend replacing it now before it causes further issues.',
    subtotal: 280.0,
    vat: 58.8,
    totalAmount: 338.8,
    lines: [
      { desc: 'Sand filter cartridge', qty: 1, price: 180.0, total: 180.0 },
      { desc: 'Filter housing seal', qty: 2, price: 14.0, total: 28.0 },
      { desc: 'Labour (1.5 hours)', qty: 1, price: 72.0, total: 72.0 },
      { desc: 'Disposal fee', qty: 1, price: 20.0, total: 20.0 },
    ],
  },
  {
    id: 11,
    customer: 'Rosa Martín',
    pool: 'Garden Pool',
    what: 'Cover replacement',
    reporter: 'Elena Torres',
    waiting: '1 month',
    status: 'Turned down',
    amount: '€890',
    sentDate: '15 Jul 2026',
    expiresDate: '29 Jul 2026',
    viewedByCustomer: 'Yes, 16 Jul',
    customerMessage: 'Safety pool cover replacement and new ratchet strap set to secure the pool.',
    lines: [
      { desc: 'Pool safety cover', qty: 1, price: 680.0, total: 680.0 },
      { desc: 'Ratchet strap set', qty: 1, price: 45.0, total: 45.0 },
      { desc: 'Labour (3 hours)', qty: 3, price: 40.0, total: 120.0 },
    ],
  },
];

export const quotes = INITIAL_QUOTES;

let quotesStore: IQuote[] = [...INITIAL_QUOTES];

export const getQuotesList = (): IQuote[] => quotesStore;

export const getQuoteById = (id: number | string): IQuote | undefined => {
  return quotesStore.find((q) => String(q.id) === String(id));
};

export const updateQuoteInStore = (
  id: number | string,
  updatedData: Partial<IQuote>
): IQuote | undefined => {
  quotesStore = quotesStore.map((q) =>
    String(q.id) === String(id) ? { ...q, ...updatedData } : q
  );
  return getQuoteById(id);
};
