export interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}

export interface Meta {
  request_id: string;
  timestamp: string;
  pagination?: Pagination;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta: Meta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
  meta: Meta;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
