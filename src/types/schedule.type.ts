export interface IScheduleItem {
  id: string | number;
  time: string;
  customer: string;
  pool: string;
  task: string;
  status: string;
}

export interface IGetSchedulesResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: IScheduleItem[];
    meta: {
      page: number;
      limit: number;
      total: number;
    };
  };
}

