export type CustomerRecord = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
  balanceDue: number;
  createdAt: string;
  updatedAt: string;
};

export type CustomerTransactionType = "charge" | "payment";

export type CustomerTransactionRecord = {
  id: string;
  customerId: string;
  type: CustomerTransactionType;
  amount: number;
  description: string;
  orderId: string | null;
  entryDate: string;
  createdAt: string;
};