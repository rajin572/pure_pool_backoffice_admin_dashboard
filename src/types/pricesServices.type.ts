import { IApiResponse, IApiListResponse } from './api.type';
import { IAllPolicies } from './administration.type';

// Postman folder "Catalog": GET/POST /plans, PATCH /plans/:id, GET/POST/PATCH/DELETE /catalog,
// PUT /catalog/order, GET /water-ranges. Labour rate is settled through the Administration
// folder's GET /settings/policies and PUT /settings/labourRate (see 05-delivery/tasks/03-catalog.md).

export type TVisitFrequency = 'WEEKLY' | 'FORTNIGHTLY' | 'CUSTOM';

export interface IPlanItem {
  _id: string;
  name: string;
  code: string;
  annualPrice: number;
  /** Price when paid in instalments, net of VAT. 0 = not offered in instalments. */
  instalmentPrice?: number;
  currency: string;
  description?: string;
  visitFrequency: TVisitFrequency;
  visitsPerYear: number;
  priorityResponse: boolean;
  inclusions: string[];
  taxRate: number;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  /** Terms page of the quote PDF: «tagline», visit calendar and the plan's own clauses. */
  tagline?: string;
  visitCalendar?: IPlanCalendarRow[];
  extraClauses?: IPlanClause[];
  /** Office only: own cost per sale (net of VAT) and the stock equipment one sale uses. */
  costPrice?: number;
  equipment?: { stockItemId: string; quantity: number }[];
}

export interface IPlanCalendarRow {
  period: string;
  visits: number;
  /** 1-12. A period may wrap the year (11 to 2). */
  fromMonth?: number;
  toMonth?: number;
}

export interface IPlanClause {
  title: string;
  text: string;
}

export interface ICreatePlanPayload {
  name: string;
  code?: string;
  annualPrice: number;
  instalmentPrice?: number;
  visitsPerYear: number;
  description?: string;
  visitFrequency?: TVisitFrequency;
  priorityResponse?: boolean;
  inclusions?: string[];
  taxRate?: number;
}

export interface IUpdatePlanPayload {
  name?: string;
  description?: string;
  annualPrice?: number;
  instalmentPrice?: number;
  visitFrequency?: TVisitFrequency;
  visitsPerYear?: number;
  priorityResponse?: boolean;
  inclusions?: string[];
  taxRate?: number;
  active?: boolean;
  tagline?: string;
  visitCalendar?: IPlanCalendarRow[];
  extraClauses?: IPlanClause[];
  costPrice?: number;
  equipment?: { stockItemId: string; quantity: number }[];
}

export type TCatalogItemKind =
  | 'SERVICE'
  | 'PART'
  | 'CHEMICAL'
  | 'EQUIPMENT_TYPE'
  | 'EQUIPMENT_BRAND'
  | 'CHECKLIST_TASK'
  | 'WATER_RANGE';

// Fixed on the backend (catalog.service.js CHEMICAL_UNITS) so the technician app never gets a free-text unit.
export const CHEMICAL_UNITS = ['kg', 'g', 'L', 'ml', 'tablets', 'units'] as const;
export type TChemicalUnit = (typeof CHEMICAL_UNITS)[number];

export interface ICatalogItem {
  _id: string;
  kind: TCatalogItemKind;
  name: string;
  category?: string;
  sku?: string;
  unit?: string;
  unitPrice?: number;
  /** Office only: what one unit costs us (Prices and services > Costs). */
  costPrice?: number;
  defaultQuantity?: number;
  minValue?: number;
  goodFrom?: number;
  goodTo?: number;
  maxValue?: number;
  sortOrder: number;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateCatalogItemPayload {
  kind: TCatalogItemKind;
  name: string;
  category?: string;
  sku?: string;
  unit?: string;
  unitPrice?: number;
  defaultQuantity?: number;
  sortOrder?: number;
}

export interface IUpdateCatalogItemPayload {
  name?: string;
  category?: string;
  sku?: string;
  unit?: string;
  unitPrice?: number;
  costPrice?: number;
  defaultQuantity?: number;
  /** Water ranges (kind WATER_RANGE): lowest <= goodFrom <= goodTo <= highest. */
  minValue?: number;
  goodFrom?: number;
  goodTo?: number;
  maxValue?: number;
  sortOrder?: number;
  active?: boolean;
}

export interface IReorderCatalogPayload {
  ids: string[];
}

export interface IWaterRangeEntry {
  name: string;
  unit: string;
  min: number;
  goodFrom: number;
  goodTo: number;
  max: number;
  /** Present when the range comes from a WATER_RANGE catalog item (the seed creates all four); edit via PATCH /catalog/:id (qa.md Q-36). */
  catalogItemId?: string;
}

export interface IWaterRanges {
  ph: IWaterRangeEntry;
  chlorine: IWaterRangeEntry;
  alkalinity: IWaterRangeEntry;
  temperature: IWaterRangeEntry;
}

export interface ILabourRatePolicy {
  hourlyRateEUR: number;
}

export type IGetPlansResponse = IApiResponse<IPlanItem[]>;
export type IPlanResponse = IApiResponse<IPlanItem>;
export type IGetCatalogItemsResponse = IApiListResponse<ICatalogItem>;
export type ICatalogItemResponse = IApiResponse<ICatalogItem>;
export type IReorderCatalogResponse = IApiResponse<ICatalogItem[]>;
export type IDeleteCatalogItemResponse = IApiResponse<{ deleted: boolean }>;
export type IGetWaterRangesResponse = IApiResponse<IWaterRanges>;
export type IGetSettingsPoliciesResponse = IApiResponse<IAllPolicies>;
export type IUpdateLabourRateResponse = IApiResponse<{
  key: string;
  value: ILabourRatePolicy;
  updatedAt: string;
}>;

// Inventory and costs (client document, 22 December 2026).
export interface IStockItem {
  _id: string;
  name: string;
  sku?: string;
  quantity: number;
  averageCost: number;
  stockValue: number;
  active: boolean;
}

export interface IStockMovement {
  _id: string;
  stockItemId: { _id: string; name: string } | string;
  type: 'IN' | 'OUT' | 'ADJUST';
  quantity: number;
  unitCost: number;
  note?: string;
  contractId?: { _id: string; number?: string; customerId?: { name: string } } | string | null;
  createdBy?: { _id: string; name: string } | string | null;
  createdAt: string;
}

export interface IStockMovementBody {
  type: 'IN' | 'ADJUST';
  quantity: number;
  unitCost?: number;
  note?: string;
}

export interface ICostProduct {
  id: string;
  kind: 'PLAN' | 'SERVICE' | 'PART' | 'CHEMICAL';
  name: string;
  active: boolean;
  price: number;
  ownCost?: number;
  equipmentCost?: number;
  cost: number;
  profit: number;
  marginPercent: number | null;
  maxDiscountPercent: number;
}

export interface ICostSale {
  name: string;
  kind: string;
  units: number;
  revenue: number;
  cost: number;
  profit: number;
  marginPercent: number | null;
}

export interface ICostSummary {
  from: string;
  to: string;
  minMarginPercent: number;
  products: ICostProduct[];
  sales: ICostSale[];
  totals: { revenue: number; cost: number; profit: number; marginPercent: number | null };
}
