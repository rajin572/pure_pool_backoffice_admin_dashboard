// Photo sets keyed by quote id — placeholder colours stand in for real field photos
export const QUOTE_PHOTOS: Record<number, { bg: string; label: string }[]> = {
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
  6: [{ bg: '#1E2830', label: 'Filter housing' }, { bg: '#28201E', label: 'Cartridge worn' }],
  7: [{ bg: '#101828', label: 'Lighting unit' }, { bg: '#182010', label: 'Conduit run' }],
  8: [{ bg: '#2A1810', label: 'Pump seal leak' }, { bg: '#10201A', label: 'Seal face' }],
  9: [{ bg: '#182028', label: 'Skimmer basket' }, { bg: '#20180E', label: 'Weir door' }],
  10: [{ bg: '#101820', label: 'Ladder bracket' }, { bg: '#201010', label: 'Corroded bolt' }],
  11: [{ bg: '#181020', label: 'Cover edge tear' }, { bg: '#101E18', label: 'Ratchet strap' }],
}

export const quotes = [
  { id: 1, customer: 'Miramar Hotel', pool: 'Main Pool', what: 'Pump replacement', reporter: 'Carlos Martínez', waiting: '2 days', status: 'To price', techNote: 'Bearing has failed. Still running but will seize within a few weeks.', techMessage: 'The pump motor is wearing out. Replacing it now avoids a breakdown in the middle of summer.' },
  { id: 2, customer: 'Ana Torres', pool: 'Family Pool', what: 'Algae treatment system', reporter: 'Javier Ruiz', waiting: '1 day', status: 'To price', techNote: 'Recurring algae bloom despite regular chemical treatment.', techMessage: 'Your pool keeps getting algae. Installing an automatic dosing system will keep it clean without manual treatment.' },
  { id: 3, customer: 'Hotel Castellana', pool: 'Spa Pool', what: 'Heater replacement', reporter: 'Elena Torres', waiting: '4 hours', status: 'To price', techNote: 'Heater element is burnt out. No repair possible.', techMessage: 'The heater element has failed completely and needs replacing.' },
  { id: 4, customer: 'Club Náutico', pool: 'Training Pool', what: 'Lane rope replacement', reporter: 'Sofía Ramos', waiting: '3 days', status: 'To price', techNote: 'Three lane ropes have snapped. Replacing all 8 recommended.', techMessage: 'Three lane ropes have broken and the rest are worn. We recommend replacing all eight now.' },
  { id: 5, customer: 'Pedro Sánchez', pool: 'Terrace Pool', what: 'Tile repair', reporter: 'Carlos Martínez', waiting: '5 days', status: 'To price', techNote: 'Cracked tiles on the pool edge — 6 tiles need replacing.', techMessage: 'Six tiles on the pool edge are cracked. We should replace them before they cause injury.' },
  { id: 6, customer: 'Carmen Ruiz', pool: 'Garden Pool', what: 'Filter replacement', reporter: 'Javier Ruiz', waiting: '1 week', status: 'Sent to customer', amount: '€340', techNote: '', techMessage: '' },
  { id: 7, customer: 'Residencial Las Acacias', pool: 'Community Pool', what: 'Lighting upgrade', reporter: 'Elena Torres', waiting: '3 days', status: 'Sent to customer', amount: '€1,200', techNote: '', techMessage: '' },
  { id: 8, customer: 'Isabel Castro', pool: 'Villa Sol Pool', what: 'Pump seal replacement', reporter: 'Carlos Martínez', waiting: '2 weeks', status: 'Accepted', amount: '€180', techNote: '', techMessage: '' },
  { id: 9, customer: 'Fernando Díaz', pool: 'Rooftop Pool', what: 'Skimmer replacement', reporter: 'Sofía Ramos', waiting: '10 days', status: 'Accepted', amount: '€260', techNote: '', techMessage: '' },
  { id: 10, customer: 'Luis Gómez', pool: 'Community Pool', what: 'Ladder replacement', reporter: 'Javier Ruiz', waiting: '3 weeks', status: 'Turned down', amount: '€420', techNote: '', techMessage: '' },
  { id: 11, customer: 'Rosa Martín', pool: 'Garden Pool', what: 'Cover replacement', reporter: 'Elena Torres', waiting: '1 month', status: 'Turned down', amount: '€890', techNote: '', techMessage: '' },
]

export const DEFAULT_LINES: Record<string, { desc: string; qty: string; price: string }[]> = {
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
    { desc: 'Sand filter cartridge', qty: '1', price: '180.00' },
    { desc: 'Filter housing seal', qty: '2', price: '14.00' },
    { desc: 'Labour (1.5 hours)', qty: '1', price: '60.00' },
  ],
  'Lighting upgrade': [
    { desc: 'LED pool light unit', qty: '4', price: '120.00' },
    { desc: 'Conduit & cabling', qty: '1', price: '85.00' },
    { desc: 'Labour (4 hours)', qty: '4', price: '40.00' },
  ],
  'Pump seal replacement': [
    { desc: 'Mechanical seal kit', qty: '1', price: '45.00' },
    { desc: 'O-ring set', qty: '1', price: '12.00' },
    { desc: 'Labour (1 hour)', qty: '1', price: '40.00' },
  ],
  'Skimmer replacement': [
    { desc: 'Skimmer basket assembly', qty: '1', price: '95.00' },
    { desc: 'Weir door', qty: '1', price: '22.00' },
    { desc: 'Labour (2 hours)', qty: '2', price: '40.00' },
  ],
  'Ladder replacement': [
    { desc: 'Stainless steel ladder', qty: '1', price: '220.00' },
    { desc: 'Anchor bolts & brackets', qty: '1', price: '35.00' },
    { desc: 'Labour (2 hours)', qty: '2', price: '40.00' },
  ],
  'Cover replacement': [
    { desc: 'Pool safety cover', qty: '1', price: '680.00' },
    { desc: 'Ratchet strap set', qty: '1', price: '45.00' },
    { desc: 'Labour (3 hours)', qty: '3', price: '40.00' },
  ],
}
