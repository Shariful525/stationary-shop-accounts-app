import { OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";

export interface OrderCustomValue {
  fieldId: string;
  label: string;
  value: string;
}

export interface OrderRowData {
  id: string;
  orderNumber: string;
  baseCharge: number;
  govtFee: number;
  extraFee: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  customValues: OrderCustomValue[];
  deliveryDate: Date | null;
  completedAt: Date | null;
  notes: string | null;
  createdAt: Date;
  customer: {
    id: string;
    name: string;
    phone: string;
    nidNumber: string | null;
    birthRegNumber: string | null;
    currentDue: number;
  };
  service: {
    id?: string;
    name: string;
  };
  servedBy: {
    name: string;
  } | null;
}
