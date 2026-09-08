export interface IRequestData {
  id: number;
  customer: string;
  pool: string;
  type: string;
  urgency: 'low' | 'normal' | 'high' | 'emergency';
  age: string;
  status: 'New' | 'Assigned' | 'In progress' | 'Done';
}

export interface IRequestsResponse {
  data: IRequestData[];
  message?: string;
  success: boolean;
}
