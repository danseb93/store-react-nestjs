export interface Product {
  id: string
  name: string
  description: string
  quantity: number
  price: number
  images: string[]
  createdAt: string
  updatedAt: string
}

export interface ProductFilters {
  name?: string
  minPrice?: number
  maxPrice?: number
}

export interface ProductPage {
  products: Product[]
  page: number
  limit: number
  total: number
  totalPages: number
}
