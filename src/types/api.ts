export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface ListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  courseId?: string;
}

export interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, string>;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}
