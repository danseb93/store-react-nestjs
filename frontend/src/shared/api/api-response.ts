export interface ApiResponse<T> {
  statusCode: number
  success: boolean
  message: string
  data: T
}

export interface PaginatedApiResponse<T> extends ApiResponse<T> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
