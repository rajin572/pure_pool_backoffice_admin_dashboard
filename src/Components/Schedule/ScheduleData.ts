export interface Reading {
  label: string; value: string; unit: string; goodFrom: number; goodTo: number
}

export interface Visit {
  id: string | number;
  time: string; customer: string; pool: string; address: string
  status: 'Scheduled' | 'In progress' | 'Done' | 'Skipped'
  access?: string; what?: string; officeNote?: string; phone?: string
  techInitials?: string; techName?: string
  arrivedAt?: string; leftAt?: string; photoCount?: number
  checked?: boolean; skipReason?: string
  readings?: Reading[]
}

export interface TechSchedule {
  name: string; area: string; done: number; total: number; visits: Visit[]
}

export const techSchedules: TechSchedule[] = [
  {
    name: 'Carlos Martínez', area: 'Madrid Norte', done: 5, total: 8,
    visits: [
      {
        id: 1, time: '09:00', customer: 'Juan Pérez', pool: 'Main Residence Pool',
        address: 'Calle del Pinar 12, Madrid Norte', status: 'Done',
        access: 'Gate code 4471.', what: 'Weekly maintenance',
        phone: '+34 622 111 222', arrivedAt: '09:02', leftAt: '09:52',
        photoCount: 4, checked: true, techInitials: 'CM', techName: 'Carlos Martínez',
        readings: [
          { label: 'pH', value: '7.4', unit: '', goodFrom: 7.2, goodTo: 7.6 },
          { label: 'Chlorine', value: '1.5', unit: 'ppm', goodFrom: 1.0, goodTo: 2.0 },
          { label: 'Alkalinity', value: '105', unit: 'ppm', goodFrom: 80, goodTo: 120 },
          { label: 'Temperature', value: '24', unit: '°C', goodFrom: 22, goodTo: 28 },
        ],
      },
      {
        id: 1, time: '09:50', customer: 'María López', pool: 'Villa Blanca Pool',
        address: 'Av. de la Montaña 5, Madrid Norte', status: 'Done',
        access: 'Ring bell — María usually answers.', what: 'Weekly maintenance + filter check',
        phone: '+34 611 333 444', arrivedAt: '09:55', leftAt: '10:55',
        photoCount: 5, checked: false, techInitials: 'CM', techName: 'Carlos Martínez',
        readings: [
          { label: 'pH', value: '7.8', unit: '', goodFrom: 7.2, goodTo: 7.6 },
          { label: 'Chlorine', value: '0.8', unit: 'ppm', goodFrom: 1.0, goodTo: 2.0 },
          { label: 'Alkalinity', value: '98', unit: 'ppm', goodFrom: 80, goodTo: 120 },
          { label: 'Temperature', value: '25', unit: '°C', goodFrom: 22, goodTo: 28 },
        ],
      },
      {
        id: 1, time: '11:40', customer: 'Carmen Ruiz', pool: 'Garden Pool',
        address: 'Calle Robles 15, Pozuelo', status: 'In progress',
        access: 'Side gate, key with neighbour at no. 13.', what: 'Weekly maintenance',
        phone: '+34 633 555 666', techInitials: 'CM', techName: 'Carlos Martínez',
      },
      {
        id: 1, time: '12:30', customer: 'Miramar Hotel', pool: 'Main Pool',
        address: 'Carretera de la Sierra 3, Madrid', status: 'Scheduled',
        access: 'Gate code 4471. Ask for Manuel at reception.',
        what: 'Weekly maintenance\nFilter backwash and water balance',
        officeNote: "They've mentioned the water looks cloudy in the mornings. Worth a look.",
        phone: '+34 915 234 567', techInitials: 'CM', techName: 'Carlos Martínez',
      },
      {
        id: 1, time: '14:00', customer: 'Pedro Sánchez', pool: 'Terrace Pool',
        address: 'Calle Mayor 88, Madrid Centro', status: 'Scheduled',
        access: 'Doorbell, ask for Pedro.', what: 'Weekly maintenance',
        phone: '+34 644 777 888', techInitials: 'CM', techName: 'Carlos Martínez',
      },
    ],
  },
  {
    name: 'Javier Ruiz', area: 'Madrid Sur', done: 4, total: 7,
    visits: [
      {
        id: 1, time: '08:30', customer: 'Ana Torres', pool: 'Family Pool',
        address: 'Calle Robles 15, Majadahonda', status: 'Done',
        access: 'Gate code 9921.', what: 'Weekly maintenance',
        phone: '+34 612 999 000', arrivedAt: '08:32', leftAt: '09:28',
        photoCount: 4, checked: true, techInitials: 'JR', techName: 'Javier Ruiz',
        readings: [
          { label: 'pH', value: '7.3', unit: '', goodFrom: 7.2, goodTo: 7.6 },
          { label: 'Chlorine', value: '1.6', unit: 'ppm', goodFrom: 1.0, goodTo: 2.0 },
          { label: 'Alkalinity', value: '102', unit: 'ppm', goodFrom: 80, goodTo: 120 },
          { label: 'Temperature', value: '23', unit: '°C', goodFrom: 22, goodTo: 28 },
        ],
      },
      {
        id: 1, time: '10:00', customer: 'Luis Gómez', pool: 'Community Pool',
        address: 'Av. Olivos 44, Getafe', status: 'Done',
        phone: '+34 655 111 000', arrivedAt: '10:05', leftAt: '11:10',
        photoCount: 3, checked: false, techInitials: 'JR', techName: 'Javier Ruiz',
        readings: [
          { label: 'pH', value: '7.5', unit: '', goodFrom: 7.2, goodTo: 7.6 },
          { label: 'Chlorine', value: '1.3', unit: 'ppm', goodFrom: 1.0, goodTo: 2.0 },
          { label: 'Alkalinity', value: '88', unit: 'ppm', goodFrom: 80, goodTo: 120 },
          { label: 'Temperature', value: '22', unit: '°C', goodFrom: 22, goodTo: 28 },
        ],
      },
      {
        id: 1, time: '11:30', customer: 'Rosa Martín', pool: 'Garden Pool',
        address: 'Calle Girasol 3, Madrid Sur', status: 'Skipped',
        phone: '+34 611 000 222', techInitials: 'JR', techName: 'Javier Ruiz',
        skipReason: "Couldn't get in — gate code didn't work. Called customer, no answer. Left a card.",
      },
      {
        id: 1, time: '13:00', customer: 'Club Deportivo Sur', pool: 'Olympic Pool',
        address: 'Puerto Deportivo 1, Getafe', status: 'Done',
        phone: '+34 916 333 444', arrivedAt: '13:02', leftAt: '14:30',
        photoCount: 6, checked: false, techInitials: 'JR', techName: 'Javier Ruiz',
        readings: [
          { label: 'pH', value: '7.6', unit: '', goodFrom: 7.2, goodTo: 7.6 },
          { label: 'Chlorine', value: '2.1', unit: 'ppm', goodFrom: 1.0, goodTo: 2.0 },
          { label: 'Alkalinity', value: '115', unit: 'ppm', goodFrom: 80, goodTo: 120 },
          { label: 'Temperature', value: '24', unit: '°C', goodFrom: 22, goodTo: 28 },
        ],
      },
      {
        id: 1, time: '15:00', customer: 'Fernando Díaz', pool: 'Rooftop Pool',
        address: 'Gran Vía 110, Madrid Centro', status: 'Scheduled',
        access: 'Building concierge — show ID.', what: 'Weekly maintenance',
        phone: '+34 666 444 555', techInitials: 'JR', techName: 'Javier Ruiz',
      },
    ],
  },
  {
    name: 'Elena Torres', area: 'Madrid Oeste', done: 3, total: 5,
    visits: [
      {
        id: 1, time: '09:00', customer: 'Isabel Castro', pool: 'Villa Sol Pool',
        address: 'Calle del Sol 8, Las Rozas', status: 'Done',
        phone: '+34 611 000 111', arrivedAt: '09:05', leftAt: '10:05',
        photoCount: 3, checked: true, techInitials: 'ET', techName: 'Elena Torres',
        readings: [
          { label: 'pH', value: '7.4', unit: '', goodFrom: 7.2, goodTo: 7.6 },
          { label: 'Chlorine', value: '1.4', unit: 'ppm', goodFrom: 1.0, goodTo: 2.0 },
          { label: 'Alkalinity', value: '100', unit: 'ppm', goodFrom: 80, goodTo: 120 },
          { label: 'Temperature', value: '26', unit: '°C', goodFrom: 22, goodTo: 28 },
        ],
      },
      {
        id: 1, time: '10:30', customer: 'Hotel Castellana', pool: 'Spa Pool',
        address: 'Paseo de la Castellana 200, Madrid', status: 'Done',
        phone: '+34 914 555 666', arrivedAt: '10:32', leftAt: '10:57',
        photoCount: 2, checked: false, techInitials: 'ET', techName: 'Elena Torres',
        readings: [
          { label: 'pH', value: '7.2', unit: '', goodFrom: 7.2, goodTo: 7.6 },
          { label: 'Chlorine', value: '1.8', unit: 'ppm', goodFrom: 1.0, goodTo: 2.0 },
          { label: 'Alkalinity', value: '95', unit: 'ppm', goodFrom: 80, goodTo: 120 },
          { label: 'Temperature', value: '35', unit: '°C', goodFrom: 22, goodTo: 28 },
        ],
      },
      {
        id: 1, time: '12:00', customer: 'Club Náutico', pool: 'Training Pool',
        address: 'Puerto Deportivo 1, Madrid Sur', status: 'Done',
        phone: '+34 916 777 888', arrivedAt: '12:03', leftAt: '14:10',
        photoCount: 6, checked: true, techInitials: 'ET', techName: 'Elena Torres',
        readings: [
          { label: 'pH', value: '7.5', unit: '', goodFrom: 7.2, goodTo: 7.6 },
          { label: 'Chlorine', value: '1.5', unit: 'ppm', goodFrom: 1.0, goodTo: 2.0 },
          { label: 'Alkalinity', value: '110', unit: 'ppm', goodFrom: 80, goodTo: 120 },
          { label: 'Temperature', value: '27', unit: '°C', goodFrom: 22, goodTo: 28 },
        ],
      },
      {
        id: 1, time: '14:30', customer: 'Residencia Los Pinos', pool: 'Community Pool',
        address: 'Av. Los Pinos 22, Madrid Oeste', status: 'Scheduled',
        access: 'Contact manager Ramón on arrival.', what: 'Bi-weekly maintenance',
        phone: '+34 916 111 222', techInitials: 'ET', techName: 'Elena Torres',
      },
    ],
  },
]

export const unassigned = [
  { title: 'Green water — Ana Torres', address: 'Family Pool, Calle Robles 15' },
  { title: 'Pump replacement — Miramar Hotel', address: 'Main Pool, Paseo de la Castellana 200' },
  { title: 'General cleaning — Villa Sol', address: 'Garden Pool, Calle del Sol 8' },
  { title: 'pH imbalance — Residencial Las Acacias', address: 'Community Pool, Av. Las Acacias 44' },
  { title: 'Heater not working — Club Náutico', address: 'Training Pool, Puerto Deportivo 1' },
]

export const NEW_JOB_POOLS = [
  { customer: 'Miramar Hotel',    pool: 'Los Olivos Pool',     address: 'Calle Olivos 12, Madrid Centro' },
  { customer: 'Miramar Hotel',    pool: 'Terraza Pool',         address: 'Calle Olivos 12, Madrid Centro (roof)' },
  { customer: 'Ana Torres',       pool: 'Family Pool',          address: 'Calle Robles 15, Majadahonda' },
  { customer: 'Ana Torres',       pool: 'Garden Pool',          address: 'Calle Robles 15, Majadahonda (back garden)' },
  { customer: 'Club Náutico',     pool: 'Main Pool',            address: 'Av. del Puerto 8, Getafe' },
  { customer: 'Hotel Castellana', pool: 'Outdoor Pool',         address: 'Paseo Castellana 200, Madrid Centro' },
  { customer: 'Carmen Ruiz',      pool: 'Villa Blanca',         address: 'Calle Pinos 7, Pozuelo' },
  { customer: 'Pedro Sánchez',    pool: 'Home Pool',            address: 'Calle Jardines 3, Madrid Centro' },
  { customer: 'Residencial Las Acacias', pool: 'Community Pool A', address: 'Av. Las Acacias 44, Madrid Norte' },
  { customer: 'Residencial Las Acacias', pool: 'Community Pool B', address: 'Av. Las Acacias 44, Madrid Norte (south)' },
  { customer: 'Isabel Castro',    pool: 'Garden Pool',          address: 'Calle Rosal 9, Las Rozas' },
  { customer: 'Fernando Díaz',    pool: 'Rooftop Pool',         address: 'Calle Mayor 12, Madrid Centro' },
  { customer: 'Club Deportivo Sur', pool: 'Training Pool',      address: 'Calle Deportiva 5, Madrid Sur' },
  { customer: 'Club Deportivo Sur', pool: 'Leisure Pool',       address: 'Calle Deportiva 5, Madrid Sur (indoor)' },
]

export const JOB_TYPES = ['Maintenance', 'Chemical treatment', 'Equipment repair', 'Algae treatment', 'Inspection']
export const URGENCY = ['Normal', 'Urgent', 'Emergency']

export const NJ_TECHS = [
  { id: 1, name: 'Carlos Martínez', area: 'Madrid Norte', done: 5, total: 8,  km: 2.1,  available: true, suggested: true },
  { id: 2, name: 'Javier Ruiz',     area: 'Madrid Sur',   done: 4, total: 7,  km: 5.4,  available: true, suggested: false },
  { id: 3, name: 'Elena Torres',    area: 'Madrid Oeste', done: 3, total: 5,  km: 8.2,  available: true, suggested: false },
  { id: 4, name: 'Sofía Ramos',     area: 'Madrid Norte', done: 4, total: 9,  km: 12.1, available: true, suggested: false },
  { id: 5, name: 'Miguel Santos',   area: 'Madrid Este',  done: 0, total: 6,  km: 14.8, available: false, suggested: false },
  { id: 6, name: 'David Navarro',   area: 'Madrid Centro', done: 6, total: 6, km: 32.0, available: true, suggested: false },
]

