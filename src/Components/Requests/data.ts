import { IRequestData } from '@/types/requests.type';

export const DUMMY_REQUESTS: IRequestData[] = [
  {
    id: 1,
    customer: 'Miramar Hotel',
    pool: 'Main Pool',
    type: 'Equipment broken',
    urgency: 'urgent',
    age: '2 days',
    status: 'New',
    customerNote: "The pump is making a grinding noise and isn't pulling water. Could someone come look at it?",
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
  {
    id: 2,
    customer: 'Ana Torres',
    pool: 'Family Pool',
    type: 'Water problem',
    urgency: 'normal',
    age: '4 hours',
    status: 'New',
    customerNote: 'The water has turned cloudy over the weekend. Needs chemical balance check.',
    photos: ['Photo 1', 'Photo 2'],
  },
  {
    id: 3,
    customer: 'Villa Sol',
    pool: 'Garden Pool',
    type: 'Cleaning',
    urgency: 'normal',
    age: '1 day',
    status: 'New',
    customerNote: "Heavy leaves and debris after yesterday's storm.",
    photos: ['Photo 1'],
  },
  {
    id: 4,
    customer: 'José Ramírez',
    pool: 'Terrace Pool',
    type: 'General question',
    urgency: 'low',
    age: '3 hours',
    status: 'New',
    customerNote: 'Inquiring about winterization schedule and options.',
    photos: [],
  },
  {
    id: 5,
    customer: 'Residencial Las Acacias',
    pool: 'Community Pool',
    type: 'Emergency',
    urgency: 'emergency',
    age: '22 min',
    status: 'New',
    customerNote: 'Water leak detected near the main valve room. Water level dropping fast.',
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
  {
    id: 6,
    customer: 'Club Náutico',
    pool: 'Training Pool',
    type: 'Equipment broken',
    urgency: 'urgent',
    age: '5 hours',
    status: 'Assigned',
    technician: 'Carlos Martínez',
    technicianAvatar: 'CM',
    scheduledFor: 'Tomorrow, 26 August · 09:00',
    assignedBy: 'Laura García',
    assignedTimeAgo: '5 hours ago',
    customerNote: "The pump is making a grinding noise and isn't pulling water. Could someone come look at it?",
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
  {
    id: 7,
    customer: 'Urbanización El Bosque',
    pool: 'Olympic Pool',
    type: 'Green water',
    urgency: 'normal',
    age: '1 day',
    status: 'Assigned',
    technician: 'Javier Ruiz',
    technicianAvatar: 'JR',
    scheduledFor: 'Today, 15:30',
    assignedBy: 'Laura García',
    assignedTimeAgo: '1 day ago',
    customerNote: 'Algae bloom in the shallow section despite chlorine tabs.',
    photos: ['Photo 1', 'Photo 2'],
  },
  {
    id: 8,
    customer: 'Hotel Castellana',
    pool: 'Spa Pool',
    type: 'Cleaning',
    urgency: 'normal',
    age: '1 day',
    status: 'In progress',
    technician: 'Carlos Martínez',
    technicianAvatar: 'CM',
    startedAt: 'Today, 10:15 · 45 minutes ago',
    customerNote: 'Regular scheduled cleaning requested.',
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
  {
    id: 9,
    customer: 'Isabel Castro',
    pool: 'Villa Sol Pool',
    type: 'Equipment broken',
    urgency: 'urgent',
    age: '3 days',
    status: 'Done',
    technician: 'Carlos Martínez',
    technicianAvatar: 'CM',
    completedBy: 'Carlos Martínez',
    visitSummary: 'Arrived 09:30 · Left 10:15 · 45 minutes',
    whatWasDone: 'Pump bearing replaced. Tested and running quietly.',
    customerNote: 'The pump stopped working entirely. Water not circulating.',
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
];

let requestsStore: IRequestData[] = [...DUMMY_REQUESTS];

export const getRequestsList = (): IRequestData[] => requestsStore;

export const getRequestById = (id: number | string): IRequestData | undefined => {
  return requestsStore.find((r) => String(r.id) === String(id));
};

export const updateRequestInStore = (
  id: number | string,
  updatedData: Partial<IRequestData>
): IRequestData | undefined => {
  requestsStore = requestsStore.map((r) =>
    String(r.id) === String(id) ? { ...r, ...updatedData } : r
  );
  return getRequestById(id);
};

