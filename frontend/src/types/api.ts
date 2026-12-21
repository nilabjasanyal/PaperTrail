export interface HealthResponse {
  status: string;
  application: string;
  version: string;
  environment: string;
}

export interface DatabaseHealthResponse {
  status: string;
  database: string;
  connection: string;
}