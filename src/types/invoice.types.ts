export type InvoiceStatus = 'paid' | 'due' | 'overdue';
export type InvoiceCategory = 'rent' | 'parking' | 'amenity' | 'utilities' | 'other';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  description: string;
  category: InvoiceCategory;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paidDate?: string;
}
