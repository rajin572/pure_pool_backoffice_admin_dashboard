export type ContractStatus = 'Active' | 'Ending soon' | 'Expired';

export interface IContractSignature {
  status: 'Signed' | 'Pending' | 'Declined';
  signedBy: string;
  signedDate: string;
}

export interface IContractKeyDate {
  label: string;
  date: string;
  status: 'completed' | 'pending';
}

export interface IContractItem {
  id: string;
  customer: string;
  customerId?: string | number;
  poolName: string;
  plan: 'Elite' | 'Pro' | 'Essential' | string;
  value: string;
  start: string;
  end: string;
  daysLeft: string;
  status: ContractStatus;
  visitsPerYear: number;
  includedItems: string[];
  signature: IContractSignature;
  keyDates: IContractKeyDate[];
  remainingDaysText: string;
  notes?: string;
  documentUrl?: string;
}

export interface IContractStats {
  activeCount: number;
  endingSoonCount: number;
  expiredCount: number;
}

export interface IGetContractsResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: IContractItem[];
    stats?: IContractStats;
    meta: {
      page: number;
      limit: number;
      total: number;
    };
  };
}

export interface IContractDetailResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IContractItem;
}

export interface ICreateContractPayload {
  customer: string;
  customerId?: string | number;
  poolName: string;
  plan: string;
  value: string;
  start: string;
  end: string;
  visitsPerYear: number;
  status?: ContractStatus;
  includedItems?: string[];
  signerName?: string;
  signerRole?: string;
  notes?: string;
}

export interface IUpdateContractPayload extends Partial<ICreateContractPayload> {
  id: string;
}

