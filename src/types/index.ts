export interface FormRecord {
  id: string;
  timestamp: string;
  firstName: string;
  lastName: string;
  otherNames: string;
  dateOfBirth: string;
  picture: string | null;
}

export interface SearchFilters {
  query: string;
  dateFrom?: string;
  dateTo?: string;
}