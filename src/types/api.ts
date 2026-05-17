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
  teacherId?: string;
  dateFrom?: string;
  dateTo?: string;
  contentType?: string;
  type?: string;
  assessmentType?: string;
  uploadedBy?: string | number;
}

export interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, unknown>;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  emailSent?: boolean;
  emailMessage?: string;
  emailErrors?: string[];
}

export interface ApiEnvelope<T> extends ApiResponse<T> {}
