export interface NameCard {
  id: string;
  name: string;
  company: string;
  phone?: string;
  email?: string;
  imageUrl: string;
  createdAt: number;
  updatedAt: number;
}

export type SortField = 'name' | 'company' | 'createdAt';
export type SortOrder = 'asc' | 'desc';


