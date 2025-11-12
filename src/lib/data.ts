import { Timestamp } from 'firebase/firestore';

export type Component = {
  id: string;
  name: string;
  totalQuantity: number;
  availableStock: number;
};

export type StudentRequest = {
  id: string; // Now Firestore doc ID
  refId: string;
  studentName: string;
  rollNo: string;
  submissionDate: Timestamp;
  issueDate?: Timestamp;
  expectedReturnDate?: Timestamp;
  status: 'pending' | 'issued' | 'returned' | 'overdue';
  components: { componentId: string; quantity: number; name: string }[];
};

export type PurchaseRecord = {
  id: string;
  date: Timestamp;
  componentName: string;
  quantityPurchased: number;
  supplier: string;
  invoiceId: string;
};

export type DamageLog = {
  id: string;
  refId: string;
  componentId: string;
  remarks: string;
  loggedAt: Timestamp;
};
