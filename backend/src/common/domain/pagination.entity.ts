import { SortOrder } from "..";

export class Pagination {
  page!: number;
  limit!: number;
  search?: string;
  sort!: string;
  order!: SortOrder;
}
