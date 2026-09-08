export interface Problem {
  id: number | string;
  severity: string;
  description: string;
  pool: string;
  customer: string;
  reporter: string;
  age: string;
  status: string;
}

export interface GetProblemsParams {
  status?: string;
  search?: string;
}
