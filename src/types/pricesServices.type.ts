export interface IPlanItem {
  _id: string;
  name: string;
  pricePerYear: number;
  visitsIncluded: string;
  isActive: boolean;
}

export interface ICreatePlanPayload {
  name: string;
  pricePerYear: number;
  visitsIncluded: string;
  isActive?: boolean;
}

export interface IUpdatePlanPayload {
  name?: string;
  pricePerYear?: number;
  visitsIncluded?: string;
  isActive?: boolean;
}

export interface ILabourRate {
  ratePerHour: number;
  currency: string;
}

export interface IUpdateLabourRatePayload {
  ratePerHour: number;
}

export interface IPartItem {
  _id: string;
  name: string;
  type: string;
  usualPrice: number;
  isActive: boolean;
}

export interface ICreatePartPayload {
  name: string;
  type: string;
  usualPrice: number;
  isActive?: boolean;
}

export interface IUpdatePartPayload {
  name?: string;
  type?: string;
  usualPrice?: number;
  isActive?: boolean;
}

export type EquipmentCategory = "type" | "brand";

export interface IEquipmentItem {
  _id: string;
  name: string;
  category: EquipmentCategory;
  isActive: boolean;
}

export interface ICreateEquipmentPayload {
  name: string;
  category: EquipmentCategory;
  isActive?: boolean;
}

export interface IUpdateEquipmentPayload {
  name?: string;
  isActive?: boolean;
}

export type ChemicalUnit = "kg" | "L" | "g" | "ml";

export interface IChemicalItem {
  _id: string;
  name: string;
  unit: ChemicalUnit;
  usualAmount: number;
  isActive: boolean;
}

export interface ICreateChemicalPayload {
  name: string;
  unit: ChemicalUnit;
  usualAmount: number;
  isActive?: boolean;
}

export interface IUpdateChemicalPayload {
  name?: string;
  unit?: ChemicalUnit;
  usualAmount?: number;
  isActive?: boolean;
}

export interface IWaterRangeItem {
  _id: string;
  reading: string;
  unit: string;
  lowest: number;
  goodFrom: number;
  goodTo: number;
  highest: number;
}

export interface IUpdateWaterRangesPayload {
  ranges: Array<{
    reading: string;
    lowest: number;
    goodFrom: number;
    goodTo: number;
    highest: number;
  }>;
}

export interface IVisitChecklistItem {
  _id: string;
  description: string;
  order: number;
  isActive: boolean;
}

export interface ICreateChecklistPayload {
  description: string;
  order?: number;
  isActive?: boolean;
}

export interface IUpdateChecklistPayload {
  description?: string;
  order?: number;
  isActive?: boolean;
}

export interface IReorderChecklistPayload {
  orderedIds: string[];
}

export interface IPricesAndServicesData {
  plans: IPlanItem[];
  labourRate: ILabourRate;
  parts: IPartItem[];
  equipmentTypes: IEquipmentItem[];
  equipmentBrands: IEquipmentItem[];
  chemicals: IChemicalItem[];
  waterRanges: IWaterRangeItem[];
  checklist: IVisitChecklistItem[];
}

export interface IGetPricesAndServicesResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IPricesAndServicesData;
}

export interface IUpdatePricesResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data?: any;
}

