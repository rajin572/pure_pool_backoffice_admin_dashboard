import {
  IPlanItem,
  ILabourRate,
  IPartItem,
  IEquipmentItem,
  IChemicalItem,
  IWaterRangeItem,
  IVisitChecklistItem,
} from '@/types';

export const INITIAL_PLANS: IPlanItem[] = [
  {
    _id: 'plan-1',
    name: 'Essential',
    pricePerYear: 880,
    visitsIncluded: 'Every two weeks',
    isActive: true,
  },
  {
    _id: 'plan-2',
    name: 'Pro',
    pricePerYear: 2640,
    visitsIncluded: 'Every week',
    isActive: true,
  },
  {
    _id: 'plan-3',
    name: 'Elite',
    pricePerYear: 4400,
    visitsIncluded: 'Every week + priority',
    isActive: true,
  },
];

export const INITIAL_LABOUR_RATE: ILabourRate = {
  ratePerHour: 40.0,
  currency: '€',
};

export const INITIAL_PARTS: IPartItem[] = [
  {
    _id: 'part-1',
    name: 'Filter cartridge',
    type: 'Filter',
    usualPrice: 96.0,
    isActive: true,
  },
  {
    _id: 'part-2',
    name: 'Skimmer basket',
    type: 'Cleaning',
    usualPrice: 18.0,
    isActive: true,
  },
  {
    _id: 'part-3',
    name: 'Pump seal',
    type: 'Pump',
    usualPrice: 34.0,
    isActive: true,
  },
  {
    _id: 'part-4',
    name: 'Chlorinator cell',
    type: 'Chlorinator',
    usualPrice: 280.0,
    isActive: true,
  },
];

export const INITIAL_EQUIPMENT_TYPES: IEquipmentItem[] = [
  { _id: 'eq-type-1', name: 'Pump', category: 'type', isActive: true },
  { _id: 'eq-type-2', name: 'Filter', category: 'type', isActive: true },
  { _id: 'eq-type-3', name: 'Chlorinator', category: 'type', isActive: true },
  { _id: 'eq-type-4', name: 'Heat pump', category: 'type', isActive: true },
  { _id: 'eq-type-5', name: 'Lighting', category: 'type', isActive: true },
  { _id: 'eq-type-6', name: 'Control panel', category: 'type', isActive: true },
  { _id: 'eq-type-7', name: 'Dosing system', category: 'type', isActive: true },
];

export const INITIAL_EQUIPMENT_BRANDS: IEquipmentItem[] = [
  { _id: 'eq-brand-1', name: 'AstralPool', category: 'brand', isActive: true },
  { _id: 'eq-brand-2', name: 'Zodiac', category: 'brand', isActive: true },
  { _id: 'eq-brand-3', name: 'Hayward', category: 'brand', isActive: true },
  { _id: 'eq-brand-4', name: 'Pentair', category: 'brand', isActive: true },
  { _id: 'eq-brand-5', name: 'BWT', category: 'brand', isActive: true },
];

export const INITIAL_CHEMICALS: IChemicalItem[] = [
  {
    _id: 'chem-1',
    name: 'Chlorine',
    unit: 'kg',
    usualAmount: 1,
    isActive: true,
  },
  {
    _id: 'chem-2',
    name: 'pH reducer',
    unit: 'kg',
    usualAmount: 0.5,
    isActive: true,
  },
  {
    _id: 'chem-3',
    name: 'pH increaser',
    unit: 'kg',
    usualAmount: 0.5,
    isActive: true,
  },
  {
    _id: 'chem-4',
    name: 'Algaecide',
    unit: 'L',
    usualAmount: 0.5,
    isActive: true,
  },
  {
    _id: 'chem-5',
    name: 'Flocculant',
    unit: 'L',
    usualAmount: 0.5,
    isActive: true,
  },
  {
    _id: 'chem-6',
    name: 'Salt',
    unit: 'kg',
    usualAmount: 25,
    isActive: true,
  },
  {
    _id: 'chem-7',
    name: 'Stabiliser',
    unit: 'kg',
    usualAmount: 1,
    isActive: true,
  },
];

export const INITIAL_WATER_RANGES: IWaterRangeItem[] = [
  {
    _id: 'wr-1',
    reading: 'pH',
    unit: '—',
    lowest: 6.8,
    goodFrom: 7.2,
    goodTo: 7.6,
    highest: 8.2,
  },
  {
    _id: 'wr-2',
    reading: 'Chlorine',
    unit: 'ppm',
    lowest: 0,
    goodFrom: 1,
    goodTo: 2,
    highest: 5,
  },
  {
    _id: 'wr-3',
    reading: 'Alkalinity',
    unit: 'ppm',
    lowest: 40,
    goodFrom: 80,
    goodTo: 120,
    highest: 200,
  },
  {
    _id: 'wr-4',
    reading: 'Temperature',
    unit: '°C',
    lowest: 5,
    goodFrom: 22,
    goodTo: 28,
    highest: 40,
  },
];

export const INITIAL_CHECKLIST: IVisitChecklistItem[] = [
  {
    _id: 'chk-1',
    description: 'Skim the surface',
    order: 1,
    isActive: true,
  },
  {
    _id: 'chk-2',
    description: 'Brush the walls',
    order: 2,
    isActive: true,
  },
  {
    _id: 'chk-3',
    description: 'Vacuum the floor',
    order: 3,
    isActive: true,
  },
  {
    _id: 'chk-4',
    description: 'Empty the baskets',
    order: 4,
    isActive: true,
  },
  {
    _id: 'chk-5',
    description: 'Clean the filter',
    order: 5,
    isActive: true,
  },
  {
    _id: 'chk-6',
    description: 'Backwash',
    order: 6,
    isActive: true,
  },
  {
    _id: 'chk-7',
    description: 'Top up the water',
    order: 7,
    isActive: true,
  },
];

