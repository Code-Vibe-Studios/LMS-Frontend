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
  size?: number;
  search?: string;
  title?: string;
  status?: string;
  courseId?: string;
  batchId?: string;
  contentType?: string;
  uploadedBy?: string | number;
}

export interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, string>;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiEnvelope<T> extends ApiResponse<T> {}
