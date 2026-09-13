import { ISignup, IPoolDetails } from '@/types';

export function countMissingFields(pool: IPoolDetails): number {
  let count = 0;
  if (!pool.size || pool.size.trim() === '') count++;
  if (!pool.dimensions || pool.dimensions.trim() === '') count++;
  if (!pool.waterType || pool.waterType.trim() === '') count++;
  if (!pool.surface || pool.surface.trim() === '' || pool.surface === '— select —') count++;
  if (!pool.shape || pool.shape.trim() === '') count++;
  if (!pool.access || pool.access.trim() === '') count++;
  return count;
}

export const INITIAL_SIGNUPS: ISignup[] = [
  {
    id: 1,
    name: 'Elena Marín',
    email: 'elena.marin@gmail.com',
    phone: '+34 622 345 678',
    signedUpDate: '21/08/2026',
    waitingDays: '3 days',
    emailConfirmed: true,
    status: 'Waiting',
    pool: {
      address: 'Calle Robles 15, Majadahonda',
      type: 'Residential',
      size: '',
      dimensions: '8 × 4 × 1.5 m',
      waterType: 'Saltwater',
      surface: '',
      shape: 'Rectangular',
      access: 'Gate code 4471, dog in the garden',
    },
  },
  {
    id: 2,
    name: 'Roberto Navarro',
    email: 'r.navarro@hotmail.com',
    phone: '+34 611 234 567',
    signedUpDate: '20/08/2026',
    waitingDays: '4 days',
    emailConfirmed: true,
    status: 'Waiting',
    pool: {
      address: 'Av. Constitución 34, Alcobendas',
      type: 'Residential',
      size: '25m²',
      dimensions: '5 × 3 × 1.4 m',
      waterType: 'Chlorine',
      surface: '',
      shape: '',
      access: '',
    },
  },
  {
    id: 3,
    name: 'Lucía Fernández',
    email: 'lucia.fdez@empresa.es',
    phone: '+34 655 432 109',
    signedUpDate: '23/08/2026',
    waitingDays: '1 day',
    emailConfirmed: true,
    status: 'Waiting',
    pool: {
      address: 'Calle Mayor 12, Pozuelo',
      type: 'Residential',
      size: '32m²',
      dimensions: '8 × 4 × 1.6 m',
      waterType: 'Saltwater',
      surface: 'Tiles',
      shape: 'Rectangular',
      access: 'Direct access from side gate',
    },
  },
  {
    id: 4,
    name: 'Alejandro Torres',
    email: 'alex.torres@gmail.com',
    phone: '+34 677 890 123',
    signedUpDate: '24/08/2026',
    waitingDays: 'Today',
    emailConfirmed: true,
    status: 'Waiting',
    pool: {
      address: 'Paseo de la Castellana 120, Madrid',
      type: 'Residential',
      size: '18m²',
      dimensions: '6 × 3 × 1.2 m',
      waterType: 'Chlorine',
      surface: 'Liner',
      shape: 'Square',
      access: 'Ring bell 2B',
    },
  },
  {
    id: 5,
    name: 'Carmen Blanco',
    email: 'carmen.blanco@outlook.com',
    phone: '+34 699 112 233',
    signedUpDate: '23/08/2026',
    waitingDays: '1 day',
    emailConfirmed: true,
    status: 'Waiting',
    pool: {
      address: 'Calle Olivo 8, Las Rozas',
      type: 'Residential',
      size: '',
      dimensions: '7 × 3.5 × 1.5 m',
      waterType: 'Saltwater',
      surface: 'Fiberglass',
      shape: 'Oval',
      access: 'Gate unlocked during mornings',
    },
  },
  {
    id: 6,
    name: 'Jorge Morales',
    email: 'jmorales@gmail.com',
    phone: '+34 644 556 677',
    signedUpDate: '24/08/2026',
    waitingDays: 'Today',
    emailConfirmed: true,
    status: 'Waiting',
    pool: {
      address: 'Camino Real 45, Boadilla',
      type: 'Residential',
      size: '40m²',
      dimensions: '10 × 4 × 1.8 m',
      waterType: 'Saltwater',
      surface: 'Tiles',
      shape: 'Rectangular',
      access: 'Key in lockbox by the garage',
    },
  },
  {
    id: 7,
    name: 'María Castillo',
    email: 'maria.castillo@gmail.com',
    phone: '+34 633 789 012',
    signedUpDate: '10/08/2026',
    waitingDays: '14 days',
    emailConfirmed: true,
    status: 'Approved',
    pool: {
      address: 'Calle Pinar 22, Torrelodones',
      type: 'Residential',
      size: '28m²',
      dimensions: '7 × 4 × 1.5 m',
      waterType: 'Chlorine',
      surface: 'Tiles',
      shape: 'Rectangular',
      access: 'Standard side entrance',
    },
  },
  {
    id: 8,
    name: 'Pablo Hernández',
    email: 'pabloh@empresa.es',
    phone: '+34 622 998 877',
    signedUpDate: '18/08/2026',
    waitingDays: '6 days',
    emailConfirmed: true,
    status: 'Turned down',
    turnDownReason: 'Outside service coverage area',
    pool: {
      address: 'Carretera de Toledo Km 18, Getafe',
      type: 'Commercial',
      size: '50m²',
      dimensions: '12 × 5 × 2.0 m',
      waterType: 'Chlorine',
      surface: 'Painted concrete',
      shape: 'Rectangular',
      access: 'Security checkpoint at entrance',
    },
  },
];

const STORAGE_KEY = 'purepool_signups_store';

function loadStore(): ISignup[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch {
    // ignore
  }
  return [...INITIAL_SIGNUPS];
}

function saveStore(store: ISignup[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}

export const getSignupsList = (): ISignup[] => loadStore();

export const getSignupById = (id: number | string): ISignup | undefined => {
  return loadStore().find((s) => String(s.id) === String(id));
};

export const updateSignupInStore = (
  id: number | string,
  updatedData: Partial<ISignup>
): ISignup | undefined => {
  const current = loadStore();
  const updated = current.map((s) => {
    if (String(s.id) === String(id)) {
      return {
        ...s,
        ...updatedData,
        pool: updatedData.pool ? { ...s.pool, ...updatedData.pool } : s.pool,
      };
    }
    return s;
  });
  saveStore(updated);
  return updated.find((s) => String(s.id) === String(id));
};
