export interface IRequestData {
  id: number | string;
  customer: string;
  pool: string;
  type: string;
  urgency: 'low' | 'normal' | 'urgent' | 'high' | 'emergency';
  age: string;
  status: 'New' | 'Assigned' | 'In progress' | 'Done';
  technician?: string;
  technicianAvatar?: string;
  scheduledFor?: string;
  assignedBy?: string;
  assignedTimeAgo?: string;
  customerNote?: string;
  photos?: string[];
  startedAt?: string;
  completedBy?: string;
  visitSummary?: string;
  whatWasDone?: string;
}

export interface IRequestsResponse {
  data: IRequestData[];
  message?: string;
  success: boolean;
}
