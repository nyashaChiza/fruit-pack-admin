export type PaySummary = {
  driver_id: number;
  driver_name: string;
  rate_per_delivery: number | null;
  uses_default_rate: boolean;
  total_deliveries: number;
  unpaid_deliveries: number;
  unpaid_amount: number;
  paid_amount: number;
};

export type Earning = {
  id: number;
  order_id: number;
  order_number: string | null;
  amount: number;
  paid: boolean;
  payout_id: number | null;
  created: string;
};

export type Payout = {
  id: number;
  driver_id: number;
  amount: number;
  deliveries: number;
  method: string | null;
  reference: string | null;
  note: string | null;
  created: string;
};

export type PayDetail = {
  summary: PaySummary;
  earnings: Earning[];
  payouts: Payout[];
};

export const money = (n: number | null | undefined) =>
  n == null ? "—" : `R${n.toFixed(2)}`;
